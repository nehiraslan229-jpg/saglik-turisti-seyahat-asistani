import {
  Activity,
  BarChart3,
  BrainCircuit,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  Database,
  Home,
  LayoutDashboard,
  Wallet,
  X,
} from 'lucide-react';
import type { PageId } from '../types.ts';
import { NAV_GROUP_LABELS, PAGE_TITLES_BY_LANG, useLang } from '../i18n.tsx';

interface SidebarProps {
  activePage: PageId;
  onSelect: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const NAV_GROUPS: {
  key: 'general' | 'assistant' | 'bigdata';
  items: { id: PageId; icon: typeof Home }[];
}[] = [
  {
    key: 'general',
    items: [{ id: 'home', icon: Home }],
  },
  {
    key: 'assistant',
    items: [
      { id: 'planning', icon: Compass },
      { id: 'recommendations', icon: Building2 },
      { id: 'costs', icon: Wallet },
      { id: 'itinerary', icon: CalendarDays },
    ],
  },
  {
    key: 'bigdata',
    items: [
      { id: 'analytics', icon: BarChart3 },
      { id: 'ml', icon: BrainCircuit },
      { id: 'streaming', icon: Activity },
      { id: 'quality', icon: Database },
      { id: 'admin', icon: LayoutDashboard },
    ],
  },
];

export function BrandMark({ compact = false }: { compact?: boolean }) {
  const { lang } = useLang();
  return (
    <div className="flex items-center gap-3 min-w-0">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          <circle cx="12" cy="12" r="9" strokeOpacity="0.4" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="truncate text-[13.5px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {lang === 'en' ? 'Health Tourist' : 'Sağlık Turisti'}
          </div>
          <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {lang === 'en' ? 'Travel Assistant' : 'Seyahat Asistanı'}
          </div>
        </div>
      )}
    </div>
  );
}

export function Sidebar({
  activePage,
  onSelect,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const { lang } = useLang();
  const pageTitles = PAGE_TITLES_BY_LANG[lang];
  const groupLabels = NAV_GROUP_LABELS[lang];

  const renderNav = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col border-r border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#091118]/90">
      <div
        className={`flex h-16 items-center border-b border-slate-200/80 dark:border-white/[0.08] ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <BrandMark compact={isCollapsed} />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={lang === 'en' ? 'Close menu' : 'Menüyü kapat'}
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>

      <nav
        className="flex-1 space-y-5 overflow-y-auto px-2.5 py-5"
        aria-label={lang === 'en' ? 'Main menu' : 'Ana menü'}
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.key}>
            {!isCollapsed && (
              <div className="mb-1.5 px-3 text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
                {groupLabels[group.key]}
              </div>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                const title = pageTitles[item.id];
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      title={isCollapsed ? title : undefined}
                      onClick={() => {
                        onSelect(item.id);
                        onCloseMobile();
                      }}
                      className={`group relative flex w-full items-center rounded-lg py-2.5 text-left text-[13px] font-medium transition-colors duration-150 ${
                        isCollapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
                      } ${
                        active
                          ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/[0.12] dark:text-emerald-300'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full transition-opacity ${
                          active ? 'bg-emerald-500 opacity-100' : 'opacity-0'
                        }`}
                      />
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                        }`}
                      />
                      {!isCollapsed && (
                        <span className="truncate whitespace-nowrap">{title}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200/80 p-3 dark:border-white/[0.08]">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={
            isCollapsed
              ? lang === 'en'
                ? 'Expand sidebar'
                : 'Menüyü genişlet'
              : lang === 'en'
                ? 'Collapse sidebar'
                : 'Menüyü daralt'
          }
          className={`hidden w-full items-center rounded-lg py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 lg:flex ${
            isCollapsed ? 'justify-center px-1' : 'justify-between px-3'
          }`}
        >
          {!isCollapsed && (
            <span className="whitespace-nowrap">
              {lang === 'en' ? 'Collapse menu' : 'Menüyü daralt'}
            </span>
          )}
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
        {!isCollapsed && (
          <div className="mt-2 px-3 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
            {lang === 'en'
              ? 'Academic project · Synthetic dataset'
              : 'Akademik proje · Sentetik veri seti'}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[70px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNav(collapsed)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw]">{renderNav(false)}</div>
        </div>
      )}
    </>
  );
}
