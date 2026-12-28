"""
Sağlık Turisti Seyahat Asistanı - Streamlit Arayüzü
Gold katmanındaki küçük özet dosyalarını okur; büyük tabloları Pandas'a aktarmaz.
Çalıştırmak için: streamlit run app.py
"""
import json
from datetime import date, timedelta
from pathlib import Path

import pandas as pd
import plotly.express as px
import streamlit as st

from config import ACADEMIC_NOTICE, BRONZE_DIR, CITIES, COUNTRIES, GOLD_DIR, LANGUAGES, REPORTS_DIR, TREATMENTS
from src.recommendation import recommend_clinics_and_hotels

st.set_page_config(page_title="Sağlık Turisti Seyahat Asistanı", layout="wide")

st.markdown("""
<style>
    .stApp { background-color: #F4F7F6; }
    section[data-testid="stSidebar"] { background-color: #0F4C4C; color: #FFFFFF; }
    section[data-testid="stSidebar"] label, section[data-testid="stSidebar"] h1, section[data-testid="stSidebar"] p { color: #FFFFFF !important; }
    .notice-box { background: #FFFBEB; border: 1px solid #FDE68A; padding: 12px 16px; border-radius: 8px; color: #92400E; font-size: 14px; }
</style>
""", unsafe_allow_html=True)

menu = st.sidebar.radio(
    "Menü",
    [
        "1. Ana Sayfa",
        "2. Seyahat Planlama",
        "3. Klinik ve Otel Önerileri",
        "4. Maliyet Hesaplama",
        "5. Günlük Seyahat Planı",
        "6. Büyük Veri Analiz Paneli",
        "7. Makine Öğrenmesi",
        "8. Canlı Durum Paneli",
        "9. Veri Kalitesi",
        "10. Yönetici Paneli",
    ],
)

st.markdown(f"<div class='notice-box'>{ACADEMIC_NOTICE}</div>", unsafe_allow_html=True)

def load_json(path: Path, default=None):
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return default if default is not None else {}

summary = load_json(GOLD_DIR / "analytics_summary.json")
quality = load_json(REPORTS_DIR / "data_quality_report.json")
ml_metrics = load_json(GOLD_DIR / "ml_metrics.json")

if menu == "1. Ana Sayfa":
    st.title("Sağlık Turisti Seyahat Asistanı")
    st.write("Türkiye'ye sağlık turizmi amacıyla gelen yabancı hastalar için sentetik büyük veri destekli akıllı planlama platformu.")
    tables = quality.get("tables", {})
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Toplam Hasta", tables.get("patients", {}).get("silver", 0))
    c2.metric("Toplam Klinik", tables.get("clinics", {}).get("silver", 0))
    c3.metric("Toplam Otel", tables.get("hotels", {}).get("silver", 0))
    avg_c = summary.get("by_city", [{}])[0].get("avg_cost", 0) if summary.get("by_city") else 0
    c4.metric("Ortalama Seyahat Maliyeti", f"€{avg_c:,.0f}")

elif menu in ("2. Seyahat Planlama", "3. Klinik ve Otel Önerileri", "4. Maliyet Hesaplama", "5. Günlük Seyahat Planı"):
    st.title(menu)
    with st.form("plan_form"):
        c1, c2, c3 = st.columns(3)
        country = c1.selectbox("Geldiği ülke", [c[0] for c in COUNTRIES])
        treatment = c2.selectbox("Tedavi türü", [t[0] for t in TREATMENTS])
        city = c3.selectbox("Şehir", CITIES)
        start_d = c1.date_input("Başlangıç tarihi", date.today() + timedelta(days=14))
        end_d = c2.date_input("Bitiş tarihi", date.today() + timedelta(days=19))
        budget = c3.number_input("Toplam bütçe (€)", min_value=1000, max_value=25000, value=5500, step=250)
        language = c1.selectbox("Konuştuğu dil", LANGUAGES[:-1])
        priority = c2.selectbox("Öncelik", ["Ekonomik fiyat", "Yakınlık", "Memnuniyet"])
        companions = c3.selectbox("Refakatçi durumu", [0, 1, 2])
        submitted = st.form_submit_button("Plan oluştur")
    days = max(2, (end_d - start_d).days)
    clinics = pd.read_csv(BRONZE_DIR / "clinics.csv").to_dict("records")
    hotels = pd.read_csv(BRONZE_DIR / "hotels.csv").to_dict("records")
    recs = recommend_clinics_and_hotels(clinics, hotels, city, treatment, language, budget, priority, days)
    if submitted or True:
        st.subheader("En Uygun 3 Klinik")
        st.dataframe(pd.DataFrame(recs["clinics"])[["name", "specialty", "base_price_eur", "satisfaction_score", "languages", "score"]])
        st.subheader("En Uygun 3 Otel")
        st.dataframe(pd.DataFrame(recs["hotels"])[["name", "stars", "nightly_price_eur", "distance_km", "satisfaction_score", "score"]])
        st.warning("Bu plan tıbbi tavsiye değildir. Tedavi ve uçuş uygunluğu için doktor değerlendirmesi gereklidir.")

elif menu == "6. Büyük Veri Analiz Paneli":
    st.title("Büyük Veri Analiz Paneli (Spark SQL)")
    if summary.get("by_country"):
        st.plotly_chart(px.bar(pd.DataFrame(summary["by_country"]), x="country", y="count", title="Ülkelere Göre Sağlık Turisti Dağılımı", color_discrete_sequence=["#0F4C4C"]), use_container_width=True)
    if summary.get("by_treatment"):
        st.plotly_chart(px.bar(pd.DataFrame(summary["by_treatment"]), x="treatment_type", y="count", title="En Çok Tercih Edilen Tedavi Türleri", color_discrete_sequence=["#16A378"]), use_container_width=True)
    if summary.get("by_city"):
        st.plotly_chart(px.bar(pd.DataFrame(summary["by_city"]), x="city", y="avg_cost", title="Şehirlere Göre Ortalama Maliyet (€)", color_discrete_sequence=["#0F4C4C"]), use_container_width=True)

elif menu == "7. Makine Öğrenmesi":
    st.title("Makine Öğrenmesi (Spark MLlib)")
    c1, c2, c3 = st.columns(3)
    c1.metric("Model MAE", f"€{ml_metrics.get('mae', 0):,.2f}")
    c2.metric("Model RMSE", f"€{ml_metrics.get('rmse', 0):,.2f}")
    c3.metric("Temel Yöntem MAE", f"€{ml_metrics.get('baseline_mae', 0):,.2f}")

elif menu == "8. Canlı Durum Paneli":
    st.title("Canlı Durum Paneli (Structured Streaming)")
    st.info("JSON mikro-paket dosyaları: data/bronze/events_batches/")

elif menu == "9. Veri Kalitesi":
    st.title("Veri Kalitesi (Bronze / Silver / Gold)")
    st.json(quality)

elif menu == "10. Yönetici Paneli":
    st.title("Yönetici Paneli")
    st.json({"quality": quality, "ml_metrics": ml_metrics})
