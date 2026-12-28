import { useEffect, useState } from 'react';
import { Building2, Expand, ShieldCheck, Star, X } from 'lucide-react';
import type { ScoredClinic, ScoredHotel } from '../types.ts';
import { formatEur } from '../utils/format.ts';
import { trAccreditation, trLanguageList, trTreatment, useLang } from '../i18n.tsx';

const IMAGES = {
  heroIstanbul: '/src/assets/images/hero_health_istanbul_1798414761333.jpg',
  clinicLounge: '/src/assets/images/clinic_modern_interior_1798414761079.jpg',
  clinicDental: '/src/assets/images/clinic_dental_suite_1798415795617.jpg',
  clinicHair: '/src/assets/images/clinic_hair_center_1798415795681.jpg',
  clinicCheckup: '/src/assets/images/clinic_checkup_diagnostics_1798415795504.jpg',
  clinicThermal: '/src/assets/images/clinic_thermal_spa_1798415796070.jpg',
  hotelSuite: '/src/assets/images/hotel_serenity_suite_1798414761316.jpg',
  hotelLobby: '/src/assets/images/hotel_luxury_lobby_1798415796272.jpg',
  hotelResort: '/src/assets/images/hotel_resort_pool_1798415796526.jpg',
};

function hashIndex(id: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % mod;
}

export function getClinicGallery(clinic: ScoredClinic): string[] {
  const s = clinic.specialty.toLowerCase();
  const basePool = s.includes('diş')
    ? [IMAGES.clinicDental, IMAGES.clinicLounge, IMAGES.clinicCheckup]
    : s.includes('saç')
      ? [IMAGES.clinicHair, IMAGES.clinicLounge, IMAGES.clinicCheckup]
      : s.includes('termal') || s.includes('fizik')
        ? [IMAGES.clinicThermal, IMAGES.heroIstanbul, IMAGES.clinicLounge]
        : s.includes('check')
          ? [IMAGES.clinicCheckup, IMAGES.clinicLounge, IMAGES.clinicHair]
          : s.includes('estetik')
            ? [IMAGES.clinicLounge, IMAGES.clinicHair, IMAGES.heroIstanbul]
            : s.includes('göz')
              ? [IMAGES.clinicCheckup, IMAGES.clinicDental, IMAGES.clinicLounge]
              : [IMAGES.clinicCheckup, IMAGES.clinicThermal, IMAGES.clinicLounge];

  // Rotate slightly by clinic_id so three sibling cards feel distinct while staying specialty-matched
  const offset = hashIndex(clinic.clinic_id, 2);
  if (offset === 1 && !s.includes('diş')) {
    return [basePool[1], basePool[0], basePool[2]];
  }
  return basePool;
}

export function getHotelGallery(hotel: ScoredHotel, rankIndex: number): string[] {
  const isCoastal = hotel.city === 'Antalya' || hotel.city === 'İzmir';
  const pool = isCoastal
    ? [IMAGES.hotelResort, IMAGES.hotelSuite, IMAGES.hotelLobby]
    : hotel.stars >= 5
      ? [IMAGES.hotelLobby, IMAGES.hotelSuite, IMAGES.heroIstanbul]
      : [IMAGES.hotelSuite, IMAGES.hotelLobby, IMAGES.heroIstanbul];

  const rot = rankIndex % pool.length;
  return [...pool.slice(rot), ...pool.slice(0, rot)];
}

interface CoverImageProps {
  src: string;
  alt: string;
  badgeText: string;
  scoreText: string;
  categoryLabel: string;
  onOpenPreview: () => void;
}

export function CoverImage({
  src,
  alt,
  badgeText,
  scoreText,
  categoryLabel,
  onOpenPreview,
}: CoverImageProps) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpenPreview}
      aria-label={isEn ? `${alt} — open gallery preview` : `${alt} — görsel detayını aç`}
      className="group/cover relative block aspect-[16/9] w-full overflow-hidden rounded-t-xl bg-gradient-to-br from-[#0B2229] via-[#0F3338] to-[#08151B] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover/cover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0B242B] to-[#11423F] p-4 text-center text-emerald-100/90">
          <Building2 className="h-8 w-8 text-emerald-400/80" />
          <span className="text-xs font-medium tracking-wide">{categoryLabel}</span>
        </div>
      )}

      {/* Subtle bottom dark gradient scrim for crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070D12]/88 via-[#070D12]/25 to-[#070D12]/10"
      />

      {/* Top row: Accreditation / Star & Score glassmorphism overlays */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
        <span className="inline-flex max-w-[65%] items-center gap-1.5 truncate rounded-md border border-white/20 bg-[#070D12]/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-400" />
          <span className="truncate">{badgeText}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/20 bg-[#070D12]/60 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300 tabular-nums backdrop-blur-md">
          {scoreText}
        </span>
      </div>

      {/* Bottom row: category caption & gallery expand cue */}
      <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
        <span className="truncate text-[11.5px] font-medium text-white/90">{categoryLabel}</span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10.5px] font-medium text-white/95 opacity-90 backdrop-blur-md transition-opacity group-hover/cover:opacity-100">
          <Expand className="h-3 w-3" />
          <span>{isEn ? 'Gallery' : 'Galeri'}</span>
        </span>
      </div>
    </button>
  );
}

