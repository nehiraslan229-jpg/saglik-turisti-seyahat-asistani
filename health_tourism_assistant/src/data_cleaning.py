"""
PySpark Bronze -> Silver Veri Temizleme ve Veri Kalitesi Raporu
Tekrarlayan, eksik ve mantıksız (negatif yaş/fiyat vb.) kayıtları temizleyip
Silver katmanına Parquet formatında yazar.
"""
import json
import time
from pathlib import Path

from pyspark.sql import SparkSession
from pyspark.sql import functions as F

import sys
sys.path.append(str(Path(__file__).resolve().parent.parent))
from config import BRONZE_DIR, REPORTS_DIR, SILVER_DIR


def get_spark() -> SparkSession:
    return (
        SparkSession.builder
        .appName("SaglikTurizmi_Cleaning")
        .config("spark.sql.shuffle.partitions", "4")
        .getOrCreate()
    )


def run_cleaning() -> dict:
    t0 = time.time()
    spark = get_spark()
    report = {"tables": {}, "duration_ms": 0}

    # Patients
    p_raw = spark.read.option("header", True).option("inferSchema", True).csv(str(BRONZE_DIR / "patients.csv"))
    p_raw_count = p_raw.count()
    p_clean = (
        p_raw.dropDuplicates(["patient_id"])
        .filter(F.col("country").isNotNull() & (F.trim(F.col("country")) != ""))
        .filter((F.col("age") >= 18) & (F.col("age") <= 100))
    )
    p_clean_count = p_clean.count()
    p_clean.write.mode("overwrite").parquet(str(SILVER_DIR / "patients.parquet"))
    report["tables"]["patients"] = {
        "bronze": p_raw_count,
        "silver": p_clean_count,
        "removed": p_raw_count - p_clean_count,
    }

    # Trips
    t_raw = spark.read.option("header", True).option("inferSchema", True).csv(str(BRONZE_DIR / "trips.csv"))
    t_raw_count = t_raw.count()
    t_clean = (
        t_raw.dropDuplicates(["trip_id"])
        .filter(F.col("total_cost_eur") > 0)
        .filter(F.col("duration_days") > 0)
    )
    t_clean_count = t_clean.count()
    t_clean.write.mode("overwrite").parquet(str(SILVER_DIR / "trips.parquet"))
    report["tables"]["trips"] = {
        "bronze": t_raw_count,
        "silver": t_clean_count,
        "removed": t_raw_count - t_clean_count,
    }

    # Diğer tablolar
    for name, pk in [
        ("clinics", "clinic_id"),
        ("hotels", "hotel_id"),
        ("flights", "flight_id"),
        ("appointments", "appointment_id"),
        ("expenses", "expense_id"),
        ("reviews", "review_id"),
    ]:
        df_raw = spark.read.option("header", True).option("inferSchema", True).csv(str(BRONZE_DIR / f"{name}.csv"))
        raw_c = df_raw.count()
        df_clean = df_raw.dropDuplicates([pk])
        if name == "expenses":
            df_clean = df_clean.filter(F.col("amount_eur") >= 0)
        clean_c = df_clean.count()
        df_clean.write.mode("overwrite").parquet(str(SILVER_DIR / f"{name}.parquet"))
        report["tables"][name] = {"bronze": raw_c, "silver": clean_c, "removed": raw_c - clean_c}

    report["duration_ms"] = round((time.time() - t0) * 1000, 1)
    with (REPORTS_DIR / "data_quality_report.json").open("w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    spark.stop()
    return report


if __name__ == "__main__":
    print(json.dumps(run_cleaning(), ensure_ascii=False, indent=2))
