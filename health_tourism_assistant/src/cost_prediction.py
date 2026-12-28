"""
Spark MLlib Maliyet Tahmin Modeli
LinearRegression ile seyahat maliyeti tahmini yapar ve ortalama baz çizgisi
(baseline) ile MAE ve RMSE sonuçlarını karşılaştırır.
"""
import json
from pathlib import Path

from pyspark.ml import Pipeline
from pyspark.ml.evaluation import RegressionEvaluator
from pyspark.ml.feature import OneHotEncoder, StringIndexer, VectorAssembler
from pyspark.ml.regression import LinearRegression
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

import sys
sys.path.append(str(Path(__file__).resolve().parent.parent))
from config import GOLD_DIR, MODELS_DIR, SILVER_DIR


def train_and_evaluate() -> dict:
    spark = (
        SparkSession.builder
        .appName("SaglikTurizmi_MLlib")
        .config("spark.sql.shuffle.partitions", "4")
        .getOrCreate()
    )

    df = spark.read.parquet(str(SILVER_DIR / "trips.parquet")).select(
        "treatment_type", "city", "hotel_stars", "duration_days", "companion_count", "budget_eur", "total_cost_eur"
    )
    train_df, test_df = df.randomSplit([0.8, 0.2], seed=42)

    t_idx = StringIndexer(inputCol="treatment_type", outputCol="t_idx", handleInvalid="keep")
    c_idx = StringIndexer(inputCol="city", outputCol="c_idx", handleInvalid="keep")
    ohe = OneHotEncoder(inputCols=["t_idx", "c_idx"], outputCols=["t_ohe", "c_ohe"])
    assembler = VectorAssembler(
        inputCols=["t_ohe", "c_ohe", "hotel_stars", "duration_days", "companion_count", "budget_eur"],
        outputCol="features",
    )
    lr = LinearRegression(featuresCol="features", labelCol="total_cost_eur", regParam=0.1)

    model = Pipeline(stages=[t_idx, c_idx, ohe, assembler, lr]).fit(train_df)
    preds = model.transform(test_df)

    mae_eval = RegressionEvaluator(labelCol="total_cost_eur", predictionCol="prediction", metricName="mae")
    rmse_eval = RegressionEvaluator(labelCol="total_cost_eur", predictionCol="prediction", metricName="rmse")
    r2_eval = RegressionEvaluator(labelCol="total_cost_eur", predictionCol="prediction", metricName="r2")

    mean_cost = train_df.agg(F.mean("total_cost_eur")).first()[0]
    baseline_df = test_df.withColumn("prediction", F.lit(mean_cost))

    metrics = {
        "model": "Spark MLlib LinearRegression",
        "train_count": train_df.count(),
        "test_count": test_df.count(),
        "mae": round(mae_eval.evaluate(preds), 2),
        "rmse": round(rmse_eval.evaluate(preds), 2),
        "r2": round(r2_eval.evaluate(preds), 4),
        "baseline_mean_eur": round(mean_cost, 2),
        "baseline_mae": round(mae_eval.evaluate(baseline_df), 2),
        "baseline_rmse": round(rmse_eval.evaluate(baseline_df), 2),
    }

    model.write().overwrite().save(str(MODELS_DIR / "cost_model"))
    with (GOLD_DIR / "ml_metrics.json").open("w", encoding="utf-8") as f:
        json.dump(metrics, f, ensure_ascii=False, indent=2)

    spark.stop()
    return metrics


if __name__ == "__main__":
    print(json.dumps(train_and_evaluate(), ensure_ascii=False, indent=2))
