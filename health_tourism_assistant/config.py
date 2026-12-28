"""
Sağlık Turisti Seyahat Asistanı - Merkezi Yapılandırma Dosyası
Tek bir DATASET_SCALE ayarı ile tüm sentetik veri hacmini kontrol eder.
"""
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
BRONZE_DIR = DATA_DIR / "bronze"
SILVER_DIR = DATA_DIR / "silver"
GOLD_DIR = DATA_DIR / "gold"
MODELS_DIR = BASE_DIR / "models"
REPORTS_DIR = BASE_DIR / "reports"
EVENTS_BATCH_DIR = BRONZE_DIR / "events_batches"

for d in [BRONZE_DIR, SILVER_DIR, GOLD_DIR, MODELS_DIR, REPORTS_DIR, EVENTS_BATCH_DIR]:
    d.mkdir(parents=True, exist_ok=True)

# Tek ayarla veri miktarı kontrolü: "small" | "medium" | "large"
DATASET_SCALE = "small"

SCALE_PROFILES = {
    "small": {"patients": 300, "clinics": 24, "hotels": 30, "events": 120},
    "medium": {"patients": 1000, "clinics": 36, "hotels": 48, "events": 350},
    "large": {"patients": 3000, "clinics": 60, "hotels": 80, "events": 900},
}

RANDOM_SEED = 42

COUNTRIES = [
    ("Almanya", "Almanca", 340),
    ("İngiltere", "İngilizce", 380),
    ("Hollanda", "İngilizce", 350),
    ("Fransa", "Fransızca", 390),
    ("Rusya", "Rusça", 420),
    ("Suudi Arabistan", "Arapça", 510),
    ("BAE", "Arapça", 490),
    ("İtalya", "İngilizce", 310),
    ("İspanya", "İngilizce", 360),
    ("Polonya", "İngilizce", 300),
]

CITIES = ["İstanbul", "Antalya", "İzmir", "Ankara"]

TREATMENTS = [
    ("Diş Tedavisi", 1900, 5200, 4, 7),
    ("Saç Ekimi", 1800, 3600, 3, 5),
    ("Estetik Cerrahi", 3200, 7400, 5, 9),
    ("Göz Tedavisi", 1400, 3100, 3, 5),
    ("Ortopedi", 4500, 9800, 6, 12),
    ("Check-Up Paketi", 650, 1500, 2, 4),
    ("Termal ve Fizik Tedavi", 1200, 2800, 5, 10),
]

LANGUAGES = ["İngilizce", "Almanca", "Arapça", "Rusça", "Fransızca", "Türkçe"]

ACADEMIC_NOTICE = (
    "Bu uygulama Büyük Veri dersi kapsamında geliştirilmiş akademik bir projedir. "
    "Kullanılan tüm veriler sentetiktir. Uygulama tıbbi teşhis veya tedavi önerisi sunmaz."
)
