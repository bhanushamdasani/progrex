# Sleep, Recovery & Readiness Engine Specification

## Biphasic (Split-Sleep) Analysis
- **Primary Challenge:** Waking at 3:00 AM truncates nocturnal sleep if bedtime is 11:00 PM (4.0h).
- **Evidence (SRC-16, SRC-17, SRC-18):** Adults require **≥7.0 hours/24h** to preserve fat-free mass during a calorie deficit and maintain strength.
- **Engine Logic:**
  - `totalSleepHours = nightSleepHours + morningSleepHours + napHours`
  - **Sleep Debt:** `max(0, 7.5 - 7DayAvgSleepHours)` (labeled clearly as an *estimate*, not a medical measurement).
  - **Sleep Score (0–100):** Weighted from total duration (60%), subjective quality 1–5 (25%), and bedtime/wake consistency (15%).

## Estimated Readiness Score (0–100)
*Disclaimer: Computed from user-logged sleep, soreness, joint pain, and recent training load. Does not measure HRV or central nervous system physiology.*
- **Inputs:**
  - Total sleep (last 24h & 3-day avg)
  - Subjective energy on waking (1–5)
  - Muscle soreness (1–5)
  - Knee & Elbow discomfort (0–10)
  - Consecutive high-intensity training days
- **Decision Rules:**
  - **75–100 (Optimal):** Proceed with planned strength/hypertrophy & progression.
  - **55–74 (Moderate):** Proceed, cap RIR at 2–3, avoid pushing PRs.
  - **<55 or Sleep <5.5h or Joint Pain ≥5/10 (Low Readiness):** Recommend reducing working sets by 30–40%, swapping high-stress exercises for joint-friendly alternatives, or converting to Zone 2 walk + mobility. Never prescribe extra exercise as punishment.
