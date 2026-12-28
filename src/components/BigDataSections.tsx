import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Database,
  Download,
  Info,
  Pause,
  Play,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AnalyticsSummary,
  BootstrapResponse,
  DataQualityReport,
  DatasetScale,
  MlMetrics,
  StreamingResponse,
} from '../types.ts';
import { formatEur, formatNumber } from '../utils/format.ts';
import { predictSingleCostInMemory } from '../data/inMemoryPipeline.ts';
import {
  trCountry,
  trDelayBucket,
  trExpense,
  trIssueDetail,
  trIssueResolution,
  trIssueType,
  trSeason,
  trSeverity,
  trStreamNote,
  trTreatment,
  useLang,
} from '../i18n.tsx';

function getChartTheme(theme: 'dark' | 'light') {
  return theme === 'dark'
    ? {
        grid: 'rgba(255,255,255,0.07)',
        tick: '#8FA4B2',
        tooltipBg: '#0D1720',
        tooltipBorder: 'rgba(255,255,255,0.14)',
        tooltipText: '#F1F5F9',
      }
    : {
        grid: 'rgba(15,42,46,0.09)',
        tick: '#4E686B',
        tooltipBg: '#FFFFFF',
        tooltipBorder: 'rgba(15,42,46,0.14)',
        tooltipText: '#0F2326',
      };
}

const CHART_COLORS = ['#10B981', '#0EA5E9', '#94A3B8', '#D97757', '#EAB308'];

