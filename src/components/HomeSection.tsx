import { ArrowRight, Building2, Info, ShieldAlert } from 'lucide-react';
import type { AnalyticsSummary, PageId } from '../types.ts';
import { formatEur, formatNumber } from '../utils/format.ts';
import { trAcademicNotice, useLang } from '../i18n.tsx';

interface HomeSectionProps {
  academicNotice: string;
  analytics: AnalyticsSummary;
  onNavigate: (page: PageId) => void;
}

const HERO_IMG = '/src/assets/images/hero_health_istanbul_1798414761333.jpg';
const CLINIC_IMG = '/src/assets/images/clinic_modern_interior_1798414761079.jpg';
const HOTEL_IMG = '/src/assets/images/hotel_serenity_suite_1798414761316.jpg';

export function HomeSection({ analytics, onNavigate }: HomeSectionProps) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const { kpis } = analytics;

  return (
    <div className="space-y-8">
      {/* Sleek academic notice banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] px-4 py-3 text-[13px] leading-relaxed text-amber-800 backdrop-blur-md dark:border-amber-400/20 dark:bg-amber-400/[0.06] dark:text-amber-200/95">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" />
        <p>{trAcademicNotice(lang)}</p>
      </div>

      {/* Hero Split */}
      <section className="ci-card grid items-stretch gap-0 overflow-hidden rounded-2xl lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-8 p-7 sm:p-10 lg:col-span-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{isEn ? 'Health Information Systems' : 'Sağlık Bilgi Sistemleri'}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? 'Big Data Project' : 'Büyük Veri Projesi'}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? 'Synthetic Dataset' : 'Sentetik Veri Seti'}</span>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[2.5rem] sm:leading-[1.1]">
              {isEn ? 'Health Tourist Travel Assistant' : 'Sağlık Turisti Seyahat Asistanı'}
            </h1>
            <p className="max-w-xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              {isEn
                ? 'Welcome. This platform recommends the most suitable synthetic clinics and hotels in Türkiye based on country, treatment type, budget, dates, and priorities; estimates travel costs and builds a day-by-day itinerary.'
                : 'Hoş geldiniz. Bu platform, Türkiye’ye sağlık turizmi amacıyla gelen yabancı hastaların ülke, tedavi türü, bütçe, tarih ve öncelik tercihlerine göre en uygun sentetik klinik ve otelleri önerir; tahmini maliyeti hesaplar ve gün gün seyahat planı oluşturur.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('planning')}
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              <span>{isEn ? 'Create travel plan' : 'Seyahat planı oluştur'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quality')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300/80 bg-white/60 px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors duration-150 hover:border-emerald-500/40 hover:bg-white dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-slate-100 dark:hover:border-emerald-400/40 dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0"
            >
              <span>{isEn ? 'Medallion data quality' : 'Medallion veri kalitesi'}</span>
            </button>
          </div>
        </div>

        <div className="relative min-h-[260px] bg-gradient-to-br from-[#0B2229] to-[#0E3F3D] lg:col-span-6 lg:min-h-full">
          <img
            src={HERO_IMG}
            alt={
              isEn
                ? 'Modern medical tourism terrace overlooking Istanbul Bosphorus'
                : 'İstanbul Boğazı manzaralı modern sağlık turizmi terası'
            }
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070D12]/80 via-[#070D12]/20 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-white/90">
            <span>İstanbul · Antalya · İzmir · Ankara</span>
            <span className="font-mono tabular-nums text-emerald-300">Bronze → Silver → Gold</span>
          </div>
        </div>
      </section>

      {/* 4 Real KPI Row */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: isEn ? 'Total patients' : 'Toplam hasta sayısı',
            value: formatNumber(kpis.totalPatients),
            sub: isEn ? 'Validated in Silver layer' : 'Silver katmanında doğrulanan',
            accent: 'text-slate-900 dark:text-white',
          },
          {
            label: isEn ? 'Total clinics' : 'Toplam klinik sayısı',
            value: formatNumber(kpis.totalClinics),
            sub: isEn ? '4 cities · 7 specialties' : '4 şehir · 7 tedavi branşı',
            accent: 'text-slate-900 dark:text-white',
          },
          {
            label: isEn ? 'Total hotels' : 'Toplam otel sayısı',
            value: formatNumber(kpis.totalHotels),
            sub: isEn ? '3, 4 & 5-star synthetic' : '3, 4 ve 5 yıldızlı sentetik',
            accent: 'text-slate-900 dark:text-white',
          },
          {
            label: isEn ? 'Average trip cost' : 'Ortalama seyahat maliyeti',
            value: formatEur(kpis.avgTripCostEur),
            sub: isEn
              ? `Average of ${formatNumber(kpis.totalTrips)} trips`
              : `${formatNumber(kpis.totalTrips)} seyahat ortalaması`,
            accent: 'text-emerald-700 dark:text-emerald-400',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="ci-card ci-card-hover rounded-xl p-5">
            <div className="text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
              {kpi.label}
            </div>
            <div
              className={`mt-2.5 font-mono text-2xl font-semibold tracking-tight tabular-nums sm:text-[1.75rem] ${kpi.accent}`}
            >
              {kpi.value}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-500">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* Purpose & Visual Pair */}
      <section className="grid gap-6 lg:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('recommendations')}
          className="ci-card ci-card-hover group overflow-hidden rounded-2xl text-left"
        >
          <div className="aspect-[16/9] overflow-hidden bg-slate-900/40">
            <img
              src={CLINIC_IMG}
              alt={isEn ? 'Bright modern clinic reception area' : 'Aydınlık modern klinik karşılama alanı'}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
          <div className="p-6">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Building2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>{isEn ? 'Recommendation Engine' : 'Öneri Motoru'}</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
              {isEn ? 'Clinic and hotel matching' : 'Klinik ve otel eşleştirme'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {isEn
                ? 'Top 3 synthetic clinics and 3 hotels are ranked with transparent reasons based on your budget, language, proximity, and satisfaction priorities.'
                : 'Bütçe, dil, yakınlık ve memnuniyet önceliklerinize göre en uygun 3 sentetik klinik ve 3 otel ağırlıklı puanlama ile gerekçeleriyle sıralanır.'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quality')}
          className="ci-card ci-card-hover group overflow-hidden rounded-2xl text-left"
        >
          <div className="aspect-[16/9] overflow-hidden bg-slate-900/40">
            <img
              src={HOTEL_IMG}
              alt={
                isEn
                  ? 'Calm and comfortable medical tourism hotel suite'
                  : 'Sakin ve konforlu sağlık turizmi konaklama odası'
              }
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
          <div className="p-6">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Info className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-[#D97757]">Bronze</span>
              <span aria-hidden="true">→</span>
              <span className="text-[#94A3B8]">Silver</span>
              <span aria-hidden="true">→</span>
              <span className="text-[#EAB308]">Gold</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
              {isEn ? 'End-to-end Big Data architecture' : 'Uçtan uca büyük veri mimarisi'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {isEn
                ? '9 synthetic tables are cleaned from the raw layer into quality reports, used to train a cost prediction model, and paired with live flight delay monitoring.'
                : '9 sentetik tablo ham CSV/JSON katmanından temizlenir, kalite raporuna aktarılır, maliyet tahmin modeli eğitilir ve canlı uçuş gecikmeleri takip edilir.'}
            </p>
          </div>
        </button>
      </section>
    </div>
  );
}
