import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCopy,
  ClipboardList,
  Download,
  Menu,
  Moon,
  Printer,
  QrCode,
  Sun,
  X,
} from 'lucide-react';
import { BrandMark, Sidebar } from './components/Sidebar.tsx';
import { QrModal } from './components/QrModal.tsx';
import { HomeSection } from './components/HomeSection.tsx';
import {
  CostsSection,
  ItinerarySection,
  PlanningSection,
  RecommendationsSection,
} from './components/PlannerSections.tsx';
import {
  AdminSection,
  AnalyticsSection,
  MlSection,
  QualitySection,
  StreamingSection,
} from './components/BigDataSections.tsx';
import type {
  BootstrapResponse,
  DatasetScale,
  PageId,
  PlanResponse,
  TravelPlanInput,
} from './types.ts';
import {
  buildTravelPlanInMemory,
  getBootstrapInMemory,
  ingestEventBatchInMemory,
  regenerateInMemory,
} from './data/inMemoryPipeline.ts';
import {
  PAGE_TITLES_BY_LANG,
  trAcademicNotice,
  trCountry,
  trLanguage,
  trPriority,
  trTreatment,
  useLang,
} from './i18n.tsx';

const DEFAULT_PLAN_INPUT: TravelPlanInput = {
  country: 'Almanya',
  treatment: 'Diş Tedavisi',
  city: 'İstanbul',
  startDate: '2027-03-10',
  endDate: '2027-03-15',
  budgetEur: 5500,
  language: 'Almanca',
  priority: 'Memnuniyet',
  companions: 1,
};

