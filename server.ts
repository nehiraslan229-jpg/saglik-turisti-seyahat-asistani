import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import {
  ACADEMIC_NOTICE,
  buildTravelPlan,
  CITIES,
  COUNTRIES,
  ingestNewEventBatch,
  LANGUAGES,
  loadOrBuildState,
  predictSingleCost,
  PRIORITIES,
  runPipeline,
  TREATMENTS,
} from './server/pipeline.ts';
import type { BootstrapResponse, DatasetScale, PriorityOption, TravelPlanInput } from './src/types.ts';

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Ensure initial real Bronze/Silver/Gold data exists at server boot
  loadOrBuildState();

  app.get('/api/bootstrap', (_req, res) => {
    const state = loadOrBuildState();
    const payload: BootstrapResponse = {
      meta: {
        academicNotice: ACADEMIC_NOTICE,
        countries: COUNTRIES,
        cities: CITIES,
        treatments: TREATMENTS,
        languages: LANGUAGES,
        priorities: PRIORITIES,
        scale: state.analytics.scale,
      },
      analytics: state.analytics,
      mlMetrics: state.mlMetrics,
      quality: state.quality,
      streaming: state.streaming,
    };
    res.json(payload);
  });

  app.post('/api/plan', (req, res) => {
    const body = req.body || {};
    const validPriority: PriorityOption = PRIORITIES.includes(body.priority)
      ? body.priority
      : 'Memnuniyet';
    const input: TravelPlanInput = {
      country: COUNTRIES.some((c) => c.name === body.country) ? body.country : COUNTRIES[0].name,
      treatment: TREATMENTS.some((t) => t.name === body.treatment)
        ? body.treatment
        : TREATMENTS[0].name,
      city: CITIES.includes(body.city) ? body.city : CITIES[0],
      startDate: typeof body.startDate === 'string' && body.startDate ? body.startDate : '2027-03-10',
      endDate: typeof body.endDate === 'string' && body.endDate ? body.endDate : '2027-03-15',
      budgetEur: Math.min(35000, Math.max(1000, Number(body.budgetEur) || 5500)),
      language: LANGUAGES.includes(body.language) ? body.language : LANGUAGES[0],
      priority: validPriority,
      companions: Math.min(3, Math.max(0, Math.floor(Number(body.companions) || 0))),
    };
    const plan = buildTravelPlan(
      input,
      typeof body.selectedClinicId === 'string' ? body.selectedClinicId : undefined,
      typeof body.selectedHotelId === 'string' ? body.selectedHotelId : undefined
    );
    res.json(plan);
  });

  app.post('/api/ml/predict', (req, res) => {
    const body = req.body || {};
    const prediction = predictSingleCost({
      treatment_type: TREATMENTS.some((t) => t.name === body.treatment_type)
        ? body.treatment_type
        : TREATMENTS[0].name,
      city: CITIES.includes(body.city) ? body.city : CITIES[0],
      hotel_stars: Math.min(5, Math.max(3, Math.floor(Number(body.hotel_stars) || 4))),
      duration_days: Math.min(21, Math.max(2, Math.floor(Number(body.duration_days) || 5))),
      companion_count: Math.min(3, Math.max(0, Math.floor(Number(body.companion_count) || 0))),
      budget_eur: Math.min(35000, Math.max(1000, Number(body.budget_eur) || 5500)),
    });
    res.json(prediction);
  });

  app.post('/api/streaming/ingest', (_req, res) => {
    const streaming = ingestNewEventBatch();
    res.json(streaming);
  });

  app.post('/api/admin/regenerate', (req, res) => {
    const rawScale = req.body?.scale;
    const scale: DatasetScale =
      rawScale === 'medium' || rawScale === 'large' ? rawScale : 'small';
    const state = runPipeline(scale, true);
    res.json({
      scale,
      ...state,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sağlık Turisti Seyahat Asistanı http://localhost:${PORT} adresinde çalışıyor.`);
  });
}

startServer().catch((err) => {
  console.error('Sunucu başlatılamadı:', err);
  process.exit(1);
});
