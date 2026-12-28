export type DatasetScale = 'small' | 'medium' | 'large';

export type PriorityOption = 'Ekonomik fiyat' | 'Yakınlık' | 'Memnuniyet';

export type PageId =
  | 'home'
  | 'planning'
  | 'recommendations'
  | 'costs'
  | 'itinerary'
  | 'analytics'
  | 'ml'
  | 'streaming'
  | 'quality'
  | 'admin';

export interface TravelPlanInput {
  country: string;
  treatment: string;
  city: string;
  startDate: string;
  endDate: string;
  budgetEur: number;
  language: string;
  priority: PriorityOption;
  companions: number;
}

export interface ClinicRecord {
  clinic_id: string;
  name: string;
  city: string;
  specialty: string;
  base_price_eur: number;
  satisfaction_score: number;
  languages: string;
  accreditation: string;
  latitude: number;
  longitude: number;
}

export interface ScoredClinic extends ClinicRecord {
  score: number;
  langMatch: boolean;
  specialtyMatch: boolean;
  reasons: string[];
  priceBreakdown: {
    priceScore: number;
    satisfactionScore: number;
    languageScore: number;
    proximityScore: number;
  };
}

export interface HotelRecord {
  hotel_id: string;
  name: string;
  city: string;
  stars: number;
  nightly_price_eur: number;
  satisfaction_score: number;
  languages: string;
  medical_transfer: string;
  latitude: number;
  longitude: number;
}

export interface ScoredHotel extends HotelRecord {
  distance_km: number;
  stay_cost_eur: number;
  score: number;
  langMatch: boolean;
  reasons: string[];
}

export interface CostBreakdown {
  treatmentEur: number;
  hotelEur: number;
  flightEur: number;
  transferEur: number;
  foodAndOtherEur: number;
  totalEur: number;
  budgetEur: number;
  budgetDiffEur: number;
  isOverBudget: boolean;
  mlPredictedEur: number;
  baselineMeanEur: number;
  durationDays: number;
  companions: number;
}

export interface ItineraryDay {
  day: number;
  date: string;
  title: string;
  category: 'Varış' | 'Klinik' | 'İşlem' | 'Dinlenme' | 'Kontrol' | 'Dönüş';
  description: string;
  location: string;
  tip: string;
}

export interface CostScenario {
  id: 'active' | 'economy' | 'comfort';
  label: string;
  priority: PriorityOption;
  clinicName: string;
  hotelName: string;
  hotelStars: number;
  distanceKm: number;
  avgSatisfaction: number;
  treatmentEur: number;
  hotelEur: number;
  totalEur: number;
  mlPredictedEur: number;
  budgetDiffEur: number;
  isOverBudget: boolean;
}

export interface PlanResponse {
  input: TravelPlanInput;
  durationDays: number;
  weights: {
    price: number;
    proximity: number;
    satisfaction: number;
    language: number;
  };
  clinics: ScoredClinic[];
  hotels: ScoredHotel[];
  selectedClinicId: string;
  selectedHotelId: string;
  cost: CostBreakdown;
  itinerary: ItineraryDay[];
  scenarios: CostScenario[];
}

export interface AnalyticsSummary {
  scale: DatasetScale;
  generatedAt: string;
  kpis: {
    totalPatients: number;
    totalClinics: number;
    totalHotels: number;
    avgTripCostEur: number;
    avgSatisfaction: number;
    totalTrips: number;
  };
  byCountry: { country: string; count: number; avgCost: number }[];
  byTreatment: { treatment_type: string; count: number; avgCost: number }[];
  byCity: { city: string; count: number; avgCost: number }[];
  bySeason: { season: string; count: number }[];
  byExpenseCategory: { category: string; totalEur: number; avgEur: number; sharePct: number }[];
  flightDelays: { bucket: string; count: number; avgDelay: number }[];
  insights: {
    country: string;
    treatment: string;
    city: string;
    season: string;
    expense: string;
    delay: string;
  };
}

export interface MlSamplePoint {
  tripId: string;
  actual: number;
  predicted: number;
  treatment: string;
  city: string;
}

export interface MlMetrics {
  model: string;
  trainCount: number;
  testCount: number;
  mae: number;
  rmse: number;
  r2: number;
  baselineMeanEur: number;
  baselineMae: number;
  baselineRmse: number;
  maeImprovementPct: number;
  rmseImprovementPct: number;
  featureImportance: { feature: string; weight: number }[];
  samples: MlSamplePoint[];
}

export interface StreamEvent {
  event_id: string;
  event_time: string;
  event_type: string;
  flight_id: string;
  trip_id: string;
  destination_city: string;
  delay_minutes: number;
  severity: 'Kritik' | 'Uyarı' | 'Normal';
  note: string;
  appointment_date?: string;
  appointment_time?: string;
  clinic_id?: string;
  batch_file: string;
}

export interface StreamingResponse {
  totalBatches: number;
  totalEvents: number;
  criticalCount: number;
  warningCount: number;
  normalCount: number;
  avgDelayMinutes: number;
  latestBatchFile: string;
  events: StreamEvent[];
  byCityDelay: { city: string; avgDelay: number; critical: number }[];
}

export interface QualityIssue {
  table: string;
  issueType: string;
  recordId: string;
  detail: string;
  resolution: string;
}

export interface TableQuality {
  table: string;
  bronzeCount: number;
  silverCount: number;
  removedCount: number;
  duplicatesRemoved: number;
  invalidRemoved: number;
  missingRemoved: number;
  completenessPct: number;
}

export interface DataQualityReport {
  scale: DatasetScale;
  generatedAt: string;
  durationMs: number;
  totals: {
    bronzeRecords: number;
    silverRecords: number;
    removedRecords: number;
    goldSummaryTables: number;
  };
  tables: TableQuality[];
  issues: QualityIssue[];
  samples: {
    bronzePatients: Record<string, string | number>[];
    silverPatients: Record<string, string | number>[];
    goldByCity: Record<string, string | number>[];
  };
}

export interface BootstrapResponse {
  meta: {
    academicNotice: string;
    countries: { name: string; defaultLanguage: string; flightBaseEur: number }[];
    cities: string[];
    treatments: { name: string; minPrice: number; maxPrice: number; minDays: number; maxDays: number }[];
    languages: string[];
    priorities: PriorityOption[];
    scale: DatasetScale;
  };
  analytics: AnalyticsSummary;
  mlMetrics: MlMetrics;
  quality: DataQualityReport;
  streaming: StreamingResponse;
}