export function AnalyticsSection({
  analytics,
  theme,
}: {
  analytics: AnalyticsSummary;
  theme: 'dark' | 'light';
}) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const ct = getChartTheme(theme);

  const byCountryData = useMemo(
    () => analytics.byCountry.map((d) => ({ ...d, countryLabel: trCountry(d.country, lang) })),
    [analytics.byCountry, lang]
  );
  const byTreatmentData = useMemo(
    () =>
      analytics.byTreatment.map((d) => ({
        ...d,
        treatmentLabel: trTreatment(d.treatment_type, lang),
      })),
    [analytics.byTreatment, lang]
  );
  const bySeasonData = useMemo(
    () => analytics.bySeason.map((d) => ({ ...d, seasonLabel: trSeason(d.season, lang) })),
    [analytics.bySeason, lang]
  );
  const byExpenseData = useMemo(
    () =>
      analytics.byExpenseCategory.map((d) => ({
        ...d,
        categoryLabel: trExpense(d.category, lang),
      })),
    [analytics.byExpenseCategory, lang]
  );
  const flightDelaysData = useMemo(
    () => analytics.flightDelays.map((d) => ({ ...d, bucketLabel: trDelayBucket(d.bucket, lang) })),
    [analytics.flightDelays, lang]
  );

  const insights = useMemo(() => {
    if (!isEn) return analytics.insights;
    const topCountry = analytics.byCountry[0];
    const topTreatment = analytics.byTreatment[0];
    const sortedCities = [...analytics.byCity].sort((a, b) => a.avgCost - b.avgCost);
    const lowCity = sortedCities[0];
    const highCity = sortedCities[sortedCities.length - 1];
    const peakSeason = [...analytics.bySeason].sort((a, b) => b.count - a.count)[0];
    const topExpense = [...analytics.byExpenseCategory].sort((a, b) => b.totalEur - a.totalEur)[0];
    const criticalDelay = analytics.flightDelays[analytics.flightDelays.length - 1];
    return {
      country: topCountry
        ? `${trCountry(topCountry.country, 'en')} accounts for the highest share of synthetic medical tourists (${formatNumber(topCountry.count)} trips).`
        : analytics.insights.country,
      treatment: topTreatment
        ? `${trTreatment(topTreatment.treatment_type, 'en')} leads overall demand (${formatNumber(topTreatment.count)} procedures).`
        : analytics.insights.treatment,
      city:
        lowCity && highCity
          ? `${lowCity.city} has the lowest average cost (${formatEur(lowCity.avgCost)}), while ${highCity.city} is highest (${formatEur(highCity.avgCost)}).`
          : analytics.insights.city,
      season: peakSeason
        ? `Patient volume peaks in ${trSeason(peakSeason.season, 'en')} (${formatNumber(peakSeason.count)} trips).`
        : analytics.insights.season,
      expense: topExpense
        ? `${trExpense(topExpense.category, 'en')} represents the largest spending share (${formatEur(topExpense.totalEur)} total).`
        : analytics.insights.expense,
      delay: criticalDelay
        ? `${formatNumber(criticalDelay.count)} flights experienced critical delays (120+ min) impacting next-day appointments.`
        : analytics.insights.delay,
    };
  }, [analytics, isEn]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {isEn ? 'Big Data Analytics Dashboard' : 'Büyük Veri Analiz Paneli'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {isEn
            ? `Synthetic data analytics powered by Gold layer summary tables (${formatNumber(analytics.kpis.totalTrips)} cleaned trip records).`
            : `Gold katmanındaki özet tablolardan beslenen gerçek sentetik veri analizleri (${formatNumber(analytics.kpis.totalTrips)} temizlenmiş seyahat kaydı).`}
        </p>
      </div>

      <div className="ci-card flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        <p>
          {isEn ? (
            <>
              <strong>Why it matters?</strong> Instead of raw Bronze data, these charts are
              computed from the cleaned <strong>Silver → Gold</strong> layers with duplicates,
              missing fields, and negative values removed so city costs and country shares stay
              accurate.
            </>
          ) : (
            <>
              <strong>Neden önemli?</strong> Bu grafikler ham Bronze veriler yerine tekrarlı, boş ve
              negatif tutarlı kayıtları temizlenmiş <strong>Silver → Gold</strong> katmanından
              hesaplanır; böylece şehir maliyetleri ve ülke dağılımları bozulmadan yansır.
            </>
          )}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn
              ? 'Medical tourist distribution by country'
              : 'Ülkelere göre sağlık turisti dağılımı'}
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={byCountryData} margin={{ top: 8, right: 12, left: 0, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis
                  dataKey="countryLabel"
                  tick={{ fontSize: 10.5, fill: ct.tick }}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={52}
                />
                <YAxis tick={{ fontSize: 11, fill: ct.tick }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="count"
                  name={isEn ? 'Trips' : 'Seyahat'}
                  fill="#10B981"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {insights.country}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Most requested treatment types' : 'En çok tercih edilen tedavi türleri'}
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={byTreatmentData}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis type="number" tick={{ fontSize: 11, fill: ct.tick }} />
                <YAxis
                  dataKey="treatmentLabel"
                  type="category"
                  width={136}
                  tick={{ fontSize: 11, fill: ct.tick }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="count"
                  name={isEn ? 'Procedures' : 'İşlem sayısı'}
                  fill="#0EA5E9"
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {insights.treatment}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Average trip cost by city (€)' : 'Şehirlere göre ortalama maliyet (€)'}
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={analytics.byCity} margin={{ top: 8, right: 12, left: 4, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="city" tick={{ fontSize: 11.5, fill: ct.tick }} />
                <YAxis tick={{ fontSize: 11, fill: ct.tick }} />
                <Tooltip
                  formatter={(v) => [formatEur(Number(v)), isEn ? 'Avg. cost' : 'Ort. maliyet']}
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="avgCost" radius={[6, 6, 0, 0]}>
                  {analytics.byCity.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {insights.city}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Patient volume by season' : 'Mevsimlere göre hasta yoğunluğu'}
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={bySeasonData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="seasonLabel" tick={{ fontSize: 11.5, fill: ct.tick }} />
                <YAxis tick={{ fontSize: 11, fill: ct.tick }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name={isEn ? 'Trips' : 'Seyahat'}
                  stroke="#EAB308"
                  fill="rgba(234,179,8,0.16)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {insights.season}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Spending category breakdown' : 'Harcama kategorilerinin dağılımı'}
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={byExpenseData}
                  dataKey="totalEur"
                  nameKey="categoryLabel"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={2}
                >
                  {byExpenseData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [formatEur(Number(v)), isEn ? 'Total' : 'Toplam']}
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {insights.expense}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Flight delay distribution' : 'Uçuş gecikmelerinin analizi'}
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={flightDelaysData} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="bucketLabel" tick={{ fontSize: 10.5, fill: ct.tick }} />
                <YAxis tick={{ fontSize: 11, fill: ct.tick }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name={isEn ? 'Flights' : 'Uçuş sayısı'} radius={[6, 6, 0, 0]}>
                  {flightDelaysData.map((d, i) => (
                    <Cell
                      key={d.bucket}
                      fill={
                        i === 0 ? '#10B981' : i === 1 ? '#94A3B8' : i === 2 ? '#F59E0B' : '#F87171'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {insights.delay}
          </p>
        </article>
      </div>
    </div>
  );
}

export function MlSection({
  metrics,
  meta,
  theme,
}: {
  metrics: MlMetrics;
  meta: BootstrapResponse['meta'];
  theme: 'dark' | 'light';
}) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const ct = getChartTheme(theme);
  const [form, setForm] = useState({
    treatment_type: meta.treatments[0].name,
    city: meta.cities[0],
    hotel_stars: 4,
    duration_days: 5,
    companion_count: 1,
    budget_eur: 5500,
  });
  const [pred, setPred] = useState<{ predictedEur: number; baselineMeanEur: number } | null>(null);
  const [loading, setLoading] = useState(false);

  const runPredict = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = predictSingleCostInMemory(form);
      setPred(data);
    } finally {
      setLoading(false);
    }
  };

  const compareData = [
    { metric: 'MAE (€)', model: metrics.mae, baseline: metrics.baselineMae },
    { metric: 'RMSE (€)', model: metrics.rmse, baseline: metrics.baselineRmse },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {isEn ? 'Machine Learning · Cost Prediction Model' : 'Makine Öğrenmesi · Maliyet Tahmin Modeli'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {metrics.model} · {isEn ? 'Train' : 'Eğitim'}: {formatNumber(metrics.trainCount)}{' '}
          {isEn ? 'records' : 'kayıt'} · {isEn ? 'Test' : 'Test'}: {formatNumber(metrics.testCount)}{' '}
          {isEn ? 'records.' : 'kayıt.'}
        </p>
      </div>

      <div className="ci-card flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        <p>
          {isEn ? (
            <>
              <strong>Why it matters?</strong> If negative costs and missing country rows removed
              in the Silver layer entered training, <strong>MAE (€{Math.round(metrics.mae)})</strong>{' '}
              and <strong>RMSE (€{Math.round(metrics.rmse)})</strong> would be artificially inflated
              and budget forecasts would drift.
            </>
          ) : (
            <>
              <strong>Neden önemli?</strong> Silver katmanında elenen negatif maliyet ve eksik ülke
              kayıtları model eğitimine girseydi <strong>MAE (€{Math.round(metrics.mae)})</strong> ve{' '}
              <strong>RMSE (€{Math.round(metrics.rmse)})</strong> hata metrikleri yapay şekilde
              yükselir, bütçe tahminleri sapardı.
            </>
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEn ? 'Model MAE' : 'Model MAE'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatEur(metrics.mae)}
          </div>
          <div className="mt-1 text-xs font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
            {isEn
              ? `${metrics.maeImprovementPct}% lower error vs baseline`
              : `Baz çizgisine göre %${metrics.maeImprovementPct} daha düşük hata`}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEn ? 'Model RMSE' : 'Model RMSE'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatEur(metrics.rmse)}
          </div>
          <div className="mt-1 text-xs font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
            {isEn ? `${metrics.rmseImprovementPct}% improvement` : `%${metrics.rmseImprovementPct} iyileşme`}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEn ? 'R² Score' : 'R² Açıklayıcılık'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {metrics.r2.toFixed(4)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {isEn ? 'Test split score' : 'Test veri seti skoru'}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEn ? 'Baseline (Mean) MAE' : 'Temel Yöntem (Ortalama) MAE'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
            {formatEur(metrics.baselineMae)}
          </div>
          <div className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
            {isEn ? 'Constant mean:' : 'Sabit tahmin:'} {formatEur(metrics.baselineMeanEur)}
          </div>
        </div>
      </div>

      <form onSubmit={runPredict} className="ci-card rounded-2xl p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {isEn ? 'Calculate live cost prediction' : 'Canlı maliyet tahmini hesapla'}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {isEn ? 'Treatment' : 'Tedavi'}
            </span>
            <select
              value={form.treatment_type}
              onChange={(e) => setForm({ ...form, treatment_type: e.target.value })}
              className="ci-input w-full rounded-lg px-2.5 py-2 text-xs"
            >
              {meta.treatments.map((t) => (
                <option key={t.name} value={t.name}>
                  {trTreatment(t.name, lang)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {isEn ? 'City' : 'Şehir'}
            </span>
            <select
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="ci-input w-full rounded-lg px-2.5 py-2 text-xs"
            >
              {meta.cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {isEn ? 'Hotel' : 'Otel'}
            </span>
            <select
              value={form.hotel_stars}
              onChange={(e) => setForm({ ...form, hotel_stars: Number(e.target.value) })}
              className="ci-input w-full rounded-lg px-2.5 py-2 text-xs"
            >
              <option value={3}>{isEn ? '3 Stars' : '3 Yıldız'}</option>
              <option value={4}>{isEn ? '4 Stars' : '4 Yıldız'}</option>
              <option value={5}>{isEn ? '5 Stars' : '5 Yıldız'}</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {isEn ? 'Days' : 'Gün'}
            </span>
            <input
              type="number"
              min={2}
              max={20}
              value={form.duration_days}
              onChange={(e) => setForm({ ...form, duration_days: Number(e.target.value) })}
              className="ci-input w-full rounded-lg px-2.5 py-2 font-mono text-xs tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {isEn ? 'Companions' : 'Refakatçi'}
            </span>
            <select
              value={form.companion_count}
              onChange={(e) => setForm({ ...form, companion_count: Number(e.target.value) })}
              className="ci-input w-full rounded-lg px-2.5 py-2 text-xs"
            >
              <option value={0}>0</option>
              <option value={1}>1</option>
              <option value={2}>2</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {isEn ? 'Budget (€)' : 'Bütçe (€)'}
            </span>
            <input
              type="number"
              min={1500}
              max={25000}
              step={250}
              value={form.budget_eur}
              onChange={(e) => setForm({ ...form, budget_eur: Number(e.target.value) })}
              className="ci-input w-full rounded-lg px-2.5 py-2 font-mono text-xs tabular-nums"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            {pred ? (
              <span>
                {isEn ? 'ML Estimate:' : 'ML Tahmini:'}{' '}
                <strong className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatEur(pred.predictedEur)}
                </strong>{' '}
                · {isEn ? 'Baseline mean:' : 'Temel ortalama:'}{' '}
                <span className="font-mono tabular-nums">{formatEur(pred.baselineMeanEur)}</span>
              </span>
            ) : isEn ? (
              'Choose parameters and click the button to get an estimate.'
            ) : (
              'Tahmin almak için parametreleri seçip butona basın.'
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[40px] rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
          >
            {loading
              ? isEn
                ? 'Calculating...'
                : 'Hesaplanıyor...'
              : isEn
                ? 'Predict cost'
                : 'Maliyet tahmin et'}
          </button>
        </div>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ci-card rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn
              ? 'Model vs baseline error comparison (€)'
              : 'Model ile temel yöntem hata karşılaştırması (€)'}
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={compareData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="metric" tick={{ fontSize: 12, fill: ct.tick }} />
                <YAxis tick={{ fontSize: 11, fill: ct.tick }} />
                <Tooltip
                  formatter={(v) => formatEur(Number(v))}
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="model"
                  name={isEn ? 'Ridge Model' : 'Ridge Model'}
                  fill="#10B981"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="baseline"
                  name={isEn ? 'Baseline Mean' : 'Temel Ortalama'}
                  fill="#D97757"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ci-card rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Test set: Actual vs Predicted (€)' : 'Test verisi: Gerçek vs Tahmin (€)'}
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <ScatterChart margin={{ top: 10, right: 16, left: 4, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis
                  type="number"
                  dataKey="actual"
                  name={isEn ? 'Actual' : 'Gerçek'}
                  tick={{ fontSize: 11, fill: ct.tick }}
                />
                <YAxis
                  type="number"
                  dataKey="predicted"
                  name={isEn ? 'Predicted' : 'Tahmin'}
                  tick={{ fontSize: 11, fill: ct.tick }}
                />
                <Tooltip
                  formatter={(v) => formatEur(Number(v))}
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Scatter data={metrics.samples} fill="#10B981" fillOpacity={0.85} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StreamingSection({
  streaming,
  onIngest,
  ingesting,
}: {
  streaming: StreamingResponse;
  onIngest: () => void;
  ingesting: boolean;
}) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const [filter, setFilter] = useState<'Tümü' | 'Kritik' | 'Uyarı' | 'Normal'>('Tümü');
  const [autoStream, setAutoStream] = useState(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const ingestRef = useRef(onIngest);
  ingestRef.current = onIngest;

  useEffect(() => {
    if (!autoStream) return;
    const intervalMs = speed === 2 ? 3000 : 6000;
    const timer = window.setInterval(() => {
      ingestRef.current();
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [autoStream, speed]);

  const filtered =
    filter === 'Tümü' ? streaming.events : streaming.events.filter((e) => e.severity === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isEn ? 'Live Stream Dashboard' : 'Canlı Durum Paneli'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isEn ? (
              <>
                Flight delays and appointment risk alerts from JSON micro-batch events (
                {streaming.totalBatches} batches · latest:{' '}
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {streaming.latestBatchFile}
                </span>
                ).
              </>
            ) : (
              <>
                JSON mikro-paket olay kayıtları ({streaming.totalBatches} dosya · son paket:{' '}
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {streaming.latestBatchFile}
                </span>
                ) üzerinden uçuş gecikmeleri ve randevu risk uyarıları.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoStream((v) => !v)}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              autoStream
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-slate-200/90 bg-white/80 text-slate-700 hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200'
            }`}
          >
            {autoStream ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>
              {autoStream
                ? isEn
                  ? 'Pause'
                  : 'Duraklat'
                : isEn
                  ? 'Start stream'
                  : 'Akışı başlat'}
            </span>
          </button>

          <div className="flex items-center gap-0.5 rounded-lg border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/[0.08] dark:bg-white/[0.04]">
            {([1, 2] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setSpeed(spd)}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  speed === spd
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-emerald-600 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onIngest}
            disabled={ingesting}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${ingesting ? 'animate-spin' : ''}`} />
            <span>
              {ingesting
                ? isEn
                  ? 'Ingesting...'
                  : 'İşleniyor...'
                : isEn
                  ? 'Ingest new batch'
                  : 'Yeni olay paketi işle'}
            </span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEn ? 'Processed events' : 'İşlenen olay kaydı'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {formatNumber(streaming.totalEvents)}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl border-red-400/25 bg-red-500/[0.06] p-5">
          <div className="text-xs text-red-700 dark:text-red-300">
            {isEn ? 'Critical appointment risk (120+ min)' : 'Kritik randevu riski (120+ dk)'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-red-600 dark:text-red-400 tabular-nums">
            {formatNumber(streaming.criticalCount)}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEn ? 'Moderate delay warning (45-119 min)' : 'Orta gecikme uyarısı (45-119 dk)'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
            {formatNumber(streaming.warningCount)}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEn ? 'Average delay' : 'Ortalama gecikme'}
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {streaming.avgDelayMinutes} {isEn ? 'min' : 'dk'}
          </div>
        </div>
      </div>

      <div className="ci-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Event stream & appointment alerts' : 'Olay akışı ve randevu uyarıları'}
          </h2>
          <div className="flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/[0.08] dark:bg-white/[0.04]">
            {(['Tümü', 'Kritik', 'Uyarı', 'Normal'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setFilter(lvl)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === lvl
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-emerald-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {trSeverity(lvl, lang)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                <th className="py-2.5 pr-3 font-medium">{isEn ? 'Time' : 'Zaman'}</th>
                <th className="py-2.5 pr-3 font-medium">
                  {isEn ? 'Flight / City' : 'Uçuş / Şehir'}
                </th>
                <th className="py-2.5 pr-3 text-right font-medium">
                  {isEn ? 'Delay' : 'Gecikme'}
                </th>
                <th className="py-2.5 pr-3 font-medium">{isEn ? 'Status' : 'Durum'}</th>
                <th className="py-2.5 pr-3 font-medium">{isEn ? 'Appointment' : 'Randevu'}</th>
                <th className="py-2.5 font-medium">{isEn ? 'Notes' : 'Açıklama'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.05]">
              {filtered.slice(0, 20).map((ev) => (
                <tr
                  key={ev.event_id}
                  className="transition-colors hover:bg-slate-100/70 dark:hover:bg-white/[0.04]"
                >
                  <td className="py-2.5 pr-3 font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {ev.event_time.replace('T', ' ')}
                  </td>
                  <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                    {ev.flight_id} · {ev.destination_city}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {ev.delay_minutes} {isEn ? 'min' : 'dk'}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        ev.severity === 'Kritik'
                          ? 'text-red-600 dark:text-[#F87171]'
                          : ev.severity === 'Uyarı'
                            ? 'text-amber-600 dark:text-[#F59E0B]'
                            : 'text-emerald-600 dark:text-[#10B981]'
                      }`}
                    >
                      {ev.severity === 'Kritik' && <AlertTriangle className="h-3.5 w-3.5" />}
                      {trSeverity(ev.severity, lang)}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {ev.appointment_date ? `${ev.appointment_date} ${ev.appointment_time}` : '—'}
                  </td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-400">
                    {trStreamNote(ev.note, ev.delay_minutes, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MiniSparkline({ points, color }: { points: number[]; color: string }) {
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = Math.max(1, max - min);
  const w = 96;
  const h = 28;
  const d = points
    .map((p, i) => {
      const x = (i / Math.max(1, points.length - 1)) * w;
      const y = h - 3 - ((p - min) / span) * (h - 6);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0 overflow-visible" aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function QualitySection({
  quality,
  onDownload,
}: {
  quality: DataQualityReport;
  onDownload: () => void;
}) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const [layer, setLayer] = useState<'bronze' | 'silver' | 'gold'>('bronze');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'issues' | 'clean'>('all');

  const sampleRows =
    layer === 'bronze'
      ? quality.samples.bronzePatients
      : layer === 'silver'
        ? quality.samples.silverPatients
        : quality.samples.goldByCity;
  const sampleHeaders = sampleRows.length ? Object.keys(sampleRows[0]) : [];

  const filteredTables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return quality.tables.filter((t) => {
      if (q && !t.table.toLowerCase().includes(q)) return false;
      if (statusFilter === 'issues' && t.removedCount === 0) return false;
      if (statusFilter === 'clean' && t.removedCount > 0) return false;
      return true;
    });
  }, [quality.tables, searchQuery, statusFilter]);

  const sparkBronze = quality.tables.map((t) => t.bronzeCount);
  const sparkSilver = quality.tables.map((t) => t.silverCount);
  const sparkGold = [2, 3, 4, 4, 5, quality.totals.goldSummaryTables];

  const medallionCards = [
    {
      id: 'bronze' as const,
      label: isEn ? 'BRONZE · Raw Layer' : 'BRONZE · Ham Katman',
      color: '#D97757',
      count: quality.totals.bronzeRecords,
      desc: isEn
        ? 'Raw CSV and JSON micro-batch records.'
        : 'Ham CSV ve JSON mikro-paket kayıtları.',
      tooltip: isEn
        ? 'Raw, unvalidated source records (including intentional dirty rows) preserved as ingested.'
        : 'Kaynak sistemden gelen ham, doğrulanmamış veriler (bilinçli kirli kayıtlar dahil) değiştirilmeden saklanır.',
      spark: sparkBronze,
    },
    {
      id: 'silver' as const,
      label: isEn ? 'SILVER · Clean Layer' : 'SILVER · Temiz Katman',
      color: '#94A3B8',
      count: quality.totals.silverRecords,
      desc: isEn
        ? `${quality.totals.removedRecords} invalid/missing/duplicate rows removed.`
        : `${quality.totals.removedRecords} hatalı/eksik/tekrarlı kayıt ayıklandı.`,
      tooltip: isEn
        ? 'Trusted tables validated via dropDuplicates, schema checks, and range filters.'
        : 'dropDuplicates, şema kontrolü ve mantıksal aralık filtrelerinden geçirilmiş güvenilir tablolar.',
      spark: sparkSilver,
    },
    {
      id: 'gold' as const,
      label: isEn ? 'GOLD · Summary Layer' : 'GOLD · Özet Katman',
      color: '#EAB308',
      count: quality.totals.goldSummaryTables,
      desc: isEn
        ? 'Curated summaries for analytics and ML.'
        : 'Analiz paneli ve ML için hazır özetler.',
      tooltip: isEn
        ? 'Compact aggregate tables produced for dashboard visuals and ML pipelines.'
        : 'Spark SQL / analitik motor ile üretilmiş, doğrudan arayüzde ve ML modellerinde kullanılan küçük özet tablolar.',
      spark: sparkGold,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isEn ? 'Data Quality · Medallion Architecture' : 'Veri Kalitesi · Medallion Mimarisi'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isEn ? (
              <>
                <span className="font-medium text-[#D97757]">Bronze</span> (raw CSV/JSON) →{' '}
                <span className="font-medium text-[#94A3B8]">Silver</span> (cleaned &amp;
                deduplicated) → <span className="font-medium text-[#EAB308]">Gold</span> (curated
                summaries).
              </>
            ) : (
              <>
                <span className="font-medium text-[#D97757]">Bronze</span> (ham CSV/JSON) →{' '}
                <span className="font-medium text-[#94A3B8]">Silver</span> (temizlenmiş ve
                tekilleştirilmiş) → <span className="font-medium text-[#EAB308]">Gold</span> (hazır
                özetler).
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200/90 bg-white/80 px-4 py-2 text-xs font-medium text-slate-700 hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{isEn ? 'Download quality report (JSON)' : 'Kalite raporunu indir (JSON)'}</span>
        </button>
      </div>

      {/* Medallion KPI Cards with Sparklines, Flow Arrows & Hover Layer Tooltip */}
      <div className="grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        {medallionCards.map((card, idx) => {
          const active = layer === card.id;
          return (
            <div key={card.id} className="contents">
              <button
                type="button"
                onClick={() => setLayer(card.id)}
                title={card.tooltip}
                className={`ci-card ci-card-hover group relative flex flex-col justify-between rounded-xl p-5 text-left ${
                  active ? 'ring-1 ring-white/25 dark:border-white/25' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div
                      className="flex items-center gap-1.5 text-xs font-semibold tracking-wide"
                      style={{ color: card.color }}
                    >
                      <Database className="h-3.5 w-3.5" />
                      <span>{card.label}</span>
                    </div>
                    <div className="pt-1 font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
                      {formatNumber(card.count)}
                    </div>
                  </div>
                  <MiniSparkline points={card.spark} color={card.color} />
                </div>

                <div className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {card.desc}
                </div>

                {/* Hover explanation strip */}
                <div className="mt-2.5 hidden border-t border-slate-200/70 pt-2 text-[11px] leading-snug text-slate-500 group-hover:block dark:border-white/[0.07] dark:text-slate-400">
                  {card.tooltip}
                </div>
              </button>

              {idx < 2 && (
                <div
                  className="hidden items-center justify-center text-slate-400 dark:text-slate-500 lg:flex"
                  aria-hidden="true"
                >
                  <ArrowRight className="h-5 w-5" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Traceability Note */}
      <div className="ci-card flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <p>
          {isEn ? (
            <>
              <strong>Why it matters?</strong> If the{' '}
              <strong className="font-mono text-amber-600 dark:text-amber-400">
                {quality.totals.removedRecords}
              </strong>{' '}
              invalid, missing, or duplicate records caught in Bronze reached analytics or the Ridge
              Regression model without Silver cleaning, average costs, country shares, and ML errors
              (MAE/RMSE) would be distorted.
            </>
          ) : (
            <>
              <strong>Neden önemli?</strong> Bronze katmanında yakalanan{' '}
              <strong className="font-mono text-amber-600 dark:text-amber-400">
                {quality.totals.removedRecords}
              </strong>{' '}
              hatalı, eksik veya tekrarlı kayıt Silver katmanında ayıklanmadan Büyük Veri analizlerine
              veya Ridge Regresyon modeline aktarılsaydı; ortalama maliyetler, ülke payları ve ML
              hata oranları (MAE/RMSE) hatalı çıkardı.
            </>
          )}
        </p>
      </div>

      {/* Table Quality Audit with Search/Filter & Progress Bar */}
      <div className="ci-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Table-level quality audit' : 'Tablo bazlı kalite denetimi'}
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search table...' : 'Tablo ara...'}
                aria-label={isEn ? 'Search by table name' : 'Tablo adına göre ara'}
                className="ci-input w-44 rounded-lg py-1.5 pl-8 pr-3 text-xs"
              />
            </label>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/[0.08] dark:bg-white/[0.04]">
              {(
                [
                  { id: 'all', label: isEn ? 'All' : 'Tümü' },
                  { id: 'issues', label: isEn ? 'With issues' : 'Sorunlu' },
                  { id: 'clean', label: isEn ? '100% Valid' : '%100 Geçerli' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === f.id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-emerald-600 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                <th className="py-2.5 pr-3 font-medium">{isEn ? 'Table' : 'Tablo'}</th>
                <th className="py-2.5 pr-3 text-right font-medium">Bronze</th>
                <th className="py-2.5 pr-3 text-right font-medium">Silver</th>
                <th className="py-2.5 pr-3 text-right font-medium">
                  {isEn ? 'Duplicates' : 'Tekrar'}
                </th>
                <th className="py-2.5 pr-3 text-right font-medium">
                  {isEn ? 'Invalid' : 'Hatalı'}
                </th>
                <th className="py-2.5 pr-3 text-right font-medium">
                  {isEn ? 'Missing' : 'Eksik'}
                </th>
                <th className="w-48 py-2.5 text-right font-medium">
                  {isEn ? 'Validity' : 'Geçerlilik'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.05]">
              {filteredTables.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    {isEn ? 'No tables match the current filter.' : 'Filtreye uygun tablo bulunamadı.'}
                  </td>
                </tr>
              ) : (
                filteredTables.map((t) => {
                  const pct = Math.min(100, Math.max(0, t.completenessPct));
                  const barColor =
                    pct >= 99.5 ? '#10B981' : pct >= 97 ? '#F59E0B' : '#F87171';
                  return (
                    <tr
                      key={t.table}
                      className="transition-colors hover:bg-slate-100/70 dark:hover:bg-white/[0.04]"
                    >
                      <td className="py-3 pr-3 font-mono font-medium text-slate-900 dark:text-slate-100">
                        {t.table}
                      </td>
                      <td className="py-3 pr-3 text-right font-mono tabular-nums text-[#D97757]">
                        {formatNumber(t.bronzeCount)}
                      </td>
                      <td className="py-3 pr-3 text-right font-mono tabular-nums text-slate-700 dark:text-[#94A3B8]">
                        {formatNumber(t.silverCount)}
                      </td>
                      <td
                        className={`py-3 pr-3 text-right font-mono tabular-nums ${
                          t.duplicatesRemoved > 0
                            ? 'font-semibold text-amber-600 dark:text-[#F59E0B]'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      >
                        {t.duplicatesRemoved}
                      </td>
                      <td
                        className={`py-3 pr-3 text-right font-mono tabular-nums ${
                          t.invalidRemoved > 0
                            ? 'font-semibold text-red-600 dark:text-[#F87171]'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      >
                        {t.invalidRemoved}
                      </td>
                      <td
                        className={`py-3 pr-3 text-right font-mono tabular-nums ${
                          t.missingRemoved > 0
                            ? 'font-semibold text-amber-600 dark:text-[#F59E0B]'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      >
                        {t.missingRemoved}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-end gap-2.5">
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.08]">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${pct}%`, backgroundColor: barColor }}
                            />
                          </div>
                          <span
                            className="w-12 text-right font-mono font-semibold tabular-nums"
                            style={{ color: barColor }}
                          >
                            {isEn ? `${t.completenessPct}%` : `%${t.completenessPct}`}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Layer Sample Preview */}
      <div className="ci-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn
              ? `Sample records (${layer.toUpperCase()} layer)`
              : `Örnek kayıtlar (${layer.toUpperCase()} katmanı)`}
          </h2>
          <div className="flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/[0.08] dark:bg-white/[0.04]">
            {(['bronze', 'silver', 'gold'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLayer(l)}
                className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                  layer === l
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-white/[0.12] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                {sampleHeaders.map((h) => (
                  <th key={h} className="py-2 pr-3 font-mono font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.05]">
              {sampleRows.map((row, i) => (
                <tr key={i} className="hover:bg-slate-100/70 dark:hover:bg-white/[0.04]">
                  {sampleHeaders.map((h) => (
                    <td
                      key={h}
                      className="py-2 pr-3 font-mono text-slate-800 dark:text-slate-200 tabular-nums"
                    >
                      {String(row[h] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Issues Detected */}
      <div className="ci-card rounded-2xl p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {isEn
            ? 'Detected & resolved anomalies'
            : 'Tespit edilen ve temizlenen anomaliler'}
        </h2>
        <div className="mt-3 divide-y divide-slate-200/60 text-xs dark:divide-white/[0.06]">
          {quality.issues.map((issue, idx) => (
            <div key={idx} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                  {issue.table}
                </span>
                <span className="mx-1.5 text-slate-400">·</span>
                <span className="font-medium text-amber-600 dark:text-[#F59E0B]">
                  {trIssueType(issue.issueType, lang)}
                </span>
                <span className="mx-1.5 text-slate-400">·</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {issue.recordId}
                </span>
                <span className="ml-2 text-slate-600 dark:text-slate-400">
                  {trIssueDetail(issue.detail, lang)}
                </span>
              </div>
              <span className="font-medium text-emerald-600 dark:text-[#10B981]">
                {trIssueResolution(issue.resolution, lang)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminSection({
  quality,
  mlMetrics,
  currentScale,
  onRegenerate,
  regenerating,
}: {
  quality: DataQualityReport;
  mlMetrics: MlMetrics;
  currentScale: DatasetScale;
  onRegenerate: (scale: DatasetScale) => void;
  regenerating: boolean;
}) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const [scale, setScale] = useState<DatasetScale>(currentScale);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {isEn ? 'Admin Panel' : 'Yönetici Paneli'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {isEn
            ? 'Adjust the synthetic dataset scale from a single control to re-run the Bronze → Silver → Gold pipeline and retrain the ML model.'
            : 'Tek bir ayar üzerinden sentetik veri hacmini değiştirip Bronze → Silver → Gold boru hattını ve makine öğrenmesi modelini yeniden çalıştırabilirsiniz.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            label: isEn ? 'Total raw records (Bronze)' : 'Toplam ham veri sayısı (Bronze)',
            val: formatNumber(quality.totals.bronzeRecords),
            color: 'text-[#D97757]',
          },
          {
            label: isEn
              ? 'Processed & validated records (Silver)'
              : 'İşlenen ve doğrulanan kayıt (Silver)',
            val: formatNumber(quality.totals.silverRecords),
            color: 'text-slate-900 dark:text-[#94A3B8]',
          },
          {
            label: isEn
              ? 'Cleaned / removed invalid records'
              : 'Temizlenen / elenen hatalı kayıt',
            val: formatNumber(quality.totals.removedRecords),
            color: 'text-amber-600 dark:text-[#F59E0B]',
          },
          {
            label: isEn ? 'Pipeline processing time' : 'Veri işleme süresi',
            val: `${quality.durationMs} ms`,
            color: 'text-slate-900 dark:text-white',
          },
          {
            label: isEn ? 'Model MAE / RMSE' : 'Model MAE / RMSE',
            val: `${formatEur(mlMetrics.mae)} / ${formatEur(mlMetrics.rmse)}`,
            color: 'text-emerald-600 dark:text-[#10B981]',
          },
          {
            label: isEn ? 'Model R² score' : 'Model R² skoru',
            val: mlMetrics.r2.toFixed(4),
            color: 'text-emerald-600 dark:text-[#10B981]',
          },
        ].map((item) => (
          <div key={item.label} className="ci-card ci-card-hover rounded-xl p-5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
            <div
              className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${item.color}`}
            >
              {item.val}
            </div>
          </div>
        ))}
      </div>

      <div className="ci-card rounded-2xl p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          {isEn ? 'Dataset scale management' : 'Veri seti ölçeği yönetimi'}
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          {isEn
            ? 'Selecting a scale regenerates all synthetic records in memory, updates the quality audit report, and retrains the cost prediction model.'
            : 'Ölçek seçimi sentetik veri setini yeniden üretir, kalite raporunu günceller ve maliyet tahmin modelini yeniden eğitir.'}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {(
            [
              { id: 'small', label: isEn ? 'Small (300 patients)' : 'Küçük (300 hasta)' },
              { id: 'medium', label: isEn ? 'Medium (1,000 patients)' : 'Orta (1.000 hasta)' },
              { id: 'large', label: isEn ? 'Large (3,000 patients)' : 'Büyük (3.000 hasta)' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setScale(opt.id)}
              className={`min-h-[42px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                scale === opt.id
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-slate-200/80 bg-white/60 text-slate-700 hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}

          <button
            type="button"
            disabled={regenerating}
            onClick={() => onRegenerate(scale)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#EAB308] px-5 py-2 text-sm font-semibold text-[#070D12] hover:bg-[#FACC15] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
            <span>
              {regenerating
                ? isEn
                  ? 'Running pipeline...'
                  : 'Boru hattı çalışıyor...'
                : isEn
                  ? 'Regenerate & run pipeline'
                  : 'Veri setini yeniden üret ve çalıştır'}
            </span>
          </button>
        </div>
      </div>

      <div className="ci-card rounded-xl px-5 py-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        <strong className="text-slate-900 dark:text-slate-200">
          {isEn ? 'Runtime transparency note:' : 'Çalışma ortamı şeffaflık notu:'}
        </strong>{' '}
        {isEn ? (
          <>
            The live web preview runs entirely on an in-memory synthetic data engine in your browser
            with no external API or file calls required. You can also run the local Java/PySpark
            version via{' '}
            <span className="font-mono text-emerald-600 dark:text-emerald-400">
              health_tourism_assistant/app.py
            </span>{' '}
            (Streamlit + PySpark + Parquet + Spark MLlib).
          </>
        ) : (
          <>
            Canlı web önizlemesi, harici bir API veya dosya çağrısı gerektirmeden doğrudan
            tarayıcı belleğindeki (in-memory) sentetik veri motoruyla çalışmaktadır. Yerel ortamda
            Java ve PySpark kurarak{' '}
            <span className="font-mono text-emerald-600 dark:text-emerald-400">
              health_tourism_assistant/app.py
            </span>{' '}
            (Streamlit + PySpark + Parquet + Spark MLlib) sürümünü doğrudan çalıştırabilirsiniz.
          </>
        )}
      </div>
    </div>
  );
}
