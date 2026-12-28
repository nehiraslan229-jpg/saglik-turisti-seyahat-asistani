"""
Spark SQL Analiz Katmanı - Silver Parquet -> Gold Küçük Özet Dosyaları
Streamlit'in büyük tabloları Pandas'a almadan hızlı grafik çizmesini sağlar.
"""
import json
from pathlib import Path

from pyspark.sql import SparkSession

import sys
sys.path.append(str(Path(__file__).resolve().parent.parent))
from config import GOLD_DIR, SILVER_DIR


def run_analytics() -> dict:
    spark = (
        SparkSession.builder
        .appName("SaglikTurizmi_Analytics")
        .config("spark.sql.shuffle.partitions", "4")
        .getOrCreate()
    )

    for tbl in ["patients", "trips", "clinics", "hotels", "flights", "expenses", "reviews"]:
        spark.read.parquet(str(SILVER_DIR / f"{tbl}.parquet")).createOrReplaceTempView(tbl)

    summary = {
        "by_country": [r.asDict() for r in spark.sql("""
            SELECT country, COUNT(*) AS count, ROUND(AVG(total_cost_eur), 2) AS avg_cost
            FROM trips GROUP BY country ORDER BY count DESC
        """).collect()],
        "by_treatment": [r.asDict() for r in spark.sql("""
            SELECT treatment_type, COUNT(*) AS count, ROUND(AVG(total_cost_eur), 2) AS avg_cost
            FROM trips GROUP BY treatment_type ORDER BY count DESC
        """).collect()],
        "by_city": [r.asDict() for r in spark.sql("""
            SELECT city, COUNT(*) AS count, ROUND(AVG(total_cost_eur), 2) AS avg_cost
            FROM trips GROUP BY city ORDER BY avg_cost DESC
        """).collect()],
        "by_season": [r.asDict() for r in spark.sql("""
            SELECT season, COUNT(*) AS count
            FROM trips GROUP BY season
        """).collect()],
        "by_expense_category": [r.asDict() for r in spark.sql("""
            SELECT category, ROUND(SUM(amount_eur), 2) AS total_eur, ROUND(AVG(amount_eur), 2) AS avg_eur
            FROM expenses GROUP BY category ORDER BY total_eur DESC
        """).collect()],
        "flight_delays": [r.asDict() for r in spark.sql("""
            SELECT
                CASE
                    WHEN delay_minutes = 0 THEN 'Zamanında (0 dk)'
                    WHEN delay_minutes < 45 THEN 'Kısa (1-44 dk)'
                    WHEN delay_minutes < 120 THEN 'Orta (45-119 dk)'
                    ELSE 'Kritik (120+ dk)'
                END AS bucket,
                COUNT(*) AS count,
                ROUND(AVG(delay_minutes), 1) AS avg_delay
            FROM flights GROUP BY 1
        """).collect()],
    }

    with (GOLD_DIR / "analytics_summary.json").open("w", encoding="utf-8") as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)

    spark.stop()
    return summary


if __name__ == "__main__":
    run_analytics()
    print("Gold özet dosyası oluşturuldu.")
