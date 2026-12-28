"""
Sentetik veri üretici - 9 tablo (Patients, Trips, Clinics, Hotels, Flights,
Appointments, Expenses, Reviews, Events).
Bilinçli olarak az sayıda eksik, hatalı ve tekrarlayan kayıt ekleyerek
Bronze -> Silver veri kalitesi katmanının gerçek temizleme yapmasını sağlar.
"""
import csv
import json
import random
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List

import sys
sys.path.append(str(Path(__file__).resolve().parent.parent))
from config import (
    BRONZE_DIR,
    CITIES,
    COUNTRIES,
    DATASET_SCALE,
    EVENTS_BATCH_DIR,
    LANGUAGES,
    RANDOM_SEED,
    SCALE_PROFILES,
    TREATMENTS,
)

CLINIC_PREFIXES = [
    "Boğaziçi", "Anadolu", "Akdeniz", "Ege", "Marmara", "Körfez",
    "Hisar", "Nişantaşı", "Çamlıca", "Lara", "Konyaaltı", "Kordon",
]
HOTEL_SUFFIXES = ["Suites", "Resort", "Palace", "Residence", "Spa Hotel", "Bay"]


def _write_csv(path: Path, rows: List[Dict]) -> None:
    if not rows:
        return
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def generate_all(scale: str = DATASET_SCALE, seed: int = RANDOM_SEED) -> Dict[str, int]:
    rng = random.Random(seed)
    profile = SCALE_PROFILES.get(scale, SCALE_PROFILES["small"])
    n_patients = profile["patients"]
    n_clinics = profile["clinics"]
    n_hotels = profile["hotels"]
    n_events = profile["events"]

    city_coords = {
        "İstanbul": (41.0082, 28.9784),
        "Antalya": (36.8969, 30.7133),
        "İzmir": (38.4237, 27.1428),
        "Ankara": (39.9334, 32.8597),
    }

    # 1. Clinics
    clinics = []
    for i in range(1, n_clinics + 1):
        city = CITIES[(i - 1) % len(CITIES)]
        treatment = rng.choice(TREATMENTS)[0]
        base_lat, base_lon = city_coords[city]
        langs = rng.sample(LANGUAGES[:-1], k=rng.randint(2, 4))
        t_info = next(t for t in TREATMENTS if t[0] == treatment)
        price = round(rng.uniform(t_info[1], t_info[2]), 0)
        clinics.append({
            "clinic_id": f"CLN-{i:03d}",
            "name": f"{rng.choice(CLINIC_PREFIXES)} Sağlık Merkezi {i}",
            "city": city,
            "specialty": treatment,
            "base_price_eur": price,
            "satisfaction_score": round(rng.uniform(3.9, 4.95), 2),
            "languages": "|".join(sorted(set(langs + ["Türkçe"]))),
            "accreditation": rng.choice(["JCI", "ISO-9001", "Sağlık Bakanlığı Uluslararası"]),
            "latitude": round(base_lat + rng.uniform(-0.08, 0.08), 5),
            "longitude": round(base_lon + rng.uniform(-0.08, 0.08), 5),
        })

    # 2. Hotels
    hotels = []
    for i in range(1, n_hotels + 1):
        city = CITIES[(i - 1) % len(CITIES)]
        base_lat, base_lon = city_coords[city]
        stars = rng.choice([3, 4, 4, 5, 5])
        nightly = round(rng.uniform(65, 110) if stars == 3 else rng.uniform(115, 185) if stars == 4 else rng.uniform(195, 340), 0)
        langs = rng.sample(LANGUAGES[:-1], k=rng.randint(2, 4))
        hotels.append({
            "hotel_id": f"HTL-{i:03d}",
            "name": f"{city} {rng.choice(CLINIC_PREFIXES)} {rng.choice(HOTEL_SUFFIXES)} {i}",
            "city": city,
            "stars": stars,
            "nightly_price_eur": nightly,
            "satisfaction_score": round(rng.uniform(3.8, 4.95), 2),
            "languages": "|".join(sorted(set(langs + ["Türkçe"]))),
            "medical_transfer": rng.choice(["Var", "Var", "Yok"]),
            "latitude": round(base_lat + rng.uniform(-0.07, 0.07), 5),
            "longitude": round(base_lon + rng.uniform(-0.07, 0.07), 5),
        })

    # 3. Patients, 4. Trips, 5. Flights, 6. Appointments, 7. Expenses, 8. Reviews
    patients, trips, flights, appointments, expenses, reviews = [], [], [], [], [], []
    base_date = datetime(2025, 1, 1)

    for i in range(1, n_patients + 1):
        country, lang, flight_base = rng.choice(COUNTRIES)
        age = rng.randint(22, 74)
        patients.append({
            "patient_id": f"PAT-{i:05d}",
            "country": country,
            "age": age,
            "gender": rng.choice(["Kadın", "Erkek", "Belirtilmemiş"]),
            "preferred_language": lang,
            "companion_count": rng.choices([0, 1, 2], weights=[0.45, 0.42, 0.13])[0],
        })

        treatment, t_min, t_max, d_min, d_max = rng.choice(TREATMENTS)
        city = rng.choice(CITIES)
        city_clinics = [c for c in clinics if c["city"] == city] or clinics
        city_hotels = [h for h in hotels if h["city"] == city] or hotels
        clinic = rng.choice(city_clinics)
        hotel = rng.choice(city_hotels)

        start = base_date + timedelta(days=rng.randint(0, 355))
        duration = rng.randint(d_min, d_max)
        end = start + timedelta(days=duration)
        month = start.month
        season = "Kış" if month in (12, 1, 2) else "İlkbahar" if month in (3, 4, 5) else "Yaz" if month in (6, 7, 8) else "Sonbahar"

        companions = patients[-1]["companion_count"]
        treatment_cost = round(clinic["base_price_eur"] * rng.uniform(0.88, 1.15), 2)
        hotel_cost = round(hotel["nightly_price_eur"] * duration * (1 + 0.18 * companions), 2)
        flight_cost = round(flight_base * (1 + companions) * rng.uniform(0.82, 1.28), 2)
        transfer_cost = round(rng.uniform(75, 190) + 25 * companions, 2)
        food_other = round((duration * rng.uniform(55, 115)) * (1 + 0.55 * companions), 2)
        total_cost = round(treatment_cost + hotel_cost + flight_cost + transfer_cost + food_other, 2)
        budget = round(total_cost * rng.uniform(0.92, 1.32), 2)

        trip_id = f"TRP-{i:05d}"
        trips.append({
            "trip_id": trip_id,
            "patient_id": f"PAT-{i:05d}",
            "clinic_id": clinic["clinic_id"],
            "hotel_id": hotel["hotel_id"],
            "country": country,
            "city": city,
            "treatment_type": treatment,
            "hotel_stars": hotel["stars"],
            "start_date": start.strftime("%Y-%m-%d"),
            "end_date": end.strftime("%Y-%m-%d"),
            "duration_days": duration,
            "season": season,
            "companion_count": companions,
            "budget_eur": budget,
            "total_cost_eur": total_cost,
        })

        delay = rng.choices([0, rng.randint(10, 40), rng.randint(45, 115), rng.randint(120, 260)], weights=[0.62, 0.2, 0.12, 0.06])[0]
        flights.append({
            "flight_id": f"FLT-{i:05d}",
            "trip_id": trip_id,
            "origin_country": country,
            "destination_city": city,
            "airline": rng.choice(["Turkish Airlines", "Pegasus", "SunExpress", "AJet", "Lufthansa"]),
            "scheduled_arrival": (start + timedelta(hours=rng.randint(8, 18))).strftime("%Y-%m-%d %H:%M"),
            "delay_minutes": delay,
            "flight_cost_eur": flight_cost,
        })

        appointments.append({
            "appointment_id": f"APP-{i:05d}",
            "trip_id": trip_id,
            "clinic_id": clinic["clinic_id"],
            "appointment_date": (start + timedelta(days=1)).strftime("%Y-%m-%d"),
            "appointment_time": f"{rng.randint(9, 15):02d}:00",
            "status": "Riskli" if delay >= 120 else "Planlandı",
        })

        for cat, amount in [
            ("Tedavi", treatment_cost),
            ("Otel", hotel_cost),
            ("Uçak", flight_cost),
            ("Transfer", transfer_cost),
            ("Yemek ve Diğer", food_other),
        ]:
            expenses.append({
                "expense_id": f"EXP-{len(expenses)+1:06d}",
                "trip_id": trip_id,
                "category": cat,
                "amount_eur": amount,
            })

        reviews.append({
            "review_id": f"REV-{i:05d}",
            "trip_id": trip_id,
            "clinic_id": clinic["clinic_id"],
            "hotel_id": hotel["hotel_id"],
            "rating": round(min(5.0, max(2.8, rng.gauss(4.45, 0.4))), 1),
            "comment_language": lang,
        })

    # Bronze katmanında bilinçli kirli kayıt enjeksiyonu (~%3)
    if patients:
        dup_patient = dict(patients[0])
        patients.append(dup_patient)
        bad_age = dict(patients[1])
        bad_age["patient_id"] = "PAT-BAD-01"
        bad_age["age"] = -5
        patients.append(bad_age)
        miss_country = dict(patients[2])
        miss_country["patient_id"] = "PAT-BAD-02"
        miss_country["country"] = ""
        patients.append(miss_country)

    if trips:
        trips.append(dict(trips[0]))
        bad_trip = dict(trips[1])
        bad_trip["trip_id"] = "TRP-BAD-01"
        bad_trip["total_cost_eur"] = -1200
        trips.append(bad_trip)

    # 9. Events (JSON micro-batch dosyaları)
    for old_f in EVENTS_BATCH_DIR.glob("*.json"):
        old_f.unlink()

    events_per_batch = 10
    all_events = []
    for i in range(1, n_events + 1):
        fl = rng.choice(flights)
        delay_m = rng.choices([0, rng.randint(15, 55), rng.randint(60, 140), rng.randint(150, 290)], weights=[0.5, 0.25, 0.16, 0.09])[0]
        event = {
            "event_id": f"EVT-{i:05d}",
            "event_time": (datetime.now() - timedelta(minutes=rng.randint(1, 240))).isoformat(timespec="seconds"),
            "event_type": "flight_delay" if delay_m > 0 else "on_time",
            "flight_id": fl["flight_id"],
            "trip_id": fl["trip_id"],
            "destination_city": fl["destination_city"],
            "delay_minutes": delay_m,
            "severity": "Kritik" if delay_m >= 120 else "Uyarı" if delay_m >= 45 else "Normal",
            "note": (
                f"Uçuşta {delay_m} dakika gecikme tespit edildi; ertesi gün klinik randevusu kontrol edilmeli."
                if delay_m >= 120
                else f"Uçuşta {delay_m} dakika hafif gecikme." if delay_m >= 45 else "Uçuş zamanında ilerliyor."
            ),
        }
        all_events.append(event)

    for b in range(0, len(all_events), events_per_batch):
        batch_idx = (b // events_per_batch) + 1
        batch_file = EVENTS_BATCH_DIR / f"batch_{batch_idx:03d}.json"
        with batch_file.open("w", encoding="utf-8") as f:
            for ev in all_events[b : b + events_per_batch]:
                f.write(json.dumps(ev, ensure_ascii=False) + "\n")

    _write_csv(BRONZE_DIR / "clinics.csv", clinics)
    _write_csv(BRONZE_DIR / "hotels.csv", hotels)
    _write_csv(BRONZE_DIR / "patients.csv", patients)
    _write_csv(BRONZE_DIR / "trips.csv", trips)
    _write_csv(BRONZE_DIR / "flights.csv", flights)
    _write_csv(BRONZE_DIR / "appointments.csv", appointments)
    _write_csv(BRONZE_DIR / "expenses.csv", expenses)
    _write_csv(BRONZE_DIR / "reviews.csv", reviews)

    return {
        "patients": len(patients),
        "trips": len(trips),
        "clinics": len(clinics),
        "hotels": len(hotels),
        "flights": len(flights),
        "appointments": len(appointments),
        "expenses": len(expenses),
        "reviews": len(reviews),
        "events": len(all_events),
    }


if __name__ == "__main__":
    counts = generate_all()
    print("Bronze katmanı sentetik verileri üretildi:", counts)
