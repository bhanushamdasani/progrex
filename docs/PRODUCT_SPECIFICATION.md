# Product Specification & Implementation Plan

## Product Vision
**AetherFit OS** is a local-first, offline-capable Personal Fitness, Fat Loss, Nutrition, Study & Recovery Operating System built as an installable Progressive Web App (PWA).

## Pages & Navigation
1. **Dashboard**: Apple Fitness-inspired 4-ring daily tracker (Training, Movement, Nutrition, Sleep & Recovery), time-aware greeting, readiness banner, adaptive day recommendation, next scheduled activity, quick weight/steps/water actions.
2. **Workout Planner & Circuit Engine**: 7-day structured plan, circuit mode (antagonist/upper-lower/machine/core circuits), joint-friendly swapper, volume-per-muscle breakdown.
3. **Active Workout**: Hevy-style live session logger with warm-up/working/drop sets, weight/reps/RIR, auto rest timer, instant exercise substitution, immediate IndexedDB persistence, post-workout PR & volume summary.
4. **Exercise Library**: Searchable & filterable database (muscle, equipment, difficulty, joint-friendly) with anatomical SVG visual diagrams, cues, common mistakes, and substitutions.
5. **Diet & Meal Tracker**: MacroFactor-inspired calorie/macro targets, Indian vegetarian food database (IFCT 2017 / USDA, raw/dry vs cooked), meal builder, saved meals, water & fibre tracking, budget & grocery list, overeating recovery guidance.
6. **Routine & Study Planner**: Visual time-block schedule (3 AM wake, prayer, split sleep, 6h study, 4 PM gym, 6:30–8 PM commitment, 10–11 PM leisure), drag/shift rescheduling, conflict detection, Pomodoro/Deep Work study timer, subject tracking, fatigue-aware adaptation.
7. **Sleep & Recovery**: Biphasic/split-sleep tracker, sleep debt & readiness estimates, caffeine cutoff tracker, joint pain & soreness check-in.
8. **Analytics & Transformation**: Weight & 7-day moving average chart, circumference trends, strength progression, 7d/30d/90d/6m/1y timeframes, automated weekly review, adaptive calorie/training recommendations.
9. **Research Library**: Searchable evidence database with verified DOIs/URLs, Grade A–D ratings, and conflicting-evidence notes.
10. **AI Fitness Coach**: Context-aware coaching assistant powered by all logged user data + Research Library (works 100% offline deterministically; optional server-side LLM hook).
11. **Profile & Settings**: Onboarding wizard + full profile editor, data export/import JSON backup, theme toggle (Dark/Light), PWA install prompt.
