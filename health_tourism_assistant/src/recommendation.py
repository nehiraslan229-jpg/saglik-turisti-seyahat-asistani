"""
Klinik ve Otel Öneri Motoru
Kullanıcının bütçe, şehir, tedavi türü, dil ve öncelik tercihine göre
ağırlıklı puanlama yapar ve her önerinin gerekçesini üretir.
"""
import math
from typing import Dict, List


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 1)


def get_priority_weights(priority: str) -> Dict[str, float]:
    if priority == "Ekonomik fiyat":
        return {"price": 0.55, "proximity": 0.15, "satisfaction": 0.20, "language": 0.10}
    if priority == "Yakınlık":
        return {"price": 0.15, "proximity": 0.55, "satisfaction": 0.20, "language": 0.10}
    return {"price": 0.18, "proximity": 0.17, "satisfaction": 0.52, "language": 0.13}


def recommend_clinics_and_hotels(
    clinics: List[Dict],
    hotels: List[Dict],
    city: str,
    treatment: str,
    language: str,
    budget_eur: float,
    priority: str,
    duration_days: int,
) -> Dict:
    weights = get_priority_weights(priority)
    city_clinics = [c for c in clinics if c["city"] == city] or clinics
    city_hotels = [h for h in hotels if h["city"] == city] or hotels

    scored_clinics = []
    for c in city_clinics:
        specialty_bonus = 10 if c["specialty"] == treatment else 0
        price_ratio = float(c["base_price_eur"]) / max(budget_eur * 0.6, 500)
        price_score = max(15.0, min(100.0, 110 - price_ratio * 45))
        sat_score = float(c["satisfaction_score"]) * 20.0
        lang_match = language in str(c["languages"]).split("|")
        lang_score = 100.0 if lang_match else 45.0
        total = (
            price_score * weights["price"]
            + sat_score * weights["satisfaction"]
            + lang_score * weights["language"]
            + 80.0 * weights["proximity"]
            + specialty_bonus
        )
        scored_clinics.append({**c, "score": round(min(99.0, total), 1), "lang_match": lang_match})

    scored_clinics.sort(key=lambda x: x["score"], reverse=True)
    top_clinics = scored_clinics[:3]
    anchor = top_clinics[0]

    scored_hotels = []
    for h in city_hotels:
        dist = haversine_km(anchor["latitude"], anchor["longitude"], h["latitude"], h["longitude"])
        stay_cost = float(h["nightly_price_eur"]) * duration_days
        price_score = max(15.0, min(100.0, 110 - (stay_cost / max(budget_eur * 0.35, 300)) * 45))
        prox_score = max(10.0, min(100.0, 100 - dist * 6.5))
        sat_score = float(h["satisfaction_score"]) * 20.0
        lang_match = language in str(h["languages"]).split("|")
        lang_score = 100.0 if lang_match else 50.0
        total = (
            price_score * weights["price"]
            + prox_score * weights["proximity"]
            + sat_score * weights["satisfaction"]
            + lang_score * weights["language"]
        )
        scored_hotels.append({**h, "distance_km": dist, "stay_cost_eur": round(stay_cost, 2), "score": round(min(99.0, total), 1)})

    scored_hotels.sort(key=lambda x: x["score"], reverse=True)
    return {"clinics": top_clinics, "hotels": scored_hotels[:3]}
