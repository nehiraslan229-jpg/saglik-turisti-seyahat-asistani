import type {
  AnalyticsSummary,
  BootstrapResponse,
  ClinicRecord,
  CostBreakdown,
  CostScenario,
  DataQualityReport,
  DatasetScale,
  HotelRecord,
  ItineraryDay,
  MlMetrics,
  PlanResponse,
  PriorityOption,
  QualityIssue,
  ScoredClinic,
  ScoredHotel,
  StreamEvent,
  StreamingResponse,
  TableQuality,
  TravelPlanInput,
} from '../types.ts';

export const ACADEMIC_NOTICE =
  'Bu uygulama Büyük Veri dersi kapsamında geliştirilmiş akademik bir projedir. Kullanılan tüm veriler sentetiktir. Uygulama tıbbi teşhis veya tedavi önerisi sunmaz.';

export const COUNTRIES = [
  { name: 'Almanya', defaultLanguage: 'Almanca', flightBaseEur: 340 },
  { name: 'İngiltere', defaultLanguage: 'İngilizce', flightBaseEur: 380 },
  { name: 'Hollanda', defaultLanguage: 'İngilizce', flightBaseEur: 350 },
  { name: 'Fransa', defaultLanguage: 'Fransızca', flightBaseEur: 390 },
  { name: 'Rusya', defaultLanguage: 'Rusça', flightBaseEur: 420 },
  { name: 'Suudi Arabistan', defaultLanguage: 'Arapça', flightBaseEur: 510 },
  { name: 'BAE', defaultLanguage: 'Arapça', flightBaseEur: 490 },
  { name: 'İtalya', defaultLanguage: 'İngilizce', flightBaseEur: 310 },
  { name: 'İspanya', defaultLanguage: 'İngilizce', flightBaseEur: 360 },
  { name: 'Polonya', defaultLanguage: 'İngilizce', flightBaseEur: 300 },
];

export const CITIES = ['İstanbul', 'Antalya', 'İzmir', 'Ankara'];

export const TREATMENTS = [
  { name: 'Diş Tedavisi', minPrice: 1900, maxPrice: 5200, minDays: 4, maxDays: 7 },
  { name: 'Saç Ekimi', minPrice: 1800, maxPrice: 3600, minDays: 3, maxDays: 5 },
  { name: 'Estetik Cerrahi', minPrice: 3200, maxPrice: 7400, minDays: 5, maxDays: 9 },
  { name: 'Göz Tedavisi', minPrice: 1400, maxPrice: 3100, minDays: 3, maxDays: 5 },
  { name: 'Ortopedi', minPrice: 4500, maxPrice: 9800, minDays: 6, maxDays: 12 },
  { name: 'Check-Up Paketi', minPrice: 650, maxPrice: 1500, minDays: 2, maxDays: 4 },
  { name: 'Termal ve Fizik Tedavi', minPrice: 1200, maxPrice: 2800, minDays: 5, maxDays: 10 },
];

export const LANGUAGES = ['İngilizce', 'Almanca', 'Arapça', 'Rusça', 'Fransızca'];
export const PRIORITIES: PriorityOption[] = ['Ekonomik fiyat', 'Yakınlık', 'Memnuniyet'];

const SCALE_PROFILES: Record<
  DatasetScale,
  { patients: number; clinics: number; hotels: number; events: number }
> = {
  small: { patients: 300, clinics: 24, hotels: 30, events: 120 },
  medium: { patients: 1000, clinics: 36, hotels: 48, events: 350 },
  large: { patients: 3000, clinics: 60, hotels: 80, events: 900 },
};

const CITY_COORDS: Record<string, [number, number]> = {
  İstanbul: [41.0082, 28.9784],
  Antalya: [36.8969, 30.7133],
  İzmir: [38.4237, 27.1428],
  Ankara: [39.9334, 32.8597],
};

const CLINIC_PREFIXES = [
  'Boğaziçi',
  'Anadolu',
  'Akdeniz',
  'Ege',
  'Marmara',
  'Körfez',
  'Hisar',
  'Nişantaşı',
  'Çamlıca',
  'Lara',
  'Konyaaltı',
  'Kordon',
];
const HOTEL_SUFFIXES = ['Suites', 'Resort', 'Palace', 'Residence', 'Spa Hotel', 'Bay'];
const AIRLINES = ['Turkish Airlines', 'Pegasus', 'SunExpress', 'AJet', 'Lufthansa'];
const ACCREDITATIONS = ['JCI', 'ISO-9001', 'Sağlık Bakanlığı Uluslararası'];

function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randRange(rng: () => number, min: number, max: number) {
  return min + rng() * (max - min);
}

