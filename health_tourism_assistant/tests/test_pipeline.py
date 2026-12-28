"""Temel doğrulama testleri - sentetik veri üretimi ve öneri motoru."""
from pathlib import Path
import sys

sys.path.append(str(Path(__file__).resolve().parent.parent))
from src.data_generator import generate_all
from src.recommendation import haversine_km, recommend_clinics_and_hotels
from config import BRONZE_DIR


def test_haversine_distance():
    assert haversine_km(41.0, 28.9, 41.0, 28.9) == 0.0
    assert haversine_km(41.0, 28.9, 41.1, 29.0) > 10.0


def test_data_generator_creates_all_csvs():
    counts = generate_all(scale="small", seed=42)
    for name in ["patients", "trips", "clinics", "hotels", "flights", "appointments", "expenses", "reviews"]:
        assert (BRONZE_DIR / f"{name}.csv").exists()
        assert counts[name] > 0


def test_recommendation_changes_with_priority():
    clinics = [
        {"clinic_id": "C1", "name": "Uygun Klinik", "city": "İstanbul", "specialty": "Diş Tedavisi", "base_price_eur": 1800, "satisfaction_score": 4.1, "languages": "İngilizce|Türkçe", "latitude": 41.01, "longitude": 28.98},
        {"clinic_id": "C2", "name": "Premium Klinik", "city": "İstanbul", "specialty": "Diş Tedavisi", "base_price_eur": 4800, "satisfaction_score": 4.95, "languages": "İngilizce|Almanca|Türkçe", "latitude": 41.02, "longitude": 28.99},
    ]
    hotels = [
        {"hotel_id": "H1", "name": "Otel A", "city": "İstanbul", "stars": 3, "nightly_price_eur": 75, "satisfaction_score": 4.0, "languages": "İngilizce|Türkçe", "latitude": 41.015, "longitude": 28.982},
        {"hotel_id": "H2", "name": "Otel B", "city": "İstanbul", "stars": 5, "nightly_price_eur": 290, "satisfaction_score": 4.95, "languages": "İngilizce|Almanca|Türkçe", "latitude": 41.07, "longitude": 29.05},
    ]
    eco = recommend_clinics_and_hotels(clinics, hotels, "İstanbul", "Diş Tedavisi", "İngilizce", 4000, "Ekonomik fiyat", 5)
    sat = recommend_clinics_and_hotels(clinics, hotels, "İstanbul", "Diş Tedavisi", "İngilizce", 9000, "Memnuniyet", 5)
    assert eco["clinics"][0]["clinic_id"] == "C1"
    assert sat["clinics"][0]["clinic_id"] == "C2"
