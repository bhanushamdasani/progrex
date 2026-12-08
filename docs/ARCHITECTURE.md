# System Architecture & Data Model

## Tech Stack
- **Frontend:** React 18 + TypeScript + Vite
- **Styling & Design System:** Tailwind CSS v3 + custom CSS variables for Light/Dark themes, Apple Fitness-inspired rings, Hevy-style workout logger, MacroFactor-style nutrition trends.
- **Charts:** Recharts (responsive 7d/30d/90d/6m/1y charts)
- **Icons:** Lucide React + custom SVG anatomical/exercise illustrations
- **Local-First Persistence & Offline:** IndexedDB (`idb`) + `localStorage` fallback + Service Worker (`vite-plugin-pwa` / Workbox) + Web App Manifest (`manifest.webmanifest`)
- **Optional Cloud Sync:** Supabase client adapter (ready when `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` are provided), with full PostgreSQL + Row Level Security (RLS) schema in `docs/supabase_schema.sql`.
- **AI Coach:** Context-aware deterministic coaching engine with citations from the Research Library + optional server-proxied LLM endpoint (`/api/coach`) with graceful offline fallback.

## Core Data Entities
1. `UserProfile`: demographics, weight, height, experience, equipment[], injuries (knee/elbow severity), sleepSchedule, studyTargetHours, calorieOverride, macroOverrides.
2. `WorkoutPlan` & `WorkoutSession`: 7-day template + logged active/completed sessions (exercises, sets, weight, reps, RIR, painFlag, restSeconds, duration, totalVolume, PRs).
3. `Exercise`: id, name, category, primaryMuscle, secondaryMuscles, equipment, difficulty, jointFriendly (knee/elbow flags), instructions (setup, movement, breathing, mistakes), progressions, regressions, substitutions, svgDiagramId.
4. `FoodItem` & `MealLog`: id, name, servingSize, servingUnit, state (`raw_dry` | `cooked_prepared`), kcal, protein, carbs, fat, fibre, source (`IFCT 2017` | `USDA`), costINR.
5. `RoutineBlock` & `StudySession`: id, title, category (`prayer` | `sleep` | `study` | `gym` | `meal` | `commitment` | `leisure` | `walk`), startTime, endTime, completed, subject, focusMinutes.
6. `SleepLog` & `ReadinessCheck`: date, nightBedtime, nightWake, secondSleepMinutes, napMinutes, quality, energy, soreness, kneePain, elbowPain, caffeineCutoffMet.
7. `WeightLog` & `MeasurementLog`: date, weightKg, steps, waistCm, hipCm, chestCm, thighCm, armCm.
8. `ResearchSource`: id, title, authors, journal, year, doi, url, category, evidenceGrade, summary, practicalTakeaway, limitations.