export default function App() {
  const { lang, setLang } = useLang();
  const isEn = lang === 'en';
  const [activePage, setActivePage] = useState<PageId>('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('stsa-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });
  const [showPlanSummary, setShowPlanSummary] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('stsa-show-plan-summary') !== '0';
    }
    return true;
  });

  useEffect(() => {
    window.localStorage.setItem('stsa-show-plan-summary', showPlanSummary ? '1' : '0');
  }, [showPlanSummary]);
  const [data, setData] = useState<BootstrapResponse>(() => getBootstrapInMemory());
  const [planInput, setPlanInput] = useState<TravelPlanInput>(DEFAULT_PLAN_INPUT);
  const [plan, setPlan] = useState<PlanResponse>(() =>
    buildTravelPlanInMemory(DEFAULT_PLAN_INPUT)
  );
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    actionLabel?: string;
    targetPage?: PageId;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, actionLabel?: string, targetPage?: PageId) => {
    setToast({ message, actionLabel, targetPage });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('stsa-theme', theme);
  }, [theme]);

  const requestPlan = (
    nextInput: TravelPlanInput,
    selectedClinicId?: string,
    selectedHotelId?: string,
    navigateToRecommendations = false
  ) => {
    setLoadingPlan(true);
    try {
      const nextPlan = buildTravelPlanInMemory(nextInput, selectedClinicId, selectedHotelId);
      setPlan(nextPlan);
      if (navigateToRecommendations) setActivePage('recommendations');
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleIngestBatch = () => {
    setIngesting(true);
    try {
      const streaming = ingestEventBatchInMemory();
      setData((prev) => ({ ...prev, streaming }));
    } finally {
      setIngesting(false);
    }
  };

  const handleRegenerate = (scale: DatasetScale) => {
    setRegenerating(true);
    try {
      const updated = regenerateInMemory(scale);
      setData((prev) => ({
        ...prev,
        meta: { ...prev.meta, scale: updated.scale },
        analytics: updated.analytics,
        mlMetrics: updated.mlMetrics,
        quality: updated.quality,
        streaming: updated.streaming,
      }));
      setPlan(buildTravelPlanInMemory(planInput));
      showToast(
        isEn
          ? 'Synthetic dataset and metrics updated'
          : 'Sentetik veri seti ve metrikler güncellendi'
      );
    } finally {
      setRegenerating(false);
    }
  };

  const handleDownloadJsonReport = () => {
    if (!data?.quality) return;
    const blob = new Blob([JSON.stringify(data.quality, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isEn
      ? `data_quality_report_${data.quality.scale}.json`
      : `veri_kalitesi_raporu_${data.quality.scale}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPlanSummary = async () => {
    if (!plan) return;
    const c = plan.clinics.find((x) => x.clinic_id === plan.selectedClinicId) || plan.clinics[0];
    const h = plan.hotels.find((x) => x.hotel_id === plan.selectedHotelId) || plan.hotels[0];
    const text = isEn
      ? [
          'Medical Tourist Travel Assistant — Active Plan Summary',
          `Country / Language: ${trCountry(plan.input.country, 'en')} (${trLanguage(plan.input.language, 'en')})`,
          `City / Treatment: ${plan.input.city} · ${trTreatment(plan.input.treatment, 'en')}`,
          `Dates: ${plan.input.startDate} – ${plan.input.endDate} (${plan.durationDays} nights, ${plan.input.companions} companions)`,
          `Selected Clinic: ${c?.name || '—'} (€${Math.round(plan.cost.treatmentEur)})`,
          `Selected Hotel: ${h?.name || '—'} (€${Math.round(plan.cost.hotelEur)})`,
          `Total Estimated Cost: €${Math.round(plan.cost.totalEur)} (Budget: €${Math.round(plan.cost.budgetEur)})`,
          `ML Estimate: €${Math.round(plan.cost.mlPredictedEur)}`,
          'Note: All data is synthetic. This plan is not medical advice.',
        ].join('\n')
      : [
          'Sağlık Turisti Seyahat Asistanı — Aktif Plan Özeti',
          `Ülke / Dil: ${plan.input.country} (${plan.input.language})`,
          `Şehir / Tedavi: ${plan.input.city} · ${plan.input.treatment}`,
          `Tarih: ${plan.input.startDate} – ${plan.input.endDate} (${plan.durationDays} gece, ${plan.input.companions} refakatçi)`,
          `Seçili Klinik: ${c?.name || '—'} (€${Math.round(plan.cost.treatmentEur)})`,
          `Seçili Otel: ${h?.name || '—'} (€${Math.round(plan.cost.hotelEur)})`,
          `Toplam Tahmini Maliyet: €${Math.round(plan.cost.totalEur)} (Bütçe: €${Math.round(plan.cost.budgetEur)})`,
          `ML Tahmini: €${Math.round(plan.cost.mlPredictedEur)}`,
          'Not: Tüm veriler sentetiktir. Bu plan tıbbi tavsiye değildir.',
        ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(
        isEn ? 'Active plan summary copied to clipboard' : 'Aktif plan özeti panoya kopyalandı'
      );
    } catch {
      showToast(
        isEn
          ? 'Could not copy summary; check browser clipboard permissions.'
          : 'Özet metni kopyalanamadı; tarayıcı iznini kontrol edin.'
      );
    }
  };

  return (
    <div className="flex min-h-screen text-slate-900 dark:text-slate-100">
      <Sidebar
        activePage={activePage}
        onSelect={setActivePage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact single-row glass sticky top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/75 px-4 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#070D12]/78 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={isEn ? 'Open menu' : 'Menüyü aç'}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.08] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandMark compact />
            </div>
            <nav
              className="flex min-w-0 items-center gap-2 text-[13px]"
              aria-label={isEn ? 'Breadcrumb' : 'Konum yolu'}
            >
              <span className="hidden text-slate-500 dark:text-slate-400 sm:inline whitespace-nowrap shrink-0">
                {isEn
                  ? 'Medical Tourist Travel Assistant'
                  : 'Sağlık Turisti Seyahat Asistanı'}
              </span>
              <span className="hidden text-slate-300 dark:text-slate-600 sm:inline">/</span>
              <span className="truncate font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                {PAGE_TITLES_BY_LANG[lang][activePage]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPlanSummary((v) => !v)}
              disabled={!plan}
              aria-pressed={showPlanSummary}
              title={
                showPlanSummary
                  ? isEn
                    ? 'Hide active plan summary'
                    : 'Aktif plan özetini gizle'
                  : isEn
                    ? 'Show active plan summary'
                    : 'Aktif plan özetini göster'
              }
              className={`relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 ${
                showPlanSummary
                  ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/[0.12] dark:text-emerald-300'
                  : 'border-slate-200/90 bg-white/80 text-slate-700 hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{isEn ? 'Plan Summary' : 'Plan Özeti'}</span>
              {plan && (
                <span
                  aria-label={isEn ? 'Active plan selected' : 'Aktif plan seçili'}
                  className="h-2 w-2 rounded-full bg-emerald-500"
                />
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadJsonReport}
              disabled={!data?.quality}
              title={
                isEn
                  ? 'Download data quality JSON report'
                  : 'Veri kalitesi JSON raporunu indir'
              }
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200/90 bg-white/80 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 disabled:opacity-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{isEn ? 'JSON Report' : 'JSON Raporu'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              title={
                isEn
                  ? 'View and download project QR code'
                  : 'Proje QR kodunu görüntüle ve indir'
              }
              aria-label={isEn ? 'Project QR code' : 'Proje QR kodu'}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/80 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 whitespace-nowrap shrink-0"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">QR</span>
            </button>

            <div
              role="group"
              aria-label={isEn ? 'Language switcher' : 'Dil seçimi'}
              className="inline-flex h-9 items-center rounded-lg border border-slate-200/90 bg-white/80 p-0.5 dark:border-white/[0.1] dark:bg-white/[0.04] shrink-0"
            >
              {(['tr', 'en'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  title={code === 'tr' ? 'Türkçe' : 'English'}
                  className={`inline-flex h-7 cursor-pointer items-center rounded-md px-2 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                    lang === code
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300'
                  }`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={
                theme === 'dark'
                  ? isEn
                    ? 'Switch to light theme'
                    : 'Açık temaya geç'
                  : isEn
                    ? 'Switch to dark theme'
                    : 'Koyu temaya geç'
              }
              title={
                theme === 'dark'
                  ? isEn
                    ? 'Switch to light theme'
                    : 'Açık temaya geç'
                  : isEn
                    ? 'Switch to dark theme'
                    : 'Koyu temaya geç'
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200/90 bg-white/80 text-slate-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 shrink-0"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setActivePage('planning')}
              className="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              {isEn ? 'New plan' : 'Yeni plan'}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
            <>
              {/* Compact collapsible Active Plan Summary Strip */}
              {showPlanSummary && (
                <div className="ci-card no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {isEn ? 'Active Plan Summary' : 'Aktif Plan Özeti'}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="truncate font-medium text-slate-900 dark:text-white">
                      {plan.clinics.find((c) => c.clinic_id === plan.selectedClinicId)?.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    <span className="truncate">
                      {plan.hotels.find((h) => h.hotel_id === plan.selectedHotelId)?.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden text-slate-300 dark:text-slate-600 sm:inline"
                    >
                      ·
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                      €{Math.round(plan.cost.totalEur).toLocaleString(isEn ? 'en-US' : 'tr-TR')} / €
                      {Math.round(plan.cost.budgetEur).toLocaleString(isEn ? 'en-US' : 'tr-TR')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyPlanSummary()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200/80 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 whitespace-nowrap"
                    >
                      <ClipboardCopy className="h-3 w-3" />
                      <span>{isEn ? 'Copy Summary' : 'Özeti Kopyala'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200/80 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 whitespace-nowrap"
                    >
                      <Printer className="h-3 w-3" />
                      <span>{isEn ? 'Print' : 'Yazdır'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPlanSummary(false)}
                      aria-label={isEn ? 'Hide active plan summary' : 'Aktif plan özetini gizle'}
                      title={isEn ? 'Hide / Close' : 'Gizle / Kapat'}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200/80 bg-white/70 text-slate-500 transition-colors hover:border-amber-500/40 hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-400 dark:hover:border-white/25 dark:hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {activePage === 'home' && (
                <HomeSection
                  academicNotice={data.meta.academicNotice}
                  analytics={data.analytics}
                  onNavigate={setActivePage}
                />
              )}
              {activePage === 'planning' && (
                <PlanningSection
                  meta={data.meta}
                  input={planInput}
                  onChange={setPlanInput}
                  onSubmit={() => requestPlan(planInput, undefined, undefined, true)}
                  loading={loadingPlan}
                />
              )}
              {activePage === 'recommendations' && (
                <RecommendationsSection
                  plan={plan}
                  priorities={data.meta.priorities}
                  onQuickUpdate={(patch, clinicId, hotelId) => {
                    const next = { ...planInput, ...patch };
                    setPlanInput(next);
                    void requestPlan(next, clinicId, hotelId);
                  }}
                  onNavigate={setActivePage}
                  onNotify={showToast}
                />
              )}
              {activePage === 'costs' && (
                <CostsSection
                  plan={plan}
                  onNavigate={setActivePage}
                  onApplyPriority={(priority) => {
                    const next = { ...planInput, priority };
                    setPlanInput(next);
                    void requestPlan(next);
                    showToast(
                      isEn
                        ? `“${trPriority(priority, 'en')}” scenario applied`
                        : `“${priority}” senaryosu uygulandı`
                    );
                  }}
                  theme={theme}
                />
              )}
              {activePage === 'itinerary' && <ItinerarySection plan={plan} />}
              {activePage === 'analytics' && (
                <AnalyticsSection analytics={data.analytics} theme={theme} />
              )}
              {activePage === 'ml' && (
                <MlSection metrics={data.mlMetrics} meta={data.meta} theme={theme} />
              )}
              {activePage === 'streaming' && (
                <StreamingSection
                  streaming={data.streaming}
                  onIngest={handleIngestBatch}
                  ingesting={ingesting}
                />
              )}
              {activePage === 'quality' && (
                <QualitySection
                  quality={data.quality}
                  onDownload={handleDownloadJsonReport}
                />
              )}
              {activePage === 'admin' && (
                <AdminSection
                  quality={data.quality}
                  mlMetrics={data.mlMetrics}
                  currentScale={data.meta.scale}
                  onRegenerate={handleRegenerate}
                  regenerating={regenerating}
                />
              )}

              <footer className="mt-10 border-t border-slate-200/70 pt-4 text-[11.5px] leading-relaxed text-slate-500 dark:border-white/[0.06] dark:text-slate-500">
                {trAcademicNotice(lang)}
              </footer>
            </>
        </main>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-emerald-500/35 bg-white/95 px-4 py-3 text-sm text-slate-900 shadow-2xl backdrop-blur-xl dark:border-emerald-400/30 dark:bg-[#0D1A24]/95 dark:text-slate-100"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-500" />
          <span className="text-xs font-medium leading-snug">{toast.message}</span>
          {toast.actionLabel && toast.targetPage && (
            <button
              type="button"
              onClick={() => {
                setActivePage(toast.targetPage!);
                setToast(null);
              }}
              className="shrink-0 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
            >
              {toast.actionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label={isEn ? 'Dismiss notification' : 'Bildirimi kapat'}
            className="shrink-0 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <QrModal open={showQrModal} onClose={() => setShowQrModal(false)} />
    </div>
  );
}
