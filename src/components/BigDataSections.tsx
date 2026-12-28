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
  const ct = getChartTheme(theme);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Büyük Veri Analiz Paneli
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Gold katmanındaki özet tablolardan beslenen gerçek sentetik veri analizleri (
          {formatNumber(analytics.kpis.totalTrips)} temizlenmiş seyahat kaydı).
        </p>
      </div>

      <div className="ci-card flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        <p>
          <strong>Neden önemli?</strong> Bu grafikler ham Bronze veriler yerine tekrarlı, boş ve
          negatif tutarlı kayıtları temizlenmiş <strong>Silver → Gold</strong> katmanından
          hesaplanır; böylece şehir maliyetleri ve ülke dağılımları bozulmadan yansır.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Ülkelere göre sağlık turisti dağılımı
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={analytics.byCountry} margin={{ top: 8, right: 12, left: 0, bottom: 26 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis
                  dataKey="country"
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
                <Bar dataKey="count" name="Seyahat" fill="#10B981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {analytics.insights.country}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            En çok tercih edilen tedavi türleri
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={analytics.byTreatment}
                layout="vertical"
                margin={{ top: 4, right: 18, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis type="number" tick={{ fontSize: 11, fill: ct.tick }} />
                <YAxis
                  dataKey="treatment_type"
                  type="category"
                  width={126}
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
                <Bar dataKey="count" name="İşlem sayısı" fill="#0EA5E9" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {analytics.insights.treatment}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Şehirlere göre ortalama maliyet (€)
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={analytics.byCity} margin={{ top: 8, right: 12, left: 4, bottom: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="city" tick={{ fontSize: 11.5, fill: ct.tick }} />
                <YAxis tick={{ fontSize: 11, fill: ct.tick }} />
                <Tooltip
                  formatter={(v) => [formatEur(Number(v)), 'Ort. maliyet']}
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
            {analytics.insights.city}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Mevsimlere göre hasta yoğunluğu
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <AreaChart data={analytics.bySeason} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="season" tick={{ fontSize: 11.5, fill: ct.tick }} />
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
                  name="Seyahat"
                  stroke="#EAB308"
                  fill="rgba(234,179,8,0.16)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.07] dark:text-slate-400">
            {analytics.insights.season}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Harcama kategorilerinin dağılımı
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={analytics.byExpenseCategory}
                  dataKey="totalEur"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={2}
                >
                  {analytics.byExpenseCategory.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [formatEur(Number(v)), 'Toplam']}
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
            {analytics.insights.expense}
          </p>
        </article>

        <article className="ci-card ci-card-hover flex flex-col rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Uçuş gecikmelerinin analizi
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={analytics.flightDelays} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="bucket" tick={{ fontSize: 10.5, fill: ct.tick }} />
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
                <Bar dataKey="count" name="Uçuş sayısı" radius={[6, 6, 0, 0]}>
                  {analytics.flightDelays.map((d, i) => (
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
            {analytics.insights.delay}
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

  const runPredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ml/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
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
          Makine Öğrenmesi · Maliyet Tahmin Modeli
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {metrics.model} · Eğitim: {formatNumber(metrics.trainCount)} kayıt · Test:{' '}
          {formatNumber(metrics.testCount)} kayıt.
        </p>
      </div>

      <div className="ci-card flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        <p>
          <strong>Neden önemli?</strong> Silver katmanında elenen negatif maliyet ve eksik ülke
          kayıtları model eğitimine girseydi <strong>MAE (€{Math.round(metrics.mae)})</strong> ve{' '}
          <strong>RMSE (€{Math.round(metrics.rmse)})</strong> hata metrikleri yapay şekilde
          yükselir, bütçe tahminleri sapardı.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Model MAE</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatEur(metrics.mae)}
          </div>
          <div className="mt-1 text-xs font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
            Baz çizgisine göre %{metrics.maeImprovementPct} daha düşük hata
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Model RMSE</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatEur(metrics.rmse)}
          </div>
          <div className="mt-1 text-xs font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
            %{metrics.rmseImprovementPct} iyileşme
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">R² Açıklayıcılık</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {metrics.r2.toFixed(4)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Test veri seti skoru</div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Temel Yöntem (Ortalama) MAE
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
            {formatEur(metrics.baselineMae)}
          </div>
          <div className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
            Sabit tahmin: {formatEur(metrics.baselineMeanEur)}
          </div>
        </div>
      </div>

      <form onSubmit={runPredict} className="ci-card rounded-2xl p-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Canlı maliyet tahmini hesapla
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">Tedavi</span>
            <select
              value={form.treatment_type}
              onChange={(e) => setForm({ ...form, treatment_type: e.target.value })}
              className="ci-input w-full rounded-lg px-2.5 py-2 text-xs"
            >
              {meta.treatments.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">Şehir</span>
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
            <span className="font-medium text-slate-500 dark:text-slate-400">Otel</span>
            <select
              value={form.hotel_stars}
              onChange={(e) => setForm({ ...form, hotel_stars: Number(e.target.value) })}
              className="ci-input w-full rounded-lg px-2.5 py-2 text-xs"
            >
              <option value={3}>3 Yıldız</option>
              <option value={4}>4 Yıldız</option>
              <option value={5}>5 Yıldız</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">Gün</span>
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
            <span className="font-medium text-slate-500 dark:text-slate-400">Refakatçi</span>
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
            <span className="font-medium text-slate-500 dark:text-slate-400">Bütçe (€)</span>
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
                ML Tahmini:{' '}
                <strong className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatEur(pred.predictedEur)}
                </strong>{' '}
                · Temel ortalama:{' '}
                <span className="font-mono tabular-nums">{formatEur(pred.baselineMeanEur)}</span>
              </span>
            ) : (
              'Tahmin almak için parametreleri seçip butona basın.'
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[40px] rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
          >
            {loading ? 'Hesaplanıyor...' : 'Maliyet tahmin et'}
          </button>
        </div>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="ci-card rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Model ile temel yöntem hata karşılaştırması (€)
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
                <Bar dataKey="model" name="Ridge Model" fill="#10B981" radius={[5, 5, 0, 0]} />
                <Bar dataKey="baseline" name="Temel Ortalama" fill="#D97757" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ci-card rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Test verisi: Gerçek vs Tahmin (€)
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <ScatterChart margin={{ top: 10, right: 16, left: 4, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis
                  type="number"
                  dataKey="actual"
                  name="Gerçek"
                  tick={{ fontSize: 11, fill: ct.tick }}
                />
                <YAxis
                  type="number"
                  dataKey="predicted"
                  name="Tahmin"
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
            Canlı Durum Paneli
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            JSON mikro-paket olay kayıtları ({streaming.totalBatches} dosya · son paket:{' '}
            <span className="font-mono text-slate-800 dark:text-slate-200">
              {streaming.latestBatchFile}
            </span>
            ) üzerinden uçuş gecikmeleri ve randevu risk uyarıları.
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
            <span>{autoStream ? 'Duraklat' : 'Akışı başlat'}</span>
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
            <span>{ingesting ? 'İşleniyor...' : 'Yeni olay paketi işle'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">İşlenen olay kaydı</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
            {formatNumber(streaming.totalEvents)}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl border-red-400/25 bg-red-500/[0.06] p-5">
          <div className="text-xs text-red-700 dark:text-red-300">
            Kritik randevu riski (120+ dk)
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-red-600 dark:text-red-400 tabular-nums">
            {formatNumber(streaming.criticalCount)}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Orta gecikme uyarısı (45-119 dk)
          </div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
            {formatNumber(streaming.warningCount)}
          </div>
        </div>
        <div className="ci-card ci-card-hover rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Ortalama gecikme</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {streaming.avgDelayMinutes} dk
          </div>
        </div>
      </div>

      <div className="ci-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Olay akışı ve randevu uyarıları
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
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                <th className="py-2.5 pr-3 font-medium">Zaman</th>
                <th className="py-2.5 pr-3 font-medium">Uçuş / Şehir</th>
                <th className="py-2.5 pr-3 text-right font-medium">Gecikme</th>
                <th className="py-2.5 pr-3 font-medium">Durum</th>
                <th className="py-2.5 pr-3 font-medium">Randevu</th>
                <th className="py-2.5 font-medium">Açıklama</th>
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
                    {ev.delay_minutes} dk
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
                      {ev.severity}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {ev.appointment_date ? `${ev.appointment_date} ${ev.appointment_time}` : '—'}
                  </td>
                  <td className="py-2.5 text-slate-600 dark:text-slate-400">{ev.note}</td>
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
      label: 'BRONZE · Ham Katman',
      color: '#D97757',
      count: quality.totals.bronzeRecords,
      desc: 'Ham CSV ve JSON mikro-paket kayıtları.',
      tooltip: 'Kaynak sistemden gelen ham, doğrulanmamış veriler (bilinçli kirli kayıtlar dahil) değiştirilmeden saklanır.',
      spark: sparkBronze,
    },
    {
      id: 'silver' as const,
      label: 'SILVER · Temiz Katman',
      color: '#94A3B8',
      count: quality.totals.silverRecords,
      desc: `${quality.totals.removedRecords} hatalı/eksik/tekrarlı kayıt ayıklandı.`,
      tooltip: 'dropDuplicates, şema kontrolü ve mantıksal aralık filtrelerinden geçirilmiş güvenilir tablolar.',
      spark: sparkSilver,
    },
    {
      id: 'gold' as const,
      label: 'GOLD · Özet Katman',
      color: '#EAB308',
      count: quality.totals.goldSummaryTables,
      desc: 'Analiz paneli ve ML için hazır özetler.',
      tooltip: 'Spark SQL / analitik motor ile üretilmiş, doğrudan arayüzde ve ML modellerinde kullanılan küçük özet tablolar.',
      spark: sparkGold,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Veri Kalitesi · Medallion Mimarisi
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium text-[#D97757]">Bronze</span> (ham CSV/JSON) →{' '}
            <span className="font-medium text-[#94A3B8]">Silver</span> (temizlenmiş ve
            tekilleştirilmiş) → <span className="font-medium text-[#EAB308]">Gold</span> (hazır
            özetler).
          </p>
        </div>
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200/90 bg-white/80 px-4 py-2 text-xs font-medium text-slate-700 hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Kalite raporunu indir (JSON)</span>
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
          <strong>Neden önemli?</strong> Bronze katmanında yakalanan{' '}
          <strong className="font-mono text-amber-600 dark:text-amber-400">
            {quality.totals.removedRecords}
          </strong>{' '}
          hatalı, eksik veya tekrarlı kayıt Silver katmanında ayıklanmadan Büyük Veri analizlerine
          veya Ridge Regresyon modeline aktarılsaydı; ortalama maliyetler, ülke payları ve ML
          hata oranları (MAE/RMSE) hatalı çıkardı.
        </p>
      </div>

      {/* Table Quality Audit with Search/Filter & Progress Bar */}
      <div className="ci-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Tablo bazlı kalite denetimi
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tablo ara..."
                aria-label="Tablo adına göre ara"
                className="ci-input w-44 rounded-lg py-1.5 pl-8 pr-3 text-xs"
              />
            </label>

            <div className="flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-100/70 p-1 dark:border-white/[0.08] dark:bg-white/[0.04]">
              {(
                [
                  { id: 'all', label: 'Tümü' },
                  { id: 'issues', label: 'Sorunlu' },
                  { id: 'clean', label: '%100 Geçerli' },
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
                <th className="py-2.5 pr-3 font-medium">Tablo</th>
                <th className="py-2.5 pr-3 text-right font-medium">Bronze</th>
                <th className="py-2.5 pr-3 text-right font-medium">Silver</th>
                <th className="py-2.5 pr-3 text-right font-medium">Tekrar</th>
                <th className="py-2.5 pr-3 text-right font-medium">Hatalı</th>
                <th className="py-2.5 pr-3 text-right font-medium">Eksik</th>
                <th className="w-48 py-2.5 text-right font-medium">Geçerlilik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.05]">
              {filteredTables.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    Filtreye uygun tablo bulunamadı.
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
                            %{t.completenessPct}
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
            Örnek kayıtlar ({layer.toUpperCase()} katmanı)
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
          Tespit edilen ve temizlenen anomaliler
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
                  {issue.issueType}
                </span>
                <span className="mx-1.5 text-slate-400">·</span>
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {issue.recordId}
                </span>
                <span className="ml-2 text-slate-600 dark:text-slate-400">{issue.detail}</span>
              </div>
              <span className="font-medium text-emerald-600 dark:text-[#10B981]">
                {issue.resolution}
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
  const [scale, setScale] = useState<DatasetScale>(currentScale);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Yönetici Paneli
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Tek bir ayar üzerinden sentetik veri hacmini değiştirip Bronze → Silver → Gold boru
          hattını ve makine öğrenmesi modelini yeniden çalıştırabilirsiniz.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            label: 'Toplam ham veri sayısı (Bronze)',
            val: formatNumber(quality.totals.bronzeRecords),
            color: 'text-[#D97757]',
          },
          {
            label: 'İşlenen ve doğrulanan kayıt (Silver)',
            val: formatNumber(quality.totals.silverRecords),
            color: 'text-slate-900 dark:text-[#94A3B8]',
          },
          {
            label: 'Temizlenen / elenen hatalı kayıt',
            val: formatNumber(quality.totals.removedRecords),
            color: 'text-amber-600 dark:text-[#F59E0B]',
          },
          {
            label: 'Veri işleme süresi',
            val: `${quality.durationMs} ms`,
            color: 'text-slate-900 dark:text-white',
          },
          {
            label: 'Model MAE / RMSE',
            val: `${formatEur(mlMetrics.mae)} / ${formatEur(mlMetrics.rmse)}`,
            color: 'text-emerald-600 dark:text-[#10B981]',
          },
          {
            label: 'Model R² skoru',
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
          Veri seti ölçeği yönetimi
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Ölçek seçimi `health_tourism_assistant/data/` altındaki tüm CSV ve JSON dosyalarını
          yeniden üretir, kalite raporunu günceller ve modeli yeniden eğitir.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {(
            [
              { id: 'small', label: 'Küçük (300 hasta)' },
              { id: 'medium', label: 'Orta (1.000 hasta)' },
              { id: 'large', label: 'Büyük (3.000 hasta)' },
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
              {regenerating ? 'Boru hattı çalışıyor...' : 'Veri setini yeniden üret ve çalıştır'}
            </span>
          </button>
        </div>
      </div>

      <div className="ci-card rounded-xl px-5 py-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        <strong className="text-slate-900 dark:text-slate-200">
          Çalışma ortamı şeffaflık notu:
        </strong>{' '}
        Canlı web önizlemesi, disk üzerindeki gerçek sentetik CSV/JSON dosyalarını
        (`health_tourism_assistant/data/`) işleyen Express + React + TypeScript motoruyla
        çalışmaktadır. Yerel ortamda Java ve PySpark kurarak{' '}
        <span className="font-mono text-emerald-600 dark:text-emerald-400">
          health_tourism_assistant/app.py
        </span>{' '}
        (Streamlit + PySpark + Parquet + Spark MLlib) sürümünü doğrudan çalıştırabilirsiniz.
      </div>
    </div>
  );
}
