import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Printer,
  Star,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  BootstrapResponse,
  PageId,
  PlanResponse,
  PriorityOption,
  TravelPlanInput,
} from '../types.ts';
import { formatDateTr, formatEur } from '../utils/format.ts';
import { useState } from 'react';
import {
  trAccreditation,
  trCategory,
  trCountry,
  trItineraryDay,
  trLanguage,
  trLanguageList,
  trPriority,
  trReason,
  trScenarioLabel,
  trTransfer,
  trTreatment,
  useLang,
} from '../i18n.tsx';
import {
  CoverImage,
  getClinicGallery,
  getHotelGallery,
  MediaPreviewModal,
  type PreviewTarget,
} from './MediaCardCover.tsx';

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

interface PlanningFormProps {
  meta: BootstrapResponse['meta'];
  input: TravelPlanInput;
  onChange: (next: TravelPlanInput) => void;
  onSubmit: () => void;
  loading: boolean;
}

export function PlanningSection({ meta, input, onChange, onSubmit, loading }: PlanningFormProps) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const handleField = <K extends keyof TravelPlanInput>(key: K, value: TravelPlanInput[K]) => {
    onChange({ ...input, [key]: value });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {isEn ? 'Trip Planner' : 'Seyahat Planlama'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {isEn
            ? 'Enter your preferences and the system selects the best synthetic clinics and hotels, estimates total cost, and generates your daily itinerary.'
            : 'Bilgilerinizi girdiğinizde sistem sentetik klinik ve otel havuzundan en uygun seçenekleri, tahmini bütçeyi ve günlük seyahat akışını hesaplar.'}
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="ci-card rounded-2xl p-6 sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'Origin country' : 'Geldiği ülke'}
            </span>
            <select
              value={input.country}
              onChange={(e) => {
                const c = meta.countries.find((x) => x.name === e.target.value);
                onChange({
                  ...input,
                  country: e.target.value,
                  language: c?.defaultLanguage || input.language,
                });
              }}
              className="ci-input w-full rounded-lg px-3 py-2.5 text-sm"
            >
              {meta.countries.map((c) => (
                <option key={c.name} value={c.name}>
                  {trCountry(c.name, lang)}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'Treatment type' : 'Tedavi türü'}
            </span>
            <select
              value={input.treatment}
              onChange={(e) => handleField('treatment', e.target.value)}
              className="ci-input w-full rounded-lg px-3 py-2.5 text-sm"
            >
              {meta.treatments.map((t) => (
                <option key={t.name} value={t.name}>
                  {trTreatment(t.name, lang)}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'Destination city' : 'Gitmek istediği şehir'}
            </span>
            <select
              value={input.city}
              onChange={(e) => handleField('city', e.target.value)}
              className="ci-input w-full rounded-lg px-3 py-2.5 text-sm"
            >
              {meta.cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'Start date' : 'Seyahat başlangıç tarihi'}
            </span>
            <input
              type="date"
              value={input.startDate}
              onChange={(e) => handleField('startDate', e.target.value)}
              className="ci-input w-full rounded-lg px-3 py-2.5 font-mono text-sm tabular-nums"
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'End date' : 'Seyahat bitiş tarihi'}
            </span>
            <input
              type="date"
              value={input.endDate}
              min={input.startDate}
              onChange={(e) => handleField('endDate', e.target.value)}
              className="ci-input w-full rounded-lg px-3 py-2.5 font-mono text-sm tabular-nums"
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'Total budget (€)' : 'Toplam bütçe (€)'}
            </span>
            <input
              type="number"
              min={1500}
              max={30000}
              step={250}
              value={input.budgetEur}
              onChange={(e) => handleField('budgetEur', Number(e.target.value))}
              className="ci-input w-full rounded-lg px-3 py-2.5 font-mono text-sm tabular-nums"
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'Preferred language' : 'Konuştuğu dil'}
            </span>
            <select
              value={input.language}
              onChange={(e) => handleField('language', e.target.value)}
              className="ci-input w-full rounded-lg px-3 py-2.5 text-sm"
            >
              {meta.languages.map((l) => (
                <option key={l} value={l}>
                  {trLanguage(l, lang)}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'Priority' : 'Öncelik'}
            </span>
            <select
              value={input.priority}
              onChange={(e) => handleField('priority', e.target.value as PriorityOption)}
              className="ci-input w-full rounded-lg px-3 py-2.5 text-sm"
            >
              {meta.priorities.map((p) => (
                <option key={p} value={p}>
                  {trPriority(p, lang)}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isEn ? 'Companions' : 'Refakatçi durumu'}
            </span>
            <select
              value={input.companions}
              onChange={(e) => handleField('companions', Number(e.target.value))}
              className="ci-input w-full rounded-lg px-3 py-2.5 text-sm"
            >
              <option value={0}>
                {isEn ? 'Traveling solo (0 companions)' : 'Yalnız seyahat (0 refakatçi)'}
              </option>
              <option value={1}>{isEn ? 'With 1 companion' : '1 refakatçi ile'}</option>
              <option value={2}>{isEn ? 'With 2 companions' : '2 refakatçi ile'}</option>
            </select>
          </label>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5 dark:border-white/[0.08]">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isEn
              ? 'All clinic, hotel, and cost figures are computed from the academic synthetic dataset.'
              : 'Tüm klinik, otel ve maliyet verileri akademik sentetik veri havuzundan hesaplanır.'}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <span>
              {loading
                ? isEn
                  ? 'Calculating...'
                  : 'Hesaplanıyor...'
                : isEn
                  ? 'Create plan'
                  : 'Plan oluştur'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

interface RecommendationsProps {
  plan: PlanResponse;
  priorities: PriorityOption[];
  onQuickUpdate: (patch: Partial<TravelPlanInput>, clinicId?: string, hotelId?: string) => void;
  onNavigate: (page: PageId) => void;
  onNotify: (message: string, actionLabel?: string, targetPage?: PageId) => void;
}

export function RecommendationsSection({
  plan,
  priorities,
  onQuickUpdate,
  onNavigate,
  onNotify,
}: RecommendationsProps) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const [previewTarget, setPreviewTarget] = useState<PreviewTarget | null>(null);

  const scrollToHotels = () => {
    const el = document.getElementById('hotels-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isEn ? 'Clinics & Hotels' : 'Klinik ve Otel Önerileri'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {plan.input.city} · {trTreatment(plan.input.treatment, lang)} · {plan.durationDays}{' '}
            {isEn ? 'nights' : 'gece'} · {trLanguage(plan.input.language, lang)}{' '}
            {isEn ? 'support' : 'desteği'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white/80 p-1 backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.04]">
          {priorities.map((p) => {
            const active = plan.input.priority === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => onQuickUpdate({ priority: p })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {trPriority(p, lang)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="ci-card flex flex-wrap items-center justify-between gap-4 rounded-xl px-5 py-4">
        <div className="space-y-0.5">
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {isEn ? 'Budget sensitivity: ' : 'Bütçe duyarlılığı: '}
            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatEur(plan.input.budgetEur)}
            </span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {isEn
              ? `Price ${Math.round(plan.weights.price * 100)}% · Proximity ${Math.round(plan.weights.proximity * 100)}% · Satisfaction ${Math.round(plan.weights.satisfaction * 100)}% · Language ${Math.round(plan.weights.language * 100)}%`
              : `Fiyat %${Math.round(plan.weights.price * 100)} · Yakınlık %${Math.round(plan.weights.proximity * 100)} · Memnuniyet %${Math.round(plan.weights.satisfaction * 100)} · Dil %${Math.round(plan.weights.language * 100)}`}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={2000}
            max={16000}
            step={500}
            value={plan.input.budgetEur}
            aria-label={isEn ? 'Total budget slider' : 'Toplam bütçe kaydırıcısı'}
            onChange={(e) => onQuickUpdate({ budgetEur: Number(e.target.value) })}
            className="w-44 accent-emerald-500 sm:w-64"
          />
          <button
            type="button"
            onClick={() => onNavigate('costs')}
            className="rounded-lg border border-slate-200/90 bg-white/70 px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 whitespace-nowrap shrink-0"
          >
            {isEn ? 'Cost breakdown' : 'Maliyet kırılımı'}
          </button>
        </div>
      </div>

      {/* Top 3 Clinics */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          {isEn ? 'Top 3 clinics' : 'En uygun 3 klinik'}
        </h2>
        <div className="grid gap-5 lg:grid-cols-3">
          {plan.clinics.map((clinic, idx) => {
            const selected = clinic.clinic_id === plan.selectedClinicId;
            const gallery = getClinicGallery(clinic);
            return (
              <div
                key={clinic.clinic_id}
                className={`ci-card ci-card-hover flex flex-col overflow-hidden rounded-xl ${
                  selected ? 'ring-1 ring-emerald-500/60 dark:border-emerald-500/45' : ''
                }`}
              >
                <CoverImage
                  src={gallery[0]}
                  alt={`${clinic.name} — ${trTreatment(clinic.specialty, lang)}`}
                  badgeText={trAccreditation(clinic.accreditation, lang)}
                  scoreText={isEn ? `Score: ${clinic.score.toFixed(1)}` : `Puan: ${clinic.score.toFixed(1)}`}
                  categoryLabel={
                    isEn
                      ? `#${idx + 1} pick · ${trTreatment(clinic.specialty, lang)}`
                      : `${idx + 1}. öneri · ${clinic.specialty}`
                  }
                  onOpenPreview={() => setPreviewTarget({ kind: 'clinic', clinic, images: gallery })}
                />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {clinic.name}
                      </h3>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {trTreatment(clinic.specialty, lang)} · {clinic.city}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 border-y border-slate-200/70 py-3 text-xs dark:border-white/[0.07]">
                      <div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {isEn ? 'Estimated fee' : 'Tahmini ücret'}
                        </div>
                        <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatEur(clinic.base_price_eur)}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {isEn ? 'Satisfaction' : 'Memnuniyet'}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                          <Star className="h-3.5 w-3.5 text-amber-400" />
                          {clinic.satisfaction_score.toFixed(2)} / 5
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {isEn ? 'Languages: ' : 'Diller: '}
                      </span>
                      {trLanguageList(clinic.languages, lang)}
                    </div>
                    <div className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      <div className="font-medium text-emerald-600 dark:text-emerald-400">
                        {isEn ? 'Why recommended?' : 'Neden seçildi?'}
                      </div>
                      {clinic.reasons.map((r) => (
                        <div key={r} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{trReason(r, lang)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selected) {
                        onQuickUpdate({}, clinic.clinic_id, plan.selectedHotelId);
                        onNotify(
                          isEn ? `${clinic.name} selected` : `${clinic.name} seçildi`,
                          isEn ? 'Cost breakdown' : 'Maliyet kırılımı',
                          'costs'
                        );
                      } else {
                        onNotify(
                          isEn
                            ? `${clinic.name} selected · Hotels below`
                            : `${clinic.name} seçili · Uygun oteller aşağıda`,
                          isEn ? 'Cost breakdown' : 'Maliyet kırılımı',
                          'costs'
                        );
                      }
                      window.setTimeout(scrollToHotels, 80);
                    }}
                    className={`relative z-10 mt-5 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 ${
                      selected
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:border-emerald-400/35 dark:text-emerald-300 dark:hover:bg-emerald-500/25'
                        : 'border border-slate-200/80 bg-white/70 text-slate-700 hover:border-emerald-500/50 hover:text-emerald-700 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-emerald-400/50 dark:hover:bg-emerald-500/10'
                    }`}
                  >
                    <span>
                      {selected
                        ? isEn
                          ? '✓ Selected • View hotels'
                          : '✓ Seçildi • Otelleri gör'
                        : isEn
                          ? 'Select this clinic'
                          : 'Bu kliniği seç'}
                    </span>
                    {selected && <ArrowRight className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Top 3 Hotels */}
      <section id="hotels-section" className="scroll-mt-24 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Top 3 hotels' : 'En uygun 3 otel'}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('costs')}
            className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
          >
            {isEn ? 'Go to cost breakdown →' : 'Maliyet kırılımına geç →'}
          </button>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {plan.hotels.map((hotel, idx) => {
            const selected = hotel.hotel_id === plan.selectedHotelId;
            const gallery = getHotelGallery(hotel, idx);
            return (
              <div
                key={hotel.hotel_id}
                className={`ci-card ci-card-hover flex flex-col overflow-hidden rounded-xl ${
                  selected ? 'ring-1 ring-emerald-500/60 dark:border-emerald-500/45' : ''
                }`}
              >
                <CoverImage
                  src={gallery[0]}
                  alt={`${hotel.name} — ${hotel.stars}${isEn ? '-star hotel' : ' yıldızlı konaklama'}`}
                  badgeText={
                    isEn ? `${hotel.stars} Stars · ${hotel.city}` : `${hotel.stars} Yıldız · ${hotel.city}`
                  }
                  scoreText={isEn ? `Score: ${hotel.score.toFixed(1)}` : `Puan: ${hotel.score.toFixed(1)}`}
                  categoryLabel={
                    isEn
                      ? `#${idx + 1} pick · ${hotel.distance_km.toFixed(1)} km to clinic`
                      : `${idx + 1}. öneri · Kliniğe ${hotel.distance_km.toFixed(1)} km`
                  }
                  onOpenPreview={() => setPreviewTarget({ kind: 'hotel', hotel, images: gallery })}
                />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        {hotel.name}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="font-mono tabular-nums">
                          {isEn
                            ? `${hotel.distance_km.toFixed(1)} km to clinic`
                            : `Kliniğe ${hotel.distance_km.toFixed(1)} km`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {isEn ? 'Transfer: ' : 'Transfer: '}
                          {trTransfer(hotel.medical_transfer, lang)}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 border-y border-slate-200/70 py-3 text-xs dark:border-white/[0.07]">
                      <div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {isEn ? 'Nightly / Total' : 'Gecelik / Toplam'}
                        </div>
                        <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatEur(hotel.nightly_price_eur)} / {formatEur(hotel.stay_cost_eur)}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {isEn ? 'Satisfaction' : 'Memnuniyet'}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                          <Star className="h-3.5 w-3.5 text-amber-400" />
                          {hotel.satisfaction_score.toFixed(2)} / 5
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {isEn ? 'Languages: ' : 'Diller: '}
                      </span>
                      {trLanguageList(hotel.languages, lang)}
                    </div>
                    <div className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      <div className="font-medium text-emerald-600 dark:text-emerald-400">
                        {isEn ? 'Why recommended?' : 'Neden seçildi?'}
                      </div>
                      {hotel.reasons.map((r) => (
                        <div key={r} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{trReason(r, lang)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selected) {
                        onQuickUpdate({}, plan.selectedClinicId, hotel.hotel_id);
                        onNotify(
                          isEn ? `${hotel.name} selected` : `${hotel.name} seçildi`,
                          isEn ? 'View costs' : 'Maliyeti gör',
                          'costs'
                        );
                      } else {
                        onNotify(
                          isEn
                            ? `${hotel.name} selected — opening costs`
                            : `${hotel.name} seçili — maliyet kırılımı açılıyor`
                        );
                        onNavigate('costs');
                      }
                    }}
                    className={`relative z-10 mt-5 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 ${
                      selected
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:border-emerald-400/35 dark:text-emerald-300 dark:hover:bg-emerald-500/25'
                        : 'border border-slate-200/80 bg-white/70 text-slate-700 hover:border-emerald-500/50 hover:text-emerald-700 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-emerald-400/50 dark:hover:bg-emerald-500/10'
                    }`}
                  >
                    <span>
                      {selected
                        ? isEn
                          ? '✓ Selected • View costs'
                          : '✓ Seçildi • Maliyeti gör'
                        : isEn
                          ? 'Select this hotel'
                          : 'Bu oteli seç'}
                    </span>
                    {selected && <ArrowRight className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <MediaPreviewModal
        target={previewTarget}
        isSelected={
          previewTarget
            ? previewTarget.kind === 'clinic'
              ? previewTarget.clinic.clinic_id === plan.selectedClinicId
              : previewTarget.hotel.hotel_id === plan.selectedHotelId
            : false
        }
        onClose={() => setPreviewTarget(null)}
        onPrimaryAction={() => {
          if (!previewTarget) return;
          if (previewTarget.kind === 'clinic') {
            const c = previewTarget.clinic;
            if (c.clinic_id !== plan.selectedClinicId) {
              onQuickUpdate({}, c.clinic_id, plan.selectedHotelId);
              onNotify(
                isEn ? `${c.name} selected` : `${c.name} seçildi`,
                isEn ? 'Cost breakdown' : 'Maliyet kırılımı',
                'costs'
              );
            }
            window.setTimeout(scrollToHotels, 120);
          } else {
            const h = previewTarget.hotel;
            if (h.hotel_id !== plan.selectedHotelId) {
              onQuickUpdate({}, plan.selectedClinicId, h.hotel_id);
              onNotify(
                isEn ? `${h.name} selected` : `${h.name} seçildi`,
                isEn ? 'View costs' : 'Maliyeti gör',
                'costs'
              );
            } else {
              onNavigate('costs');
            }
          }
        }}
      />
    </div>
  );
}

const COST_COLORS = ['#10B981', '#0EA5E9', '#94A3B8', '#D97757', '#EAB308'];

export function CostsSection({
  plan,
  onNavigate,
  onApplyPriority,
  theme,
}: {
  plan: PlanResponse;
  onNavigate: (page: PageId) => void;
  onApplyPriority: (priority: PriorityOption) => void;
  theme: 'dark' | 'light';
}) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const ct = getChartTheme(theme);
  const { cost } = plan;
  const activeClinic =
    plan.clinics.find((c) => c.clinic_id === plan.selectedClinicId) || plan.clinics[0];
  const activeHotel =
    plan.hotels.find((h) => h.hotel_id === plan.selectedHotelId) || plan.hotels[0];
  const rows = [
    { name: isEn ? 'Treatment fee' : 'Tedavi maliyeti', amount: cost.treatmentEur },
    { name: isEn ? 'Hotel stay' : 'Otel konaklama', amount: cost.hotelEur },
    { name: isEn ? 'Flights' : 'Uçak bileti', amount: cost.flightEur },
    { name: isEn ? 'Transfer service' : 'Transfer hizmeti', amount: cost.transferEur },
    { name: isEn ? 'Dining & other' : 'Yemek ve diğer', amount: cost.foodAndOtherEur },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isEn ? 'Cost Breakdown' : 'Maliyet Hesaplama'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {activeClinic?.name} · {activeHotel?.name} · {cost.durationDays}{' '}
            {isEn ? 'nights' : 'gece'} · {cost.companions}{' '}
            {isEn ? 'companions' : 'refakatçi'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('itinerary')}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0"
        >
          <span>{isEn ? 'Daily itinerary' : 'Günlük seyahat planı'}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {cost.isOverBudget && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.09] px-4 py-3.5 text-sm text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <strong>{isEn ? 'Budget alert:' : 'Bütçe uyarısı:'}</strong>{' '}
            {isEn ? 'Estimated total exceeds your budget by ' : 'Tahmini toplam maliyet bütçenizi '}
            <span className="font-mono font-semibold tabular-nums">
              {formatEur(Math.abs(cost.budgetDiffEur))}
            </span>
            {isEn
              ? '. Switch to “Best price” priority on Recommendations to lower the cost.'
              : ' aşıyor. Öneriler ekranından “Ekonomik fiyat” önceliğine geçerek maliyeti düşürebilirsiniz.'}
          </div>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r, i) => (
          <div key={r.name} className="ci-card ci-card-hover rounded-xl p-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{r.name}</span>
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: COST_COLORS[i % COST_COLORS.length] }}
                aria-hidden="true"
              />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {formatEur(r.amount)}
            </div>
            <div className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
              {isEn ? 'Share: ' : 'Pay: %'}
              {((r.amount / Math.max(1, cost.totalEur)) * 100).toFixed(1)}
              {isEn ? '%' : ''}
            </div>
          </div>
        ))}
        <div
          className={`ci-card ci-card-hover rounded-xl p-5 ${
            cost.isOverBudget
              ? 'border-amber-500/35 bg-amber-500/[0.08]'
              : 'border-emerald-500/35 bg-emerald-500/[0.09]'
          }`}
        >
          <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
            {isEn ? 'Total estimated cost' : 'Toplam tahmini maliyet'}
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {formatEur(cost.totalEur)}
          </div>
          <div className="mt-1 text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
            {isEn ? 'ML estimate: ' : 'ML tahmini: '}
            {formatEur(cost.mlPredictedEur)} · {isEn ? 'Budget: ' : 'Bütçe: '}
            {formatEur(cost.budgetEur)}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="ci-card rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Cost by category (€)' : 'Kategori bazlı maliyet (€)'}
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={rows} margin={{ top: 10, right: 16, left: 4, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: ct.tick }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={48}
                />
                <YAxis tick={{ fontSize: 11, fill: ct.tick }} />
                <Tooltip
                  formatter={(v) => [formatEur(Number(v)), isEn ? 'Amount' : 'Tutar']}
                  contentStyle={{
                    backgroundColor: ct.tooltipBg,
                    borderColor: ct.tooltipBorder,
                    color: ct.tooltipText,
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {rows.map((row, idx) => (
                    <Cell key={row.name} fill={COST_COLORS[idx % COST_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ci-card rounded-2xl p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isEn ? 'Expense share' : 'Harcama dağılımı'}
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={rows}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={96}
                  paddingAngle={2}
                >
                  {rows.map((row, idx) => (
                    <Cell key={row.name} fill={COST_COLORS[idx % COST_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [formatEur(Number(v)), isEn ? 'Estimated' : 'Tahmini']}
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
        </div>
      </section>

      {/* Side-by-side Scenario Comparison */}
      <section className="ci-card rounded-2xl p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {isEn
                ? 'Scenario comparison (Active · Economy · Comfort)'
                : 'Senaryo karşılaştırma (Aktif · Ekonomik · Konfor)'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {isEn
                ? 'Alternative pairings from the synthetic pool for the same city, treatment, and dates.'
                : 'Aynı şehir, tedavi türü ve tarih aralığı için sentetik havuzdaki alternatif eşleşmeler.'}
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                <th className="py-2.5 pr-3 font-medium">{isEn ? 'Scenario' : 'Senaryo'}</th>
                <th className="py-2.5 pr-3 font-medium">{isEn ? 'Clinic / Hotel' : 'Klinik / Otel'}</th>
                <th className="py-2.5 pr-3 text-right font-medium">{isEn ? 'Distance' : 'Mesafe'}</th>
                <th className="py-2.5 pr-3 text-right font-medium">{isEn ? 'Avg. Rating' : 'Ort. Puan'}</th>
                <th className="py-2.5 pr-3 text-right font-medium">{isEn ? 'Total (€)' : 'Toplam (€)'}</th>
                <th className="py-2.5 pr-3 text-right font-medium">{isEn ? 'ML Estimate' : 'ML Tahmini'}</th>
                <th className="py-2.5 pr-3 text-right font-medium">{isEn ? 'Budget Diff' : 'Bütçe Farkı'}</th>
                <th className="py-2.5 text-right font-medium">{isEn ? 'Action' : 'İşlem'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.05]">
              {(plan.scenarios || []).map((sc) => {
                const isActive = sc.id === 'active';
                return (
                  <tr
                    key={sc.id}
                    className={`transition-colors ${
                      isActive
                        ? 'bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08]'
                        : 'hover:bg-slate-100/70 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-white">
                      {trScenarioLabel(sc.label, lang)}
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                        {trPriority(sc.priority, lang)}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-slate-700 dark:text-slate-300">
                      <div className="font-medium">{sc.clinicName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {sc.hotelName} ({sc.hotelStars}★)
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {sc.distanceKm.toFixed(1)} km
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-amber-600 dark:text-amber-400">
                      {sc.avgSatisfaction.toFixed(2)}/5
                    </td>
                    <td className="py-3 pr-3 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatEur(sc.totalEur)}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {formatEur(sc.mlPredictedEur)}
                    </td>
                    <td
                      className={`py-3 pr-3 text-right font-mono font-semibold tabular-nums ${
                        sc.isOverBudget
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {sc.budgetDiffEur >= 0 ? '+' : ''}
                      {formatEur(sc.budgetDiffEur)}
                    </td>
                    <td className="py-3 text-right">
                      {isActive ? (
                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {isEn ? '✓ Active' : '✓ Aktif'}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onApplyPriority(sc.priority)}
                          className="cursor-pointer rounded-md border border-slate-300/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-emerald-500/50 hover:text-emerald-600 dark:border-white/[0.12] dark:text-slate-200 dark:hover:border-emerald-400/50 dark:hover:text-emerald-300 whitespace-nowrap"
                        >
                          {isEn ? 'Apply' : 'Uygula'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function ItinerarySection({ plan }: { plan: PlanResponse }) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const activeClinic =
    plan.clinics.find((c) => c.clinic_id === plan.selectedClinicId) || plan.clinics[0];
  const activeHotel =
    plan.hotels.find((h) => h.hotel_id === plan.selectedHotelId) || plan.hotels[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isEn ? 'Daily Itinerary' : 'Günlük Seyahat Planı'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {formatDateTr(plan.input.startDate)} – {formatDateTr(plan.input.endDate)} ·{' '}
            {isEn ? `${plan.durationDays}-day schedule` : `${plan.durationDays} günlük program`} ·{' '}
            {activeClinic?.name} · {activeHotel?.name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200/90 bg-white/80 px-4 py-2 text-xs font-medium text-slate-700 hover:border-emerald-500/40 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 whitespace-nowrap shrink-0"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>{isEn ? 'Print itinerary' : 'Planı yazdır'}</span>
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-4 py-3.5 text-sm leading-relaxed text-amber-800 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
        <p>
          <strong>{isEn ? 'Important notice:' : 'Önemli uyarı:'}</strong>{' '}
          {isEn
            ? 'This itinerary is not medical advice. Licensed physician evaluation is required for treatment timing and fit-to-fly clearance.'
            : 'Bu seyahat planı tıbbi tavsiye değildir. Tedavi zamanlaması ve dönüş uçuşu uygunluğu için mutlaka yetkili doktor değerlendirmesi gereklidir.'}
        </p>
      </div>

      <div className="space-y-3">
        {plan.itinerary.map((rawItem) => {
          const item = trItineraryDay(
            rawItem,
            plan.input.city,
            plan.input.country,
            plan.input.treatment,
            activeClinic?.name || '',
            activeHotel?.name || '',
            activeHotel?.distance_km || 0,
            plan.input.language,
            plan.durationDays,
            lang
          );
          return (
            <div
              key={rawItem.day}
              className="ci-card ci-card-hover grid gap-4 rounded-xl p-5 sm:grid-cols-[145px_1fr]"
            >
              <div className="space-y-1 border-b border-slate-200/70 pb-3 dark:border-white/[0.07] sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>{isEn ? `Day ${rawItem.day}` : `${rawItem.day}. gün`}</span>
                </div>
                <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatDateTr(rawItem.date)}
                </div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {trCategory(rawItem.category, lang)}
                </div>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-500 dark:text-slate-500">
                  <span>
                    {isEn ? 'Location: ' : 'Konum: '}
                    {item.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {isEn ? 'Note: ' : 'Not: '}
                    {item.tip}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
