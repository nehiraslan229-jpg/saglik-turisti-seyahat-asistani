import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PageId } from './types.ts';

export type Lang = 'tr' | 'en';

export interface LangContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
}

const LangContext = createContext<LangContextValue>({
  lang: 'tr',
  setLang: () => {},
  toggleLang: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('stsa-lang');
      if (saved === 'en' || saved === 'tr') return saved;
    }
    return 'tr';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem('stsa-lang', lang);
  }, [lang]);

  const setLang = (next: Lang) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'tr' ? 'en' : 'tr'));

  return (
    <LangContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

export const PAGE_TITLES_BY_LANG: Record<Lang, Record<PageId, string>> = {
  tr: {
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
  },
  en: {
    home: 'Home',
    planning: 'Trip Planner',
    recommendations: 'Clinics & Hotels',
    costs: 'Cost Breakdown',
    itinerary: 'Daily Itinerary',
    analytics: 'Big Data Analytics',
    ml: 'Machine Learning',
    streaming: 'Live Stream',
    quality: 'Data Quality',
    admin: 'Admin Panel',
  },
};

export const NAV_GROUP_LABELS: Record<Lang, { general: string; assistant: string; bigdata: string }> = {
  tr: {
    general: 'Genel',
    assistant: 'Seyahat Asistanı',
    bigdata: 'Büyük Veri ve Analitik',
  },
  en: {
    general: 'Overview',
    assistant: 'Travel Assistant',
    bigdata: 'Big Data & Analytics',
  },
};

const COUNTRY_EN: Record<string, string> = {
  Almanya: 'Germany',
  İngiltere: 'United Kingdom',
  Hollanda: 'Netherlands',
  Fransa: 'France',
  Rusya: 'Russia',
  'Suudi Arabistan': 'Saudi Arabia',
  BAE: 'UAE',
  İtalya: 'Italy',
  İspanya: 'Spain',
  Polonya: 'Poland',
};

const TREATMENT_EN: Record<string, string> = {
  'Diş Tedavisi': 'Dental Care',
  'Saç Ekimi': 'Hair Transplant',
  'Estetik Cerrahi': 'Aesthetic Surgery',
  'Göz Tedavisi': 'Eye Care',
  Ortopedi: 'Orthopedics',
  'Check-Up Paketi': 'Check-Up Package',
  'Termal ve Fizik Tedavi': 'Thermal & Physical Therapy',
};

const LANGUAGE_EN: Record<string, string> = {
  Türkçe: 'Turkish',
  İngilizce: 'English',
  Almanca: 'German',
  Arapça: 'Arabic',
  Rusça: 'Russian',
  Fransızca: 'French',
};

const PRIORITY_EN: Record<string, string> = {
  'Ekonomik fiyat': 'Best price',
  Yakınlık: 'Proximity',
  Memnuniyet: 'Satisfaction',
};

const SEASON_EN: Record<string, string> = {
  İlkbahar: 'Spring',
  Yaz: 'Summer',
  Sonbahar: 'Autumn',
  Kış: 'Winter',
};

const EXPENSE_EN: Record<string, string> = {
  Tedavi: 'Treatment',
  Otel: 'Hotel',
  Uçak: 'Flight',
  Transfer: 'Transfer',
  'Yemek ve Diğer': 'Dining & Other',
};

const SEVERITY_EN: Record<string, string> = {
  Tümü: 'All',
  Kritik: 'Critical',
  Uyarı: 'Warning',
  Normal: 'Normal',
};

const DELAY_BUCKET_EN: Record<string, string> = {
  'Zamanında (0 dk)': 'On time (0 min)',
  'Kısa (1-44 dk)': 'Short (1-44 min)',
  'Orta (45-119 dk)': 'Moderate (45-119 min)',
  'Kritik (120+ dk)': 'Critical (120+ min)',
};

const CATEGORY_EN: Record<string, string> = {
  Varış: 'Arrival',
  Klinik: 'Clinic',
  İşlem: 'Procedure',
  Dinlenme: 'Rest',
  Kontrol: 'Follow-up',
  Dönüş: 'Return',
};

const SCENARIO_EN: Record<string, string> = {
  'Aktif Seçiminiz': 'Active Selection',
  'Ekonomik Senaryo': 'Economy Scenario',
  'Konfor Senaryosu': 'Comfort Scenario',
};

const ACCREDITATION_EN: Record<string, string> = {
  'Sağlık Bakanlığı Uluslararası': 'Ministry of Health Intl.',
};

export function trCountry(v: string, lang: Lang) {
  return lang === 'en' ? COUNTRY_EN[v] || v : v;
}
export function trTreatment(v: string, lang: Lang) {
  return lang === 'en' ? TREATMENT_EN[v] || v : v;
}
export function trLanguage(v: string, lang: Lang) {
  return lang === 'en' ? LANGUAGE_EN[v] || v : v;
}
export function trLanguageList(pipeList: string, lang: Lang) {
  return pipeList
    .split('|')
    .map((x) => trLanguage(x, lang))
    .join(', ');
}
export function trPriority(v: string, lang: Lang) {
  return lang === 'en' ? PRIORITY_EN[v] || v : v;
}
export function trSeason(v: string, lang: Lang) {
  return lang === 'en' ? SEASON_EN[v] || v : v;
}
export function trExpense(v: string, lang: Lang) {
  return lang === 'en' ? EXPENSE_EN[v] || v : v;
}
export function trSeverity(v: string, lang: Lang) {
  return lang === 'en' ? SEVERITY_EN[v] || v : v;
}
export function trTransfer(v: string, lang: Lang) {
  if (lang === 'tr') return v;
  return v === 'Var' ? 'Included' : 'None';
}
export function trDelayBucket(v: string, lang: Lang) {
  return lang === 'en' ? DELAY_BUCKET_EN[v] || v : v;
}
export function trCategory(v: string, lang: Lang) {
  return lang === 'en' ? CATEGORY_EN[v] || v : v;
}
export function trScenarioLabel(v: string, lang: Lang) {
  return lang === 'en' ? SCENARIO_EN[v] || v : v;
}
export function trAccreditation(v: string, lang: Lang) {
  return lang === 'en' ? ACCREDITATION_EN[v] || v : v;
}

export function trReason(reason: string, lang: Lang): string {
  if (lang === 'tr') return reason;
  return reason
    .replace('branşında uzmanlaşmış klinik', 'specialty clinic')
    .replace('dilinde hasta koordinasyonu mevcut', 'patient coordination available')
    .replace('Bütçenize uyumlu tedavi maliyeti', 'Budget-friendly treatment cost')
    .replace('Yüksek memnuniyet puanı', 'High satisfaction rating')
    .replace('Konaklama bölgesine en yakın', 'Closest to hotel district')
    .replace('seçeneklerden biri', 'options')
    .replace('akreditasyonlu sentetik referans merkezi', 'accredited synthetic reference center')
    .replace('Seçili kliniğe oldukça yakın', 'Very close to selected clinic')
    .replace('Klinik transfer hizmeti mevcut', 'Clinic transfer service included')
    .replace('Toplam', 'Total')
    .replace('gece için bütçe dostu', 'nights budget-friendly')
    .replace('Yüksek konaklama memnuniyeti', 'High stay satisfaction')
    .replace('konuşan resepsiyon desteği', 'speaking reception support')
    .replace('yıldızlı, kliniğe', 'stars,')
    .replace('mesafede konaklama', 'away from clinic')
    .replace('Diş Tedavisi', 'Dental Care')
    .replace('Saç Ekimi', 'Hair Transplant')
    .replace('Estetik Cerrahi', 'Aesthetic Surgery')
    .replace('Göz Tedavisi', 'Eye Care')
    .replace('Ortopedi', 'Orthopedics')
    .replace('Check-Up Paketi', 'Check-Up Package')
    .replace('Termal ve Fizik Tedavi', 'Thermal & Physical Therapy')
    .replace('Almanca', 'German')
    .replace('İngilizce', 'English')
    .replace('Arapça', 'Arabic')
    .replace('Rusça', 'Russian')
    .replace('Fransızca', 'French')
    .replace('Sağlık Bakanlığı Uluslararası', 'Ministry of Health Intl.');
}

export function trItineraryDay(
  item: {
    day: number;
    title: string;
    description: string;
    location: string;
    tip: string;
  },
  city: string,
  country: string,
  treatment: string,
  clinicName: string,
  hotelName: string,
  distanceKm: number,
  language: string,
  totalDays: number,
  lang: Lang
) {
  if (lang === 'tr') return item;
  const cEn = trCountry(country, 'en');
  const tEn = trTreatment(treatment, 'en').toLowerCase();
  const lEn = trLanguage(language, 'en');
  if (item.day === 1) {
    return {
      ...item,
      title: `Arrival in ${city} and hotel check-in`,
      description: `Following your flight from ${cEn}, airport transfer to ${hotelName}, rest and preparation for tomorrow's appointment.`,
      location: hotelName,
      tip: 'No clinic appointment is scheduled on day 1 to buffer potential flight delays.',
    };
  }
  if (item.day === 2) {
    return {
      ...item,
      title: 'Clinic consultation and physician assessment',
      description: `Registration, consultation and care planning at ${clinicName} with ${lEn} coordination support.`,
      location: `${clinicName} (${distanceKm.toFixed(1)} km)`,
      tip: 'Bring previous medical records and a list of current medications.',
    };
  }
  if (item.day === totalDays) {
    return {
      ...item,
      title: 'Hotel check-out and return flight',
      description: `After physician clearance for flying, check out from ${hotelName} and transfer to the airport for your return to ${cEn}.`,
      location: `${city} Airport`,
      tip: 'Plan to arrive at the airport at least 3 hours prior to departure.',
    };
  }
  if (item.day === totalDays - 1 && totalDays >= 4) {
    return {
      ...item,
      title: 'Final check-up and leisure time',
      description: `Brief closing evaluation at ${clinicName}, followed by light sightseeing and rest.`,
      location: `${city} Center`,
      tip: 'Avoid strenuous physical activity before your flight.',
    };
  }
  if (item.day === 3) {
    return {
      ...item,
      title: `Scheduled ${tEn} procedures`,
      description: `Primary procedures planned per physician evaluation, followed by transfer back to the hotel for recovery.`,
      location: clinicName,
      tip: 'Confirm companion support and hotel-clinic transfer times in advance.',
    };
  }
  return {
    ...item,
    title: 'Recovery and optional light city tour',
    description: `Quiet rest near ${hotelName}, light walking, and clinic support line access if needed.`,
    location: city,
    tip: 'Only engage in activities approved by your physician.',
  };
}

export function trStreamNote(note: string, delayMinutes: number, lang: Lang): string {
  if (lang === 'tr') return note;
  if (delayMinutes >= 120) {
    return `Flight delayed ${delayMinutes} min; next-day clinic appointment at risk of rescheduling.`;
  }
  if (delayMinutes >= 45) {
    return `Moderate ${delayMinutes} min flight delay; hotel transfer time should be adjusted.`;
  }
  return 'Flight is operating on schedule.';
}

export function trIssueType(v: string, lang: Lang): string {
  if (lang === 'tr') return v;
  const map: Record<string, string> = {
    'Eksik anahtar': 'Missing key',
    'Tekrarlanan kayıt': 'Duplicate record',
    'Eksik veri': 'Missing data',
    'Hatalı değer': 'Invalid value',
  };
  return map[v] || v;
}

export function trIssueDetail(v: string, lang: Lang): string {
  if (lang === 'tr') return v;
  return v
    .replace('alanı boş geldi.', 'field was empty.')
    .replace(/^Aynı (.+) değeri birden fazla kez bulundu\.$/, 'Duplicate $1 value detected.')
    .replace('Ülke (country) bilgisi boş.', 'Country field is empty.')
    .replace('Geçersiz yaş değeri:', 'Invalid age value:')
    .replace('Negatif/sıfır seyahat maliyeti:', 'Negative/zero trip cost:')
    .replace('Geçersiz seyahat süresi:', 'Invalid trip duration:')
    .replace(/ gün\.$/, ' days.')
    .replace('Negatif harcama tutarı:', 'Negative expense amount:');
}

export function trIssueResolution(v: string, lang: Lang): string {
  if (lang === 'tr') return v;
  const map: Record<string, string> = {
    'Silver katmanında dışarıda bırakıldı.': 'Excluded in Silver layer.',
    'Tekilleştirildi (dropDuplicates).': 'Deduplicated (dropDuplicates).',
    'Silver katmanında elendi.': 'Filtered out in Silver layer.',
    '18-100 aralığı kuralıyla elendi.': 'Removed by 18–100 age rule.',
    'Pozitif maliyet kuralıyla elendi.': 'Removed by positive cost rule.',
    'Süre > 0 kuralıyla elendi.': 'Removed by duration > 0 rule.',
    'Tutar >= 0 kuralıyla elendi.': 'Removed by amount >= 0 rule.',
  };
  return map[v] || v;
}

export function trAcademicNotice(lang: Lang): string {
  return lang === 'en'
    ? 'This application is an academic project developed for a Big Data course. All data used is synthetic. It does not provide medical diagnosis or treatment advice.'
    : 'Bu uygulama Büyük Veri dersi kapsamında geliştirilmiş akademik bir projedir. Kullanılan tüm veriler sentetiktir. Uygulama tıbbi teşhis veya tedavi önerisi sunmaz.';
}