function randInt(rng: () => number, min: number, max: number) {
  return Math.floor(randRange(rng, min, max + 1));
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function weightedPick<T>(rng: () => number, items: T[], weights: number[]): T {
  const sum = weights.reduce((a, b) => a + b, 0);
  let r = rng() * sum;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function sampleUnique<T>(rng: () => number, arr: T[], count: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < Math.min(count, copy.length); i++) {
    const idx = Math.floor(rng() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dp = toRad(lat2 - lat1);
  const dl = toRad(lon2 - lon1);
  const a =
    Math.sin(dp / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dl / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivotRow][col])) pivotRow = r;
    }
    const tmp = M[col];
    M[col] = M[pivotRow];
    M[pivotRow] = tmp;

    const pivot = M[col][col];
    if (Math.abs(pivot) < 1e-10) continue;
    for (let j = col; j <= n; j++) M[col][j] /= pivot;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

interface StoredModel {
  featureNames: string[];
  weights: number[];
  intercept: number;
  metrics: MlMetrics;
}

interface TripRow {
  trip_id: string;
  patient_id: string;
  clinic_id: string;
  hotel_id: string;
  country: string;
  city: string;
  treatment_type: string;
  hotel_stars: number;
  start_date: string;
  end_date: string;
  duration_days: number;
  season: string;
  companion_count: number;
  budget_eur: number;
  total_cost_eur: number;
}

interface FlightRow {
  flight_id: string;
  trip_id: string;
  origin_country: string;
  destination_city: string;
  airline: string;
  scheduled_arrival: string;
  delay_minutes: number;
  flight_cost_eur: number;
}

interface AppointmentRow {
  appointment_id: string;
  trip_id: string;
  clinic_id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
}

interface ExpenseRow {
  expense_id: string;
  trip_id: string;
  category: string;
  amount_eur: number;
}

interface ReviewRow {
  review_id: string;
  trip_id: string;
  clinic_id: string;
  hotel_id: string;
  rating: number;
  comment_language: string;
}

interface InMemoryState {
  scale: DatasetScale;
  clinics: ClinicRecord[];
  hotels: HotelRecord[];
  flights: FlightRow[];
  appointments: AppointmentRow[];
  allEvents: StreamEvent[];
  totalBatches: number;
  model: StoredModel;
  analytics: AnalyticsSummary;
  mlMetrics: MlMetrics;
  quality: DataQualityReport;
  streaming: StreamingResponse;
}

function encodeTripFeatures(trip: {
  treatment_type: string;
  city: string;
  hotel_stars: number;
  duration_days: number;
  companion_count: number;
  budget_eur: number;
}): number[] {
  const feats: number[] = [];
  for (const t of TREATMENTS) feats.push(trip.treatment_type === t.name ? 1 : 0);
  for (const c of CITIES) feats.push(trip.city === c ? 1 : 0);
  feats.push(trip.hotel_stars);
  feats.push(trip.duration_days);
  feats.push(trip.companion_count);
  feats.push(trip.budget_eur / 1000);
  return feats;
}

function getFeatureNames(): string[] {
  return [
    ...TREATMENTS.map((t) => `Tedavi: ${t.name}`),
    ...CITIES.map((c) => `Şehir: ${c}`),
    'Otel Yıldızı',
    'Seyahat Süresi (Gün)',
    'Refakatçi Sayısı',
    'Bütçe (Bin €)',
  ];
}

function predictWithModel(
  model: StoredModel,
  input: {
    treatment_type: string;
    city: string;
    hotel_stars: number;
    duration_days: number;
    companion_count: number;
    budget_eur: number;
  }
): number {
  const x = encodeTripFeatures(input);
  let y = model.intercept;
  for (let i = 0; i < x.length; i++) y += x[i] * model.weights[i];
  return Math.max(400, round2(y));
}

function summarizeEvents(events: StreamEvent[], totalBatches: number): StreamingResponse {
  const sorted = [...events].sort((a, b) => (a.event_time < b.event_time ? 1 : -1));
  const criticalCount = sorted.filter((e) => e.severity === 'Kritik').length;
  const warningCount = sorted.filter((e) => e.severity === 'Uyarı').length;
  const normalCount = sorted.filter((e) => e.severity === 'Normal').length;
  const avgDelayMinutes = sorted.length
    ? Math.round((sorted.reduce((a, b) => a + b.delay_minutes, 0) / sorted.length) * 10) / 10
    : 0;

  const cityMap = new Map<string, { sum: number; count: number; critical: number }>();
  for (const e of sorted) {
    const cur = cityMap.get(e.destination_city) || { sum: 0, count: 0, critical: 0 };
    cur.sum += e.delay_minutes;
    cur.count += 1;
    if (e.severity === 'Kritik') cur.critical += 1;
    cityMap.set(e.destination_city, cur);
  }
  const byCityDelay = Array.from(cityMap.entries()).map(([city, v]) => ({
    city,
    avgDelay: Math.round((v.sum / v.count) * 10) / 10,
    critical: v.critical,
  }));

  return {
    totalBatches,
    totalEvents: sorted.length,
    criticalCount,
    warningCount,
    normalCount,
    avgDelayMinutes,
    latestBatchFile: `batch_${String(totalBatches).padStart(3, '0')}.json`,
    events: sorted.slice(0, 80),
    byCityDelay,
  };
}

function buildState(scale: DatasetScale, seedOffset = 0): InMemoryState {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const profile = SCALE_PROFILES[scale];
  const baseSeed = scale === 'small' ? 42 : scale === 'medium' ? 108 : 303;
  const rng = createRng(baseSeed + seedOffset);

  const clinics: ClinicRecord[] = [];
  for (let i = 1; i <= profile.clinics; i++) {
    const city = CITIES[(i - 1) % CITIES.length];
    const tr = TREATMENTS[(i - 1) % TREATMENTS.length];
    const [baseLat, baseLon] = CITY_COORDS[city];
    const langs = sampleUnique(rng, LANGUAGES, randInt(rng, 2, 4));
    clinics.push({
      clinic_id: `CLN-${String(i).padStart(3, '0')}`,
      name: `${pick(rng, CLINIC_PREFIXES)} Sağlık Merkezi ${i}`,
      city,
      specialty: tr.name,
      base_price_eur: Math.round(randRange(rng, tr.minPrice, tr.maxPrice)),
      satisfaction_score: Math.round(randRange(rng, 3.9, 4.95) * 100) / 100,
      languages: Array.from(new Set([...langs, 'Türkçe'])).sort().join('|'),
      accreditation: pick(rng, ACCREDITATIONS),
      latitude: Math.round((baseLat + randRange(rng, -0.075, 0.075)) * 100000) / 100000,
      longitude: Math.round((baseLon + randRange(rng, -0.075, 0.075)) * 100000) / 100000,
    });
  }

  const hotels: HotelRecord[] = [];
  for (let i = 1; i <= profile.hotels; i++) {
    const city = CITIES[(i - 1) % CITIES.length];
    const [baseLat, baseLon] = CITY_COORDS[city];
    const stars = weightedPick(rng, [3, 4, 5], [0.22, 0.43, 0.35]);
    const nightly =
      stars === 3
        ? randRange(rng, 68, 108)
        : stars === 4
          ? randRange(rng, 118, 188)
          : randRange(rng, 198, 338);
    const langs = sampleUnique(rng, LANGUAGES, randInt(rng, 2, 4));
    hotels.push({
      hotel_id: `HTL-${String(i).padStart(3, '0')}`,
      name: `${city} ${pick(rng, CLINIC_PREFIXES)} ${pick(rng, HOTEL_SUFFIXES)} ${i}`,
      city,
      stars,
      nightly_price_eur: Math.round(nightly),
      satisfaction_score: Math.round(randRange(rng, 3.85, 4.95) * 100) / 100,
      languages: Array.from(new Set([...langs, 'Türkçe'])).sort().join('|'),
      medical_transfer: weightedPick(rng, ['Var', 'Yok'], [0.7, 0.3]),
      latitude: Math.round((baseLat + randRange(rng, -0.065, 0.065)) * 100000) / 100000,
      longitude: Math.round((baseLon + randRange(rng, -0.065, 0.065)) * 100000) / 100000,
    });
  }

  const patientsRaw: Record<string, string>[] = [];
  const tripsRaw: TripRow[] = [];
  const flightsRaw: FlightRow[] = [];
  const appointmentsRaw: AppointmentRow[] = [];
  const expensesRaw: ExpenseRow[] = [];
  const reviewsRaw: ReviewRow[] = [];

  const countryWeights = [0.22, 0.17, 0.09, 0.08, 0.1, 0.11, 0.07, 0.06, 0.05, 0.05];
  const cityWeights = [0.46, 0.25, 0.17, 0.12];
  const treatWeights = [0.24, 0.19, 0.15, 0.12, 0.09, 0.11, 0.1];

  for (let i = 1; i <= profile.patients; i++) {
    const countryObj = weightedPick(rng, COUNTRIES, countryWeights);
    const companions = weightedPick(rng, [0, 1, 2], [0.44, 0.43, 0.13]);
    const pid = `PAT-${String(i).padStart(5, '0')}`;
    patientsRaw.push({
      patient_id: pid,
      country: countryObj.name,
      age: String(randInt(rng, 22, 74)),
      gender: pick(rng, ['Kadın', 'Erkek', 'Belirtilmemiş']),
      preferred_language: countryObj.defaultLanguage,
      companion_count: String(companions),
    });

    const tr = weightedPick(rng, TREATMENTS, treatWeights);
    const city = weightedPick(rng, CITIES, cityWeights);
    const cityClinics = clinics.filter((c) => c.city === city);
    const specClinics = cityClinics.filter((c) => c.specialty === tr.name);
    const clinic = pick(rng, specClinics.length ? specClinics : cityClinics.length ? cityClinics : clinics);
    const cityHotels = hotels.filter((h) => h.city === city);
    const hotel = pick(rng, cityHotels.length ? cityHotels : hotels);

    const monthPool = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const monthWeights = [0.6, 0.7, 1.0, 1.25, 1.35, 1.45, 1.3, 1.2, 1.3, 1.15, 0.85, 0.75];
    const chosenMonth = weightedPick(rng, monthPool, monthWeights);
    const startDate = new Date(Date.UTC(2025, chosenMonth - 1, randInt(rng, 1, 27)));
    const duration = randInt(rng, tr.minDays, tr.maxDays);
    const endDate = new Date(startDate.getTime() + duration * 86400000);
    const season =
      chosenMonth === 12 || chosenMonth <= 2
        ? 'Kış'
        : chosenMonth <= 5
          ? 'İlkbahar'
          : chosenMonth <= 8
            ? 'Yaz'
            : 'Sonbahar';

    const treatmentCost = round2(clinic.base_price_eur * randRange(rng, 0.88, 1.14));
    const hotelCost = round2(hotel.nightly_price_eur * duration * (1 + 0.18 * companions));
    const flightCost = round2(countryObj.flightBaseEur * (1 + companions) * randRange(rng, 0.84, 1.26));
    const transferCost = round2(randRange(rng, 75, 185) + 25 * companions);
    const foodOther = round2(duration * randRange(rng, 58, 112) * (1 + 0.55 * companions));
    const totalCost = round2(treatmentCost + hotelCost + flightCost + transferCost + foodOther);
    const budget = round2(totalCost * randRange(rng, 0.9, 1.28));

    const tid = `TRP-${String(i).padStart(5, '0')}`;
    tripsRaw.push({
      trip_id: tid,
      patient_id: pid,
      clinic_id: clinic.clinic_id,
      hotel_id: hotel.hotel_id,
      country: countryObj.name,
      city,
      treatment_type: tr.name,
      hotel_stars: hotel.stars,
      start_date: startDate.toISOString().slice(0, 10),
      end_date: endDate.toISOString().slice(0, 10),
      duration_days: duration,
      season,
      companion_count: companions,
      budget_eur: budget,
      total_cost_eur: totalCost,
    });

    const delayMin = weightedPick(
      rng,
      [0, randInt(rng, 10, 42), randInt(rng, 45, 115), randInt(rng, 120, 265)],
      [0.6, 0.21, 0.12, 0.07]
    );
    const arrDate = new Date(startDate.getTime() + randInt(rng, 8, 18) * 3600000);
    flightsRaw.push({
      flight_id: `FLT-${String(i).padStart(5, '0')}`,
      trip_id: tid,
      origin_country: countryObj.name,
      destination_city: city,
      airline: pick(rng, AIRLINES),
      scheduled_arrival: arrDate.toISOString().slice(0, 16).replace('T', ' '),
      delay_minutes: delayMin,
      flight_cost_eur: flightCost,
    });

    const appDate = new Date(startDate.getTime() + 86400000).toISOString().slice(0, 10);
    appointmentsRaw.push({
      appointment_id: `APP-${String(i).padStart(5, '0')}`,
      trip_id: tid,
      clinic_id: clinic.clinic_id,
      appointment_date: appDate,
      appointment_time: `${String(randInt(rng, 9, 15)).padStart(2, '0')}:00`,
      status: delayMin >= 120 ? 'Riskli' : 'Planlandı',
    });

    const expCats: [string, number][] = [
      ['Tedavi', treatmentCost],
      ['Otel', hotelCost],
      ['Uçak', flightCost],
      ['Transfer', transferCost],
      ['Yemek ve Diğer', foodOther],
    ];
    for (const [cat, amount] of expCats) {
      expensesRaw.push({
        expense_id: `EXP-${String(expensesRaw.length + 1).padStart(6, '0')}`,
        trip_id: tid,
        category: cat,
        amount_eur: amount,
      });
    }

    const rawRating = (clinic.satisfaction_score + hotel.satisfaction_score) / 2 + randRange(rng, -0.35, 0.35);
    reviewsRaw.push({
      review_id: `REV-${String(i).padStart(5, '0')}`,
      trip_id: tid,
      clinic_id: clinic.clinic_id,
      hotel_id: hotel.hotel_id,
      rating: Math.round(Math.min(5, Math.max(2.9, rawRating)) * 10) / 10,
      comment_language: countryObj.defaultLanguage,
    });
  }

  // Deliberate dirty records in Bronze for Silver cleaning audit
  const dupCount = Math.max(2, Math.floor(profile.patients * 0.015));
  for (let d = 0; d < dupCount; d++) {
    patientsRaw.push({ ...patientsRaw[d] });
  }
  patientsRaw.push(
    {
      patient_id: 'PAT-BAD-001',
      country: 'Almanya',
      age: '-7',
      gender: 'Erkek',
      preferred_language: 'Almanca',
      companion_count: '0',
    },
    {
      patient_id: 'PAT-BAD-002',
      country: '',
      age: '42',
      gender: 'Kadın',
      preferred_language: 'İngilizce',
      companion_count: '1',
    },
    {
      patient_id: 'PAT-BAD-003',
      country: 'Fransa',
      age: '145',
      gender: 'Belirtilmemiş',
      preferred_language: 'Fransızca',
      companion_count: '0',
    }
  );

  tripsRaw.push({ ...tripsRaw[0] });
  tripsRaw.push({ ...tripsRaw[1] });
  tripsRaw.push({ ...tripsRaw[2], trip_id: 'TRP-BAD-001', total_cost_eur: -1450 });
  tripsRaw.push({ ...tripsRaw[3], trip_id: 'TRP-BAD-002', duration_days: 0 });
  expensesRaw.push({
    expense_id: 'EXP-BAD-001',
    trip_id: 'TRP-00001',
    category: 'Transfer',
    amount_eur: -95,
  });

  // Cleaning audit Bronze -> Silver
  const issues: QualityIssue[] = [];
  const tableStats: TableQuality[] = [];

  function cleanRows<T extends object>(
    table: string,
    rows: T[],
    pk: keyof T & string,
    validator?: (row: T) => { kind: 'invalid' | 'missing'; detail: string; resolution: string } | null
  ): T[] {
    const seen = new Set<string>();
    const clean: T[] = [];
    let dupRemoved = 0;
    let invRemoved = 0;
    let missRemoved = 0;

    for (const row of rows) {
      const id = String((row as Record<string, unknown>)[pk] ?? '');
      if (!id.trim()) {
        missRemoved++;
        if (issues.length < 25) {
          issues.push({
            table,
            issueType: 'Eksik anahtar',
            recordId: 'Boş',
            detail: `${pk} alanı boş geldi.`,
            resolution: 'Silver katmanında dışarıda bırakıldı.',
          });
        }
        continue;
      }
      if (seen.has(id)) {
        dupRemoved++;
        if (issues.length < 25) {
          issues.push({
            table,
            issueType: 'Tekrarlanan kayıt',
            recordId: id,
            detail: `Aynı ${pk} değeri birden fazla kez bulundu.`,
            resolution: 'Tekilleştirildi (dropDuplicates).',
          });
        }
        continue;
      }
      if (validator) {
        const err = validator(row);
        if (err) {
          if (err.kind === 'missing') missRemoved++;
          else invRemoved++;
          if (issues.length < 25) {
            issues.push({
              table,
              issueType: err.kind === 'missing' ? 'Eksik veri' : 'Hatalı değer',
              recordId: id,
              detail: err.detail,
              resolution: err.resolution,
            });
          }
          continue;
        }
      }
      seen.add(id);
      clean.push(row);
    }

    tableStats.push({
      table,
      bronzeCount: rows.length,
      silverCount: clean.length,
      removedCount: dupRemoved + invRemoved + missRemoved,
      duplicatesRemoved: dupRemoved,
      invalidRemoved: invRemoved,
      missingRemoved: missRemoved,
      completenessPct: rows.length ? Math.round((clean.length / rows.length) * 1000) / 10 : 100,
    });
    return clean;
  }

  const patientsClean = cleanRows('patients', patientsRaw, 'patient_id', (r) => {
    if (!r.country || !r.country.trim()) {
      return {
        kind: 'missing',
        detail: 'Ülke (country) bilgisi boş.',
        resolution: 'Silver katmanında elendi.',
      };
    }
    const age = Number(r.age);
    if (!Number.isFinite(age) || age < 18 || age > 100) {
      return {
        kind: 'invalid',
        detail: `Geçersiz yaş değeri: ${r.age}.`,
        resolution: '18-100 aralığı kuralıyla elendi.',
      };
    }
    return null;
  });

  const trips = cleanRows('trips', tripsRaw, 'trip_id', (r) => {
    if (!Number.isFinite(r.total_cost_eur) || r.total_cost_eur <= 0) {
      return {
        kind: 'invalid',
        detail: `Negatif/sıfır seyahat maliyeti: €${r.total_cost_eur}.`,
        resolution: 'Pozitif maliyet kuralıyla elendi.',
      };
    }
    if (!Number.isFinite(r.duration_days) || r.duration_days <= 0) {
      return {
        kind: 'invalid',
        detail: `Geçersiz seyahat süresi: ${r.duration_days} gün.`,
        resolution: 'Süre > 0 kuralıyla elendi.',
      };
    }
    return null;
  });

  const cleanClinics = cleanRows('clinics', clinics, 'clinic_id');
  const cleanHotels = cleanRows('hotels', hotels, 'hotel_id');
  const flights = cleanRows('flights', flightsRaw, 'flight_id');
  const appointments = cleanRows('appointments', appointmentsRaw, 'appointment_id');
  const expenses = cleanRows('expenses', expensesRaw, 'expense_id', (r) => {
    if (!Number.isFinite(r.amount_eur) || r.amount_eur < 0) {
      return {
        kind: 'invalid',
        detail: `Negatif harcama tutarı: €${r.amount_eur}.`,
        resolution: 'Tutar >= 0 kuralıyla elendi.',
      };
    }
    return null;
  });
  const reviews = cleanRows('reviews', reviewsRaw, 'review_id');

  // Gold Analytics
  const groupCountAvg = (rows: TripRow[], keyFn: (r: TripRow) => string) => {
    const map = new Map<string, { count: number; sum: number }>();
    for (const row of rows) {
      const k = keyFn(row);
      const cur = map.get(k) || { count: 0, sum: 0 };
      cur.count += 1;
      cur.sum += row.total_cost_eur;
      map.set(k, cur);
    }
    return Array.from(map.entries()).map(([key, v]) => ({
      key,
      count: v.count,
      avgCost: round2(v.sum / v.count),
    }));
  };

  const byCountry = groupCountAvg(trips, (r) => r.country)
    .sort((a, b) => b.count - a.count)
    .map((x) => ({ country: x.key, count: x.count, avgCost: x.avgCost }));

  const byTreatment = groupCountAvg(trips, (r) => r.treatment_type)
    .sort((a, b) => b.count - a.count)
    .map((x) => ({ treatment_type: x.key, count: x.count, avgCost: x.avgCost }));

  const byCity = groupCountAvg(trips, (r) => r.city)
    .sort((a, b) => b.avgCost - a.avgCost)
    .map((x) => ({ city: x.key, count: x.count, avgCost: x.avgCost }));

  const seasonOrder = ['İlkbahar', 'Yaz', 'Sonbahar', 'Kış'];
  const seasonMap = new Map<string, number>();
  for (const s of seasonOrder) seasonMap.set(s, 0);
  for (const t of trips) seasonMap.set(t.season, (seasonMap.get(t.season) || 0) + 1);
  const bySeason = seasonOrder.map((s) => ({ season: s, count: seasonMap.get(s) || 0 }));

  const expMap = new Map<string, { sum: number; count: number }>();
  let totalAllExp = 0;
  for (const e of expenses) {
    const cur = expMap.get(e.category) || { sum: 0, count: 0 };
    cur.sum += e.amount_eur;
    cur.count += 1;
    totalAllExp += e.amount_eur;
    expMap.set(e.category, cur);
  }
  const byExpenseCategory = Array.from(expMap.entries())
    .map(([category, v]) => ({
      category,
      totalEur: round2(v.sum),
      avgEur: round2(v.sum / v.count),
      sharePct: totalAllExp ? Math.round((v.sum / totalAllExp) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.totalEur - a.totalEur);

  const delayBuckets = new Map<string, { count: number; sum: number }>([
    ['Zamanında (0 dk)', { count: 0, sum: 0 }],
    ['Kısa (1-44 dk)', { count: 0, sum: 0 }],
    ['Orta (45-119 dk)', { count: 0, sum: 0 }],
    ['Kritik (120+ dk)', { count: 0, sum: 0 }],
  ]);
  for (const f of flights) {
    const b =
      f.delay_minutes === 0
        ? 'Zamanında (0 dk)'
        : f.delay_minutes < 45
          ? 'Kısa (1-44 dk)'
          : f.delay_minutes < 120
            ? 'Orta (45-119 dk)'
            : 'Kritik (120+ dk)';
    const cur = delayBuckets.get(b)!;
    cur.count += 1;
    cur.sum += f.delay_minutes;
  }
  const flightDelays = Array.from(delayBuckets.entries()).map(([bucket, v]) => ({
    bucket,
    count: v.count,
    avgDelay: v.count ? Math.round((v.sum / v.count) * 10) / 10 : 0,
  }));

  const avgTripCostEur = trips.length
    ? round2(trips.reduce((a, b) => a + b.total_cost_eur, 0) / trips.length)
    : 0;
  const avgSatisfaction = reviews.length
    ? Math.round((reviews.reduce((a, b) => a + b.rating, 0) / reviews.length) * 100) / 100
    : 0;

  const topCountry = byCountry[0];
  const topTreatment = byTreatment[0];
  const topCity = byCity[0];
  const lowCity = byCity[byCity.length - 1];
  const peakSeason = [...bySeason].sort((a, b) => b.count - a.count)[0];
  const topExpense = byExpenseCategory[0];
  const criticalFlightPct = flights.length
    ? Math.round(((delayBuckets.get('Kritik (120+ dk)')?.count || 0) / flights.length) * 1000) / 10
    : 0;
  const onTimePct = flights.length
    ? Math.round(((delayBuckets.get('Zamanında (0 dk)')?.count || 0) / flights.length) * 1000) / 10
    : 0;

  const analytics: AnalyticsSummary = {
    scale,
    generatedAt: new Date().toISOString(),
    kpis: {
      totalPatients: patientsClean.length,
      totalClinics: cleanClinics.length,
      totalHotels: cleanHotels.length,
      avgTripCostEur,
      avgSatisfaction,
      totalTrips: trips.length,
    },
    byCountry,
    byTreatment,
    byCity,
    bySeason,
    byExpenseCategory,
    flightDelays,
    insights: {
      country: topCountry
        ? `En fazla hasta %${Math.round((topCountry.count / Math.max(1, trips.length)) * 100)} pay ile ${topCountry.country} (${topCountry.count} seyahat) üzerinden gelmektedir.`
        : 'Ülke verisi bulunmuyor.',
      treatment: topTreatment
        ? `En çok tercih edilen branş ${topTreatment.treatment_type} (${topTreatment.count} işlem, ort. €${topTreatment.avgCost.toLocaleString('tr-TR')}) olmuştur.`
        : 'Tedavi verisi bulunmuyor.',
      city:
        topCity && lowCity
          ? `Ortalama maliyet en yüksek ${topCity.city} (€${topCity.avgCost.toLocaleString('tr-TR')}), en ekonomik ${lowCity.city} (€${lowCity.avgCost.toLocaleString('tr-TR')}) olarak hesaplanmıştır.`
          : 'Şehir verisi bulunmuyor.',
      season: peakSeason
        ? `En yüksek hasta yoğunluğu ${peakSeason.season} mevsiminde (${peakSeason.count} seyahat) gözlemlenmiştir.`
        : 'Mevsim verisi bulunmuyor.',
      expense: topExpense
        ? `Toplam bütçenin en büyük kalemi %${topExpense.sharePct} pay ile ${topExpense.category} harcamalarıdır.`
        : 'Harcama verisi bulunmuyor.',
      delay: `Uçuşların %${onTimePct}'i zamanında gerçekleşirken, %${criticalFlightPct}'i 120 dk üzeri kritik gecikme yaşamıştır.`,
    },
  };

  // Ridge Regression (80/20 Train/Test Split)
  const mlRng = createRng(99 + seedOffset);
  const shuffled = [...trips];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(mlRng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const splitIdx = Math.max(1, Math.floor(shuffled.length * 0.8));
  const trainSet = shuffled.slice(0, splitIdx);
  const testSet = shuffled.slice(splitIdx);

  const featureNames = getFeatureNames();
  const p = featureNames.length + 1;
  const XtX = Array.from({ length: p }, () => Array<number>(p).fill(0));
  const Xty = Array<number>(p).fill(0);

  for (const row of trainSet) {
    const x = [1, ...encodeTripFeatures(row)];
    const y = row.total_cost_eur;
    for (let i = 0; i < p; i++) {
      Xty[i] += x[i] * y;
      for (let j = 0; j < p; j++) XtX[i][j] += x[i] * x[j];
    }
  }
  const lambda = 0.5;
  for (let i = 1; i < p; i++) XtX[i][i] += lambda;

  const solved = solveLinearSystem(XtX, Xty);
  const intercept = solved[0];
  const weights = solved.slice(1);
  const meanTrainCost =
    trainSet.reduce((a, b) => a + b.total_cost_eur, 0) / Math.max(1, trainSet.length);
  const meanTestCost =
    testSet.reduce((a, b) => a + b.total_cost_eur, 0) / Math.max(1, testSet.length);

  const modelDraft: StoredModel = {
    featureNames,
    weights,
    intercept,
    metrics: {} as MlMetrics,
  };

  let absErrSum = 0;
  let sqErrSum = 0;
  let baseAbsSum = 0;
  let baseSqSum = 0;
  let sst = 0;
  const samples = [];

  for (const row of testSet) {
    const pred = predictWithModel(modelDraft, row);
    const err = pred - row.total_cost_eur;
    const baseErr = meanTrainCost - row.total_cost_eur;
    absErrSum += Math.abs(err);
    sqErrSum += err * err;
    baseAbsSum += Math.abs(baseErr);
    baseSqSum += baseErr * baseErr;
    sst += (row.total_cost_eur - meanTestCost) ** 2;
    if (samples.length < 48) {
      samples.push({
        tripId: row.trip_id,
        actual: round2(row.total_cost_eur),
        predicted: pred,
        treatment: row.treatment_type,
        city: row.city,
      });
    }
  }

  const nTest = Math.max(1, testSet.length);
  const mae = round2(absErrSum / nTest);
  const rmse = round2(Math.sqrt(sqErrSum / nTest));
  const baselineMae = round2(baseAbsSum / nTest);
  const baselineRmse = round2(Math.sqrt(baseSqSum / nTest));
  const r2 = sst > 0 ? Math.round((1 - sqErrSum / sst) * 10000) / 10000 : 0;

  const mlMetrics: MlMetrics = {
    model: 'Çok Değişkenli Ridge Regresyon (Eğitim %80 / Test %20)',
    trainCount: trainSet.length,
    testCount: testSet.length,
    mae,
    rmse,
    r2,
    baselineMeanEur: round2(meanTrainCost),
    baselineMae,
    baselineRmse,
    maeImprovementPct:
      baselineMae > 0 ? Math.round(((baselineMae - mae) / baselineMae) * 1000) / 10 : 0,
    rmseImprovementPct:
      baselineRmse > 0 ? Math.round(((baselineRmse - rmse) / baselineRmse) * 1000) / 10 : 0,
    featureImportance: featureNames
      .map((feature, i) => ({ feature, weight: Math.round(weights[i] * 10) / 10 }))
      .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
      .slice(0, 8),
    samples,
  };
  modelDraft.metrics = mlMetrics;

  // Streaming micro-batches generated directly in memory
  const appByTrip = new Map<string, AppointmentRow>();
  for (const a of appointments) {
    if (!appByTrip.has(a.trip_id)) appByTrip.set(a.trip_id, a);
  }
  const batchSize = 10;
  const totalBatches = Math.ceil(profile.events / batchSize);
  const nowMs = Date.now();
  const allEvents: StreamEvent[] = [];
  let evCounter = 1;
  for (let b = 1; b <= totalBatches; b++) {
    const batchFile = `batch_${String(b).padStart(3, '0')}.json`;
    for (let k = 0; k < batchSize && evCounter <= profile.events; k++, evCounter++) {
      const fl = pick(rng, flights);
      const delayM = weightedPick(
        rng,
        [0, randInt(rng, 15, 42), randInt(rng, 45, 118), randInt(rng, 125, 290)],
        [0.48, 0.24, 0.17, 0.11]
      );
      const severity: 'Kritik' | 'Uyarı' | 'Normal' =
        delayM >= 120 ? 'Kritik' : delayM >= 45 ? 'Uyarı' : 'Normal';
      const eventTime = new Date(nowMs - (totalBatches - b) * 900000 - randInt(rng, 1, 800) * 1000)
        .toISOString()
        .slice(0, 19);
      const app = appByTrip.get(fl.trip_id);
      allEvents.push({
        event_id: `EVT-${String(evCounter).padStart(5, '0')}`,
        event_time: eventTime,
        event_type: delayM > 0 ? 'flight_delay' : 'on_time',
        flight_id: fl.flight_id,
        trip_id: fl.trip_id,
        destination_city: fl.destination_city,
        delay_minutes: delayM,
        severity,
        note:
          delayM >= 120
            ? `Uçuşta ${delayM} dk gecikme tespit edildi; ertesi gün klinik randevusu risk altında.`
            : delayM >= 45
              ? `Uçuşta ${delayM} dk orta düzey gecikme; transfer saati güncellenmeli.`
              : 'Uçuş planlanan saatinde ilerliyor.',
        appointment_date: app?.appointment_date,
        appointment_time: app?.appointment_time,
        clinic_id: app?.clinic_id,
        batch_file: batchFile,
      });
    }
  }

  const streaming = summarizeEvents(allEvents, totalBatches);
  const bronzeTotal = tableStats.reduce((a, b) => a + b.bronzeCount, 0) + streaming.totalEvents;
  const silverTotal = tableStats.reduce((a, b) => a + b.silverCount, 0) + streaming.totalEvents;
  const removedTotal = tableStats.reduce((a, b) => a + b.removedCount, 0);
  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const quality: DataQualityReport = {
    scale,
    generatedAt: new Date().toISOString(),
    durationMs: Math.max(0.4, Math.round((t1 - t0) * 10) / 10),
    totals: {
      bronzeRecords: bronzeTotal,
      silverRecords: silverTotal,
      removedRecords: removedTotal,
      goldSummaryTables: 6,
    },
    tables: tableStats,
    issues: issues.slice(0, 25),
    samples: {
      bronzePatients: patientsRaw.slice(0, 8),
      silverPatients: patientsClean.slice(0, 8),
      goldByCity: byCity.map((c) => ({
        city: c.city,
        trip_count: c.count,
        avg_cost_eur: c.avgCost,
      })),
    },
  };

  return {
    scale,
    clinics: cleanClinics,
    hotels: cleanHotels,
    flights,
    appointments,
    allEvents,
    totalBatches,
    model: modelDraft,
    analytics,
    mlMetrics,
    quality,
    streaming,
  };
}

let activeState: InMemoryState | null = null;
let regenCounter = 0;

function ensureState(): InMemoryState {
  if (!activeState) {
    activeState = buildState('small', 0);
  }
  return activeState;
}

export function getBootstrapInMemory(): BootstrapResponse {
  const st = ensureState();
  return {
    meta: {
      academicNotice: ACADEMIC_NOTICE,
      countries: COUNTRIES,
      cities: CITIES,
      treatments: TREATMENTS,
      languages: LANGUAGES,
      priorities: PRIORITIES,
      scale: st.scale,
    },
    analytics: st.analytics,
    mlMetrics: st.mlMetrics,
    quality: st.quality,
    streaming: st.streaming,
  };
}

export function regenerateInMemory(scale: DatasetScale): {
  scale: DatasetScale;
  analytics: AnalyticsSummary;
  mlMetrics: MlMetrics;
  quality: DataQualityReport;
  streaming: StreamingResponse;
} {
  regenCounter += 1;
  activeState = buildState(scale, regenCounter);
  return {
    scale: activeState.scale,
    analytics: activeState.analytics,
    mlMetrics: activeState.mlMetrics,
    quality: activeState.quality,
    streaming: activeState.streaming,
  };
}

export function ingestEventBatchInMemory(): StreamingResponse {
  const st = ensureState();
  const nextIdx = st.totalBatches + 1;
  const batchFile = `batch_${String(nextIdx).padStart(3, '0')}.json`;
  const rng = createRng(Date.now() & 0xffffffff);
  const nowIso = new Date().toISOString().slice(0, 19);
  const appByTrip = new Map<string, AppointmentRow>();
  for (const a of st.appointments) {
    if (!appByTrip.has(a.trip_id)) appByTrip.set(a.trip_id, a);
  }

  for (let i = 1; i <= 8; i++) {
    const fl = pick(rng, st.flights);
    const delayM = weightedPick(
      rng,
      [0, randInt(rng, 18, 42), randInt(rng, 50, 112), randInt(rng, 130, 275)],
      [0.35, 0.2, 0.23, 0.22]
    );
    const severity: 'Kritik' | 'Uyarı' | 'Normal' =
      delayM >= 120 ? 'Kritik' : delayM >= 45 ? 'Uyarı' : 'Normal';
    const app = fl ? appByTrip.get(fl.trip_id) : undefined;
    st.allEvents.push({
      event_id: `EVT-B${String(nextIdx).padStart(3, '0')}-${i}`,
      event_time: nowIso,
      event_type: delayM > 0 ? 'flight_delay' : 'on_time',
      flight_id: fl?.flight_id || `FLT-${String(i).padStart(5, '0')}`,
      trip_id: fl?.trip_id || `TRP-${String(i).padStart(5, '0')}`,
      destination_city: fl?.destination_city || pick(rng, CITIES),
      delay_minutes: delayM,
      severity,
      note:
        delayM >= 120
          ? `Canlı paket: ${delayM} dk gecikme — ertesi günkü randevu için yeniden planlama uyarısı.`
          : delayM >= 45
            ? `Canlı paket: ${delayM} dk gecikme — otel transfer saati kaydırılmalı.`
            : 'Canlı paket: uçuş zamanında.',
      appointment_date: app?.appointment_date,
      appointment_time: app?.appointment_time,
      clinic_id: app?.clinic_id,
      batch_file: batchFile,
    });
  }

  st.totalBatches = nextIdx;
  st.streaming = summarizeEvents(st.allEvents, st.totalBatches);
  return st.streaming;
}

function getWeights(priority: PriorityOption) {
  if (priority === 'Ekonomik fiyat') {
    return { price: 0.56, proximity: 0.14, satisfaction: 0.2, language: 0.1 };
  }
  if (priority === 'Yakınlık') {
    return { price: 0.15, proximity: 0.55, satisfaction: 0.2, language: 0.1 };
  }
  return { price: 0.16, proximity: 0.14, satisfaction: 0.57, language: 0.13 };
}

export function buildTravelPlanInMemory(
  input: TravelPlanInput,
  preferredClinicId?: string,
  preferredHotelId?: string
): PlanResponse {
  const st = ensureState();
  const { clinics, hotels, model } = st;

  const startMs = Date.parse(input.startDate);
  const endMs = Date.parse(input.endDate);
  const durationDays =
    Number.isFinite(startMs) && Number.isFinite(endMs) && endMs > startMs
      ? Math.min(21, Math.max(2, Math.round((endMs - startMs) / 86400000)))
      : 5;

  const weights = getWeights(input.priority);
  const cityClinics = clinics.filter((c) => c.city === input.city);
  const candidateClinics = cityClinics.length ? cityClinics : clinics;
  const cityHotels = hotels.filter((h) => h.city === input.city);
  const candidateHotels = cityHotels.length ? cityHotels : hotels;

  const maxClinicPrice = Math.max(...candidateClinics.map((c) => c.base_price_eur), 1);
  const minClinicPrice = Math.min(...candidateClinics.map((c) => c.base_price_eur), 0);
  const priceSpread = Math.max(500, maxClinicPrice - minClinicPrice);

  const scoredClinics: ScoredClinic[] = candidateClinics.map((c) => {
    const specialtyMatch = c.specialty === input.treatment;
    const langMatch = c.languages.split('|').includes(input.language);

    const budgetRatio = c.base_price_eur / Math.max(600, input.budgetEur * 0.58);
    const relativeEconomy = 100 - ((c.base_price_eur - minClinicPrice) / priceSpread) * 75;
    const budgetPenalty = budgetRatio > 1.15 ? Math.min(35, (budgetRatio - 1.15) * 40) : 0;
    const priceScore = Math.max(15, Math.min(100, relativeEconomy - budgetPenalty));

    const satScore = Math.max(20, Math.min(100, ((c.satisfaction_score - 3.5) / 1.5) * 100));
    const langScore = langMatch ? 100 : 42;
    const minHotelDist = Math.min(
      ...candidateHotels.map((h) => haversineKm(c.latitude, c.longitude, h.latitude, h.longitude))
    );
    const proxScore = Math.max(20, Math.min(100, 100 - minHotelDist * 10));

    const rawScore =
      priceScore * weights.price +
      satScore * weights.satisfaction +
      langScore * weights.language +
      proxScore * weights.proximity +
      (specialtyMatch ? 12 : 0);

    const reasons: string[] = [];
    if (specialtyMatch) reasons.push(`${input.treatment} branşında uzmanlaşmış klinik`);
    if (langMatch) reasons.push(`${input.language} dilinde hasta koordinasyonu mevcut`);
    if (budgetRatio <= 1.0) {
      reasons.push(`Bütçenize uyumlu tedavi maliyeti (€${c.base_price_eur.toLocaleString('tr-TR')})`);
    }
    if (c.satisfaction_score >= 4.55) {
      reasons.push(`Yüksek memnuniyet puanı (${c.satisfaction_score.toFixed(2)}/5)`);
    }
    if (input.priority === 'Yakınlık') {
      reasons.push(`Konaklama bölgesine en yakın (${minHotelDist.toFixed(1)} km) seçeneklerden biri`);
    }
    if (!reasons.length) reasons.push(`${c.accreditation} akreditasyonlu sentetik referans merkezi`);

    return {
      ...c,
      score: Math.round(Math.min(99, Math.max(35, rawScore)) * 10) / 10,
      langMatch,
      specialtyMatch,
      reasons: reasons.slice(0, 3),
      priceBreakdown: {
        priceScore: Math.round(priceScore),
        satisfactionScore: Math.round(satScore),
        languageScore: Math.round(langScore),
        proximityScore: Math.round(proxScore),
      },
    };
  });

  scoredClinics.sort((a, b) => b.score - a.score);
  const topClinics = scoredClinics.slice(0, 3);
  const selectedClinic =
    topClinics.find((c) => c.clinic_id === preferredClinicId) || topClinics[0];

  const maxNight = Math.max(...candidateHotels.map((h) => h.nightly_price_eur), 1);
  const minNight = Math.min(...candidateHotels.map((h) => h.nightly_price_eur), 0);
  const nightSpread = Math.max(60, maxNight - minNight);

  const scoredHotels: ScoredHotel[] = candidateHotels.map((h) => {
    const dist = haversineKm(
      selectedClinic.latitude,
      selectedClinic.longitude,
      h.latitude,
      h.longitude
    );
    const stayCost = round2(h.nightly_price_eur * durationDays * (1 + 0.18 * input.companions));
    const langMatch = h.languages.split('|').includes(input.language);

    const budgetRatio = stayCost / Math.max(350, input.budgetEur * 0.34);
    const relativeEconomy = 100 - ((h.nightly_price_eur - minNight) / nightSpread) * 78;
    const budgetPenalty = budgetRatio > 1.15 ? Math.min(35, (budgetRatio - 1.15) * 35) : 0;
    const priceScore = Math.max(15, Math.min(100, relativeEconomy - budgetPenalty));
    const proxScore = Math.max(12, Math.min(100, 100 - dist * 8.2));
    const satScore = Math.max(20, Math.min(100, ((h.satisfaction_score - 3.5) / 1.5) * 100));
    const langScore = langMatch ? 100 : 48;

    const rawScore =
      priceScore * weights.price +
      proxScore * weights.proximity +
      satScore * weights.satisfaction +
      langScore * weights.language +
      (h.medical_transfer === 'Var' ? 4 : 0);

    const reasons: string[] = [];
    if (dist <= 3.5) reasons.push(`Seçili kliniğe oldukça yakın (${dist.toFixed(1)} km)`);
    if (h.medical_transfer === 'Var') reasons.push('Klinik transfer hizmeti mevcut');
    if (input.priority === 'Ekonomik fiyat' && budgetRatio <= 1.05) {
      reasons.push(`Toplam ${durationDays} gece için bütçe dostu (€${stayCost.toLocaleString('tr-TR')})`);
    }
    if (h.satisfaction_score >= 4.55) {
      reasons.push(`Yüksek konaklama memnuniyeti (${h.satisfaction_score.toFixed(2)}/5)`);
    }
    if (langMatch) reasons.push(`${input.language} konuşan resepsiyon desteği`);
    if (!reasons.length) {
      reasons.push(`${h.stars} yıldızlı, kliniğe ${dist.toFixed(1)} km mesafede konaklama`);
    }

    return {
      ...h,
      distance_km: dist,
      stay_cost_eur: stayCost,
      score: Math.round(Math.min(99, Math.max(35, rawScore)) * 10) / 10,
      langMatch,
      reasons: reasons.slice(0, 3),
    };
  });

  scoredHotels.sort((a, b) => b.score - a.score);
  const topHotels = scoredHotels.slice(0, 3);
  const selectedHotel = topHotels.find((h) => h.hotel_id === preferredHotelId) || topHotels[0];

  const countryInfo = COUNTRIES.find((c) => c.name === input.country) || COUNTRIES[0];
  const treatmentEur = round2(selectedClinic.base_price_eur);
  const hotelEur = selectedHotel.stay_cost_eur;
  const flightEur = round2(countryInfo.flightBaseEur * (1 + input.companions));
  const transferEur = round2(
    (selectedHotel.medical_transfer === 'Var' ? 85 : 135) +
      selectedHotel.distance_km * 4 +
      input.companions * 25
  );
  const foodAndOtherEur = round2(durationDays * 78 * (1 + 0.55 * input.companions));
  const totalEur = round2(treatmentEur + hotelEur + flightEur + transferEur + foodAndOtherEur);
  const mlPredictedEur = predictWithModel(model, {
    treatment_type: input.treatment,
    city: input.city,
    hotel_stars: selectedHotel.stars,
    duration_days: durationDays,
    companion_count: input.companions,
    budget_eur: input.budgetEur,
  });

  const cost: CostBreakdown = {
    treatmentEur,
    hotelEur,
    flightEur,
    transferEur,
    foodAndOtherEur,
    totalEur,
    budgetEur: input.budgetEur,
    budgetDiffEur: round2(input.budgetEur - totalEur),
    isOverBudget: totalEur > input.budgetEur,
    mlPredictedEur,
    baselineMeanEur: model.metrics.baselineMeanEur,
    durationDays,
    companions: input.companions,
  };

  const itinerary: ItineraryDay[] = [];
  const baseDate = Number.isFinite(startMs) ? new Date(startMs) : new Date();
  for (let d = 1; d <= durationDays; d++) {
    const dt = new Date(baseDate.getTime() + (d - 1) * 86400000);
    const dateStr = dt.toISOString().slice(0, 10);
    if (d === 1) {
      itinerary.push({
        day: d,
        date: dateStr,
        title: `${input.city} şehrine varış ve otele yerleşme`,
        category: 'Varış',
        description: `${input.country} uçuşunun ardından havalimanı transferi ile ${selectedHotel.name} tesisine geçiş, dinlenme ve ertesi günkü randevu hazırlığı.`,
        location: selectedHotel.name,
        tip: 'Uçuş gecikmesi ihtimaline karşı ilk güne klinik randevusu konulmamıştır.',
      });
    } else if (d === 2) {
      itinerary.push({
        day: d,
        date: dateStr,
        title: 'Klinik ön görüşme ve doktor değerlendirmesi',
        category: 'Klinik',
        description: `${selectedClinic.name} merkezinde ${input.language} koordinasyon desteğiyle kayıt, değerlendirme ve süreç planlaması.`,
        location: `${selectedClinic.name} (${selectedHotel.distance_km.toFixed(1)} km)`,
        tip: 'Geçmiş sağlık belgelerinizi ve kullandığınız ilaç listesini yanınızda bulundurun.',
      });
    } else if (d === durationDays) {
      itinerary.push({
        day: d,
        date: dateStr,
        title: 'Otelden çıkış ve dönüş yolculuğu',
        category: 'Dönüş',
        description: `Doktorun uçuş uygunluğu değerlendirmesi sonrasında ${selectedHotel.name} çıkış işlemleri ve ${input.country} dönüş uçuşu için havalimanına transfer.`,
        location: `${input.city} Havalimanı`,
        tip: 'Uçuştan en az 3 saat önce havalimanında olmanız önerilir.',
      });
    } else if (d === durationDays - 1 && durationDays >= 4) {
      itinerary.push({
        day: d,
        date: dateStr,
        title: 'Son kontrol ziyareti ve serbest zaman',
        category: 'Kontrol',
        description: `${selectedClinic.name} merkezinde kısa kapanış değerlendirmesi; ardından şehirde hafif tempolu kültürel gezi ve dinlenme.`,
        location: `${input.city} Merkezi`,
        tip: 'Uçuş öncesi ağır fiziksel aktivitelerden kaçının.',
      });
    } else if (d === 3) {
      itinerary.push({
        day: d,
        date: dateStr,
        title: `Planlanan ${input.treatment.toLowerCase()} süreçleri`,
        category: 'İşlem',
        description: `Doktor değerlendirmesi doğrultusunda planlanan ana işlemler ve ardından otele dönüş ile gözlem/dinlenme süreci.`,
        location: selectedClinic.name,
        tip: 'Refakatçi desteği ve otel-klinik transfer saatini önceden teyit edin.',
      });
    } else {
      itinerary.push({
        day: d,
        date: dateStr,
        title: 'Dinlenme ve isteğe bağlı hafif şehir turu',
        category: 'Dinlenme',
        description: `${selectedHotel.name} çevresinde sakin dinlenme zamanı, hafif yürüyüş ve gerektiğinde klinik destek hattıyla iletişim.`,
        location: input.city,
        tip: 'Yalnızca doktorunuzun uygun gördüğü aktiviteleri planlayın.',
      });
    }
  }

  const activeScenario: CostScenario = {
    id: 'active',
    label: 'Aktif Seçiminiz',
    priority: input.priority,
    clinicName: selectedClinic.name,
    hotelName: selectedHotel.name,
    hotelStars: selectedHotel.stars,
    distanceKm: selectedHotel.distance_km,
    avgSatisfaction:
      Math.round(((selectedClinic.satisfaction_score + selectedHotel.satisfaction_score) / 2) * 100) /
      100,
    treatmentEur,
    hotelEur,
    totalEur,
    mlPredictedEur,
    budgetDiffEur: cost.budgetDiffEur,
    isOverBudget: cost.isOverBudget,
  };

  const buildAlt = (
    id: 'economy' | 'comfort',
    label: string,
    priority: PriorityOption
  ): CostScenario => {
    const sortedC = [...candidateClinics].sort((a, b) =>
      id === 'economy'
        ? a.base_price_eur - b.base_price_eur
        : b.satisfaction_score - a.satisfaction_score
    );
    const altC = sortedC[0] || selectedClinic;
    const sortedH = [...candidateHotels].sort((a, b) =>
      id === 'economy'
        ? a.nightly_price_eur - b.nightly_price_eur
        : b.satisfaction_score - a.satisfaction_score
    );
    const altH = sortedH[0] || selectedHotel;
    const altDist = haversineKm(altC.latitude, altC.longitude, altH.latitude, altH.longitude);
    const altTreat = round2(altC.base_price_eur);
    const altHotel = round2(altH.nightly_price_eur * durationDays * (1 + 0.18 * input.companions));
    const altTrans = round2(
      (altH.medical_transfer === 'Var' ? 85 : 135) + altDist * 4 + input.companions * 25
    );
    const altTotal = round2(altTreat + altHotel + flightEur + altTrans + foodAndOtherEur);
    const altMl = predictWithModel(model, {
      treatment_type: input.treatment,
      city: input.city,
      hotel_stars: altH.stars,
      duration_days: durationDays,
      companion_count: input.companions,
      budget_eur: input.budgetEur,
    });
    return {
      id,
      label,
      priority,
      clinicName: altC.name,
      hotelName: altH.name,
      hotelStars: altH.stars,
      distanceKm: altDist,
      avgSatisfaction:
        Math.round(((altC.satisfaction_score + altH.satisfaction_score) / 2) * 100) / 100,
      treatmentEur: altTreat,
      hotelEur: altHotel,
      totalEur: altTotal,
      mlPredictedEur: altMl,
      budgetDiffEur: round2(input.budgetEur - altTotal),
      isOverBudget: altTotal > input.budgetEur,
    };
  };

  return {
    input,
    durationDays,
    weights,
    clinics: topClinics,
    hotels: topHotels,
    selectedClinicId: selectedClinic.clinic_id,
    selectedHotelId: selectedHotel.hotel_id,
    cost,
    itinerary,
    scenarios: [
      activeScenario,
      buildAlt('economy', 'Ekonomik Senaryo', 'Ekonomik fiyat'),
      buildAlt('comfort', 'Konfor Senaryosu', 'Memnuniyet'),
    ],
  };
}

export function predictSingleCostInMemory(payload: {
  treatment_type: string;
  city: string;
  hotel_stars: number;
  duration_days: number;
  companion_count: number;
  budget_eur: number;
}) {
  const st = ensureState();
  const predictedEur = predictWithModel(st.model, payload);
  return {
    predictedEur,
    baselineMeanEur: st.model.metrics.baselineMeanEur,
    mae: st.model.metrics.mae,
    rmse: st.model.metrics.rmse,
    r2: st.model.metrics.r2,
  };
}
