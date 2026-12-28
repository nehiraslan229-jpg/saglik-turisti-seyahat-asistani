import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCopy,
  ClipboardList,
  Download,
  Menu,
  Moon,
  Printer,
  Sun,
  X,
} from 'lucide-react';
import { BrandMark, Sidebar } from './components/Sidebar.tsx';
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

const PAGE_TITLES: Record<PageId, string> = {
  home: 'Ana Sayfa',
  planning: 'Seyahat Planlama',
  recommendations: 'Klinik ve Otel Önerileri',
  costs: 'Maliyet Hesaplama',
  itinerary: 'Günlük Seyahat Planı',
  analytics: 'Büyük Veri Analiz Paneli',
  ml: 'Makine Öğrenmesi',
  streaming: 'Canlı Durum Paneli',
  quality: 'Veri Kalitesi',
  admin: 'Yönetici Paneli',
};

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
  const [data, setData] = useState<BootstrapResponse | null>(null);
  const [planInput, setPlanInput] = useState<TravelPlanInput>(DEFAULT_PLAN_INPUT);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [ingesting, setIngesting] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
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

  const requestPlan = async (
    nextInput: TravelPlanInput,
    selectedClinicId?: string,
    selectedHotelId?: string,
    navigateToRecommendations = false
  ) => {
    setLoadingPlan(true);
    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...nextInput,
          selectedClinicId,
          selectedHotelId,
        }),
      });
      if (!res.ok) throw new Error('Plan hesaplanırken sunucu hatası oluştu.');
      const json = (await res.json()) as PlanResponse;
      setPlan(json);
      if (navigateToRecommendations) setActivePage('recommendations');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Beklenmeyen bir hata oluştu.');
    } finally {
      setLoadingPlan(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/bootstrap');
        if (!res.ok) throw new Error('Veri katmanı yüklenemedi.');
        const boot = (await res.json()) as BootstrapResponse;
        if (!active) return;
        setData(boot);
        const pRes = await fetch('/api/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(DEFAULT_PLAN_INPUT),
        });
        if (pRes.ok && active) {
          setPlan((await pRes.json()) as PlanResponse);
        }
      } catch (e) {
        if (active) {
          setError(e instanceof Error ? e.message : 'Veri yüklenirken hata oluştu.');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleIngestBatch = async () => {
    setIngesting(true);
    try {
      const res = await fetch('/api/streaming/ingest', { method: 'POST' });
      if (!res.ok) throw new Error('Yeni olay paketi işlenemedi.');
      const streaming = await res.json();
      setData((prev) => (prev ? { ...prev, streaming } : prev));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Akış hatası oluştu.');
    } finally {
      setIngesting(false);
    }
  };

  const handleRegenerate = async (scale: DatasetScale) => {
    setRegenerating(true);
    try {
      const res = await fetch('/api/admin/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scale }),
      });
      if (!res.ok) throw new Error('Veri seti yeniden üretilemedi.');
      const updated = await res.json();
      setData((prev) =>
        prev
          ? {
              ...prev,
              meta: { ...prev.meta, scale: updated.scale },
              analytics: updated.analytics,
              mlMetrics: updated.mlMetrics,
              quality: updated.quality,
              streaming: updated.streaming,
            }
          : prev
      );
      await requestPlan(planInput);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Yeniden üretim hatası.');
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
    a.download = `veri_kalitesi_raporu_${data.quality.scale}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPlanSummary = async () => {
    if (!plan) return;
    const c = plan.clinics.find((x) => x.clinic_id === plan.selectedClinicId) || plan.clinics[0];
    const h = plan.hotels.find((x) => x.hotel_id === plan.selectedHotelId) || plan.hotels[0];
    const text = [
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
      showToast('Aktif plan özeti panoya kopyalandı');
    } catch {
      showToast('Özet metni kopyalanamadı; tarayıcı iznini kontrol edin.');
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
              aria-label="Menüyü aç"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.08] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandMark compact />
            </div>
            <nav className="flex min-w-0 items-center gap-2 text-[13px]" aria-label="Konum yolu">
              <span className="hidden text-slate-500 dark:text-slate-400 sm:inline whitespace-nowrap shrink-0">
                Sağlık Turisti Seyahat Asistanı
              </span>
              <span className="hidden text-slate-300 dark:text-slate-600 sm:inline">/</span>
              <span className="truncate font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                {PAGE_TITLES[activePage]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPlanSummary((v) => !v)}
              disabled={!plan}
              aria-pressed={showPlanSummary}
              title={showPlanSummary ? 'Aktif plan özetini gizle' : 'Aktif plan özetini göster'}
              className={`relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 ${
                showPlanSummary
                  ? 'border-emerald-500/45 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/35 dark:bg-emerald-500/[0.12] dark:text-emerald-300'
                  : 'border-slate-200/90 bg-white/80 text-slate-700 hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Plan Özeti</span>
              {plan && (
                <span
                  aria-label="Aktif plan seçili"
                  className="h-2 w-2 rounded-full bg-emerald-500"
                />
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadJsonReport}
              disabled={!data?.quality}
              title="Veri kalitesi JSON raporunu indir"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200/90 bg-white/80 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 disabled:opacity-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">JSON Raporu</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
              title={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200/90 bg-white/80 text-slate-700 transition-colors hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 shrink-0"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setActivePage('planning')}
              className="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
            >
              Yeni plan
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {error && (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-xs font-semibold underline"
              >
                Kapat
              </button>
            </div>
          )}

          {!data || !plan ? (
            <div className="space-y-4">
              <div className="ci-card h-44 animate-pulse rounded-2xl" />
              <div className="grid gap-4 sm:grid-cols-4">
                {[1, 2, 3, 4].map((k) => (
                  <div key={k} className="ci-card h-24 animate-pulse rounded-xl" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Compact collapsible Active Plan Summary Strip */}
              {showPlanSummary && (
                <div className="ci-card no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      Aktif Plan Özeti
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
                      €{Math.round(plan.cost.totalEur).toLocaleString('tr-TR')} / €
                      {Math.round(plan.cost.budgetEur).toLocaleString('tr-TR')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopyPlanSummary()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200/80 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 whitespace-nowrap"
                    >
                      <ClipboardCopy className="h-3 w-3" />
                      <span>Özeti Kopyala</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200/80 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-500/40 hover:text-emerald-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300 whitespace-nowrap"
                    >
                      <Printer className="h-3 w-3" />
                      <span>Yazdır</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPlanSummary(false)}
                      aria-label="Aktif plan özetini gizle"
                      title="Gizle / Kapat"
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
                    showToast(`“${priority}” senaryosu uygulandı`);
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
                Bu uygulama Büyük Veri dersi kapsamında geliştirilmiş akademik bir projedir.
                Kullanılan tüm klinik, otel, hasta ve uçuş verileri sentetiktir. Uygulama tıbbi
                teşhis veya tedavi önerisi sunmaz.
              </footer>
            </>
          )}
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
            aria-label="Bildirimi kapat"
            className="shrink-0 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
