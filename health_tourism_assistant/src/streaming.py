"""
Apache Spark Structured Streaming - Uçuş Gecikme ve Randevu Risk Takibi
JSON mikro-paket dosyalarını izleyerek 120 dk üzeri gecikmeleri kritik uyarı olarak işaretler.
"""
import json
from pathlib import Path

from pyspark.sql import SparkSession
from pyspark.sql import functions as F
from pyspark.sql.types import IntegerType, StringType, StructField, StructType

import sys
sys.path.append(str(Path(__file__).resolve().parent.parent))
from config import EVENTS_BATCH_DIR, GOLD_DIR

EVENT_SCHEMA = StructType([
    StructField("event_id", StringType(), True),
    StructField("event_time", StringType(), True),
    StructField("event_type", StringType(), True),
    StructField("flight_id", StringType(), True),
    StructField("trip_id", StringType(), True),
    StructField("destination_city", StringType(), True),
    StructField("delay_minutes", IntegerType(), True),
    StructField("severity", StringType(), True),
    StructField("note", StringType(), True),
])


def process_stream_available_now() -> dict:
    spark = (
        SparkSession.builder
        .appName("SaglikTurizmi_Streaming")
        .config("spark.sql.shuffle.partitions", "2")
        .getOrCreate()
    )
    stream_df = (
        spark.readStream
        .schema(EVENT_SCHEMA)
        .json(str(EVENTS_BATCH_DIR))
        .withColumn(
            "risk_level",
            F.when(F.col("delay_minutes") >= 120, F.lit("Kritik"))
            .when(F.col("delay_minutes") >= 45, F.lit("Uyarı"))
            .otherwise(F.lit("Normal")),
        )
    )

    out_path = GOLD_DIR / "stream_alerts"
    checkpoint = GOLD_DIR / "_checkpoints" / "events"
    query = (
        stream_df.writeStream
        .format("parquet")
        .option("path", str(out_path))
        .option("checkpointLocation", str(checkpoint))
        .trigger(availableNow=True)
        .start()
    )
    query.awaitTermination()

    alerts_df = spark.read.parquet(str(out_path))
    summary = {
        "total_events": alerts_df.count(),
        "critical_alerts": alerts_df.filter(F.col("risk_level") == "Kritik").count(),
        "warning_alerts": alerts_df.filter(F.col("risk_level") == "Uyarı").count(),
    }
    spark.stop()
    return summary


if __name__ == "__main__":
    print(json.dumps(process_stream_available_now(), ensure_ascii=False, indent=2))
