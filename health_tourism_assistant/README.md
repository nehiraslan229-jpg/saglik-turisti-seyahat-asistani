# Sağlık Turisti Seyahat Asistanı

Üniversite **Sağlık Bilgi Sistemleri Teknikerliği — Büyük Veri** dersi kapsamında geliştirilmiş akademik proje.

> **Bilgilendirme:** Bu uygulama Büyük Veri dersi kapsamında geliştirilmiş akademik bir projedir. Kullanılan tüm veriler sentetiktir. Uygulama tıbbi teşhis veya tedavi önerisi sunmaz.

## Proje Mimarisi (Medallion)

- **Bronze (`data/bronze/`)**: Sentetik ham CSV ve JSON verileri (bilinçli olarak eklenen eksik, hatalı ve tekrarlayan kayıtlar dahil).
- **Silver (`data/silver/`)**: Temizlenmiş, tekrarlardan arındırılmış ve şema doğrulamasından geçmiş Parquet/JSON tablolar.
- **Gold (`data/gold/`)**: Analiz paneli, öneri motoru ve makine öğrenmesi için hazırlanmış küçük özet tablolar.

## Veri Tabloları (9 Tablo)

`patients`, `trips`, `clinics`, `hotels`, `flights`, `appointments`, `expenses`, `reviews`, `events`

## Canlı Önizleme Notu

Bu çalışma alanındaki canlı web önizlemesi (`http://localhost:3000`), Java/PySpark kurulu olmayan tarayıcı sanal alanında çalıştığı için doğrudan disk üzerindeki gerçek sentetik veri dosyalarını (`health_tourism_assistant/data/{bronze,silver,gold}/`) işleyen **Express + React + TypeScript** analitik motoruyla çalışır. Tüm grafikler, öneriler, maliyet kırılımları, akış uyarıları ve makine öğrenmesi metrikleri (MAE, RMSE, R²) bu gerçek dosyalardan canlı olarak hesaplanır.

Yerel bilgisayarınızda veya Google Colab'da PySpark + Streamlit sürümünü çalıştırmak için:

```bash
cd health_tourism_assistant
pip install -r requirements.txt
python -m src.data_generator
python -m src.data_cleaning
python -m src.analytics
python -m src.cost_prediction
python -m src.streaming
streamlit run app.py
```

Testleri çalıştırmak için:

```bash
pytest tests/test_pipeline.py
```

## Klasör Yapısı

```text
health_tourism_assistant/
├── app.py                  # Streamlit arayüzü (10 sayfa)
├── config.py               # Merkezi ayarlar (tek DATASET_SCALE ayarı)
├── requirements.txt
├── README.md
├── data/
│   ├── bronze/             # Ham CSV ve JSON dosyaları + events_batches/
│   ├── silver/             # Temizlenmiş Parquet/JSON dosyaları
│   └── gold/               # Küçük özet tablolar
├── src/
│   ├── data_generator.py   # Sentetik veri üretimi (9 tablo)
│   ├── data_cleaning.py    # PySpark Bronze -> Silver temizleme & kalite raporu
│   ├── analytics.py        # Spark SQL analizleri -> Gold özetleri
│   ├── recommendation.py   # Ağırlıklı klinik & otel öneri motoru
│   ├── cost_prediction.py  # Spark MLlib maliyet tahmin modeli (MAE/RMSE)
│   └── streaming.py        # Structured Streaming uçuş gecikme takibi
├── models/                 # Eğitilmiş model ve metrikler
├── reports/                # Veri kalitesi ve boru hattı raporları
└── tests/
    └── test_pipeline.py
```