export type PreviewTarget =
  | { kind: 'clinic'; clinic: ScoredClinic; images: string[] }
  | { kind: 'hotel'; hotel: ScoredHotel; images: string[] };

export function MediaPreviewModal({
  target,
  isSelected,
  onClose,
  onPrimaryAction,
}: {
  target: PreviewTarget | null;
  isSelected: boolean;
  onClose: () => void;
  onPrimaryAction: () => void;
}) {
  const { lang } = useLang();
  const isEn = lang === 'en';
  const [activeIdx, setActiveIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setActiveIdx(0);
    setImgFailed(false);
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const currentImg = target.images[activeIdx] || target.images[0];
  const title = target.kind === 'clinic' ? target.clinic.name : target.hotel.name;
  const subtitle =
    target.kind === 'clinic'
      ? `${trTreatment(target.clinic.specialty, lang)} · ${target.clinic.city} · ${trAccreditation(target.clinic.accreditation, lang)}`
      : isEn
        ? `${target.hotel.stars} Stars · ${target.hotel.city} · ${target.hotel.distance_km.toFixed(1)} km to clinic`
        : `${target.hotel.stars} Yıldız · ${target.hotel.city} · Kliniğe ${target.hotel.distance_km.toFixed(1)} km`;
  const priceLabel =
    target.kind === 'clinic'
      ? isEn
        ? `Estimated treatment fee: ${formatEur(target.clinic.base_price_eur)}`
        : `Tahmini tedavi ücreti: ${formatEur(target.clinic.base_price_eur)}`
      : isEn
        ? `Total stay: ${formatEur(target.hotel.stay_cost_eur)} (${formatEur(target.hotel.nightly_price_eur)}/night)`
        : `Toplam konaklama: ${formatEur(target.hotel.stay_cost_eur)} (${formatEur(target.hotel.nightly_price_eur)}/gece)`;
  const rating =
    target.kind === 'clinic'
      ? target.clinic.satisfaction_score
      : target.hotel.satisfaction_score;
  const score = target.kind === 'clinic' ? target.clinic.score : target.hotel.score;
  const languages =
    target.kind === 'clinic'
      ? trLanguageList(target.clinic.languages, lang)
      : trLanguageList(target.hotel.languages, lang);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04080C]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} görsel önizleme`}
      onClick={onClose}
    >
      <div
        className="ci-card relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#0A141C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Önizlemeyi kapat"
          className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#070D12]/70 text-white backdrop-blur-md transition-colors hover:bg-[#070D12]"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <div className="relative aspect-[16/9] w-full bg-[#070D12]">
          {!imgFailed ? (
            <img
              src={currentImg}
              alt={title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-emerald-200/80">
              <Building2 className="h-10 w-10 text-emerald-400" />
              <span className="text-sm">{title}</span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070D12]/90 to-transparent" />
          <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-white">
            <div>
              <h3 className="text-lg font-semibold leading-tight">{title}</h3>
              <div className="mt-0.5 text-xs text-slate-200">{subtitle}</div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
              <span className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-black/45 px-2 py-1 backdrop-blur-md">
                <Star className="h-3.5 w-3.5 text-amber-400" />
                {rating.toFixed(2)}
              </span>
              <span className="rounded-md border border-emerald-400/30 bg-emerald-500/20 px-2 py-1 font-semibold text-emerald-200 backdrop-blur-md">
                {isEn ? `Score: ${score.toFixed(1)}` : `Puan: ${score.toFixed(1)}`}
              </span>
            </div>
          </div>
        </div>

        {/* Thumbnails */}
        <div className="flex items-center gap-2.5 border-b border-white/[0.08] bg-[#070D12]/60 px-5 py-3">
          {target.images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => {
                setActiveIdx(i);
                setImgFailed(false);
              }}
              className={`h-14 w-24 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition-all ${
                i === activeIdx
                  ? 'border-emerald-400 ring-1 ring-emerald-400/40 opacity-100'
                  : 'border-white/10 opacity-60 hover:opacity-95'
              }`}
            >
              <img
                src={img}
                alt={`${title} ${i + 1}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Details & action */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="space-y-1 text-xs text-slate-300">
            <div className="font-mono font-semibold text-white tabular-nums">{priceLabel}</div>
            <div>
              {isEn ? 'Languages: ' : 'Diller: '}
              {languages}
            </div>
            <div className="text-[11px] text-slate-500">
              {isEn
                ? 'Representative local architectural imagery used for academic demo.'
                : 'Akademik demo için temsili yerel mimari görseller kullanılmıştır.'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onPrimaryAction();
              onClose();
            }}
            className="min-h-[40px] cursor-pointer rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap shrink-0"
          >
            {target.kind === 'clinic'
              ? isSelected
                ? isEn
                  ? '✓ Selected • View hotels'
                  : '✓ Seçildi • Otelleri gör'
                : isEn
                  ? 'Select this clinic'
                  : 'Bu kliniği seç'
              : isSelected
                ? isEn
                  ? '✓ Selected • View costs'
                  : '✓ Seçildi • Maliyeti gör'
                : isEn
                  ? 'Select this hotel'
                  : 'Bu oteli seç'}
          </button>
        </div>
      </div>
    </div>
  );
}
