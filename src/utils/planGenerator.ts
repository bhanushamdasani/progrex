import { UserProfile, WorkoutDayPlan } from '../types';
import { DEFAULT_WORKOUT_PLAN } from '../data/defaultData';

/**
 * Generates a scientifically structured 7-day Workout Plan tailored to:
 * - Training Mode: 'gym' | 'home' | 'mix'
 * - Available Home Equipment: bodyweight, dumbbells, bands, pullup_bar, chair_bench
 * - Movement-plane diversity (horizontal/vertical push & pull, bilateral & unilateral legs, posture, core, Zone 2 & HIIT)
 */
export function generateWorkoutPlanForProfile(profile: UserProfile): WorkoutDayPlan[] {
  if (profile.trainingMode === 'gym') {
    return DEFAULT_WORKOUT_PLAN;
  }

  const hasDB = profile.homeEquipment.includes('dumbbells');
  const hasBands = profile.homeEquipment.includes('bands');
  const hasPullup = profile.homeEquipment.includes('pullup_bar');
  const hasChair = profile.homeEquipment.includes('chair_bench');

  // Equipment-aware movement-plane selection
  const horizPushEx = hasDB ? 'db-neutral-press' : hasBands ? 'home-band-chest-press' : 'home-pushup';
  const upperPushEx = hasChair ? 'home-decline-pushup' : hasDB ? 'db-neutral-press' : 'home-pushup';
  const vertPushEx = hasDB ? 'db-lateral-raise' : 'home-pike-pushup';

  const vertPullEx = hasPullup ? 'home-doorway-pullup' : hasBands ? 'home-band-row' : 'home-towel-row';
  const horizPullEx = hasDB ? 'db-row' : hasBands ? 'home-band-row' : 'home-towel-row';

  const tricepEx = hasChair ? 'home-bench-dip' : 'home-pushup';
  const bicepEx = hasDB ? 'db-hammer-curl' : 'home-biceps-curl';

  const quadBilateralEx = 'home-half-squat';
  const quadUnilateralEx = hasChair ? 'home-bulgarian-split-squat' : 'home-reverse-lunge';
  const hingeEx = hasDB ? 'db-rdl' : 'home-hip-extension';
  const posteriorIsoEx = 'home-single-leg-bridge';
  const carryOrCoreEx = hasDB ? 'db-farmers-walk' : 'dead-bug-plank';

  const gearLabel = [
    hasDB ? 'Dumbbells' : null,
    hasBands ? 'Bands' : null,
    hasPullup ? 'Pull-Up Bar' : null,
    hasChair ? 'Chair/Bench' : null
  ]
    .filter(Boolean)
    .join(' + ') || 'Bodyweight';

  const homePlan: WorkoutDayPlan[] = [
    {
      dayIndex: 0,
      dayName: 'Monday',
      title: `Home Upper Strength — Push/Pull & Vertical Press (${gearLabel})`,
      focus: 'Chest, Lats, Shoulders, Posture & Home HIIT',
      isRecoveryDay: false,
      estimatedDurationMin: 50,
      warmUp: '3 min brisk step cardio + 10 shoulder circles + 1 light warm-up set of Push-Ups.',
      cardioPrescription: 'HOME HIIT: 8× (30s Low-Impact Mountain Climbers / 30s Rest) + 5m easy step cooldown.',
      cooldown: '3 min chest & lat stretch.',
      notes: 'Pairs horizontal chest press with vertical/lat pulling, then adds vertical shoulder pressing and scapular posture work.',
      blocks: [
        {
          id: 'h-mon-1',
          title: 'Phase 1: Horizontal Push / Vertical Pull Pair (75s rest)',
          mode: 'circuit',
          restSeconds: 75,
          exercises: [
            { exerciseId: horizPushEx, sets: 4, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: vertPullEx, sets: 4, repRange: [8, 15], targetRIR: 2 }
          ]
        },
        {
          id: 'h-mon-2',
          title: 'Phase 2: Vertical Shoulders, Posture & Arms (3 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: vertPushEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: 'home-superman-ytw', sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: bicepEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 }
          ]
        },
        {
          id: 'h-mon-3',
          title: 'Phase 3: Home HIIT Finisher',
          mode: 'straight',
          restSeconds: 30,
          exercises: [{ exerciseId: 'home-mountain-climber', sets: 8, repRange: [30, 30], targetRIR: 2 }]
        }
      ]
    },
    {
      dayIndex: 1,
      dayName: 'Tuesday',
      title: 'Home Lower Strength — Squat, Hinge & Unilateral Glutes',
      focus: 'Quads, Hamstrings, Glutes, Calves & Core',
      isRecoveryDay: false,
      estimatedDurationMin: 48,
      warmUp: '3 min step cardio + 12 glute bridges + 10 ankle circles.',
      cardioPrescription: '15 min brisk Back-and-Forth Step Cardio (Zone 2 zero-impact fat burn).',
      cooldown: '4 min hamstring & calf stretch.',
      notes: 'Balances knee-safe squats with hip hinges and single-leg glute bridges to build lower-body strength evenly.',
      blocks: [
        {
          id: 'h-tue-1',
          title: 'Phase 1: Knee-Safe Squat & Hip Hinge Pair (75s rest)',
          mode: 'circuit',
          restSeconds: 75,
          exercises: [
            { exerciseId: quadBilateralEx, sets: 4, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: hingeEx, sets: 4, repRange: [12, 15], targetRIR: 2 }
          ]
        },
        {
          id: 'h-tue-2',
          title: 'Phase 2: Unilateral Posterior, Calves & Conditioning (3 Rounds)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: posteriorIsoEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: 'home-calf-raise', sets: 4, repRange: [15, 20], targetRIR: 2 },
            { exerciseId: carryOrCoreEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'home-step-cardio', sets: 1, repRange: [15, 20], targetRIR: 3 }
          ]
        }
      ]
    },
    {
      dayIndex: 2,
      dayName: 'Wednesday',
      title: 'Home Fat-Loss HIIT + Core & Joint Mobility',
      focus: 'VO2max, Core Stability & Recovery',
      isRecoveryDay: false,
      estimatedDurationMin: 40,
      warmUp: '3 min gentle marching.',
      cardioPrescription: '8× Mountain Climber Intervals + 15m Zone 2 Step Cardio.',
      cooldown: '10 min Joint Mobility Flow.',
      notes: 'Mid-week metabolic conditioning + core bracing + posture reset with zero heavy joint wear.',
      blocks: [
        {
          id: 'h-wed-1',
          title: 'Phase 1: Conditioning, Core & Mobility',
          mode: 'circuit',
          restSeconds: 30,
          exercises: [
            { exerciseId: 'home-mountain-climber', sets: 8, repRange: [30, 30], targetRIR: 2 },
            { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 },
            { exerciseId: 'home-step-cardio', sets: 1, repRange: [15, 20], targetRIR: 3 },
            { exerciseId: 'joint-mobility-flow', sets: 2, repRange: [8, 10], targetRIR: 4 }
          ]
        }
      ]
    },
    {
      dayIndex: 3,
      dayName: 'Thursday',
      title: 'Home Upper Hypertrophy — Decline Push, Rows & Arms',
      focus: 'Upper Chest, Mid-Back, Shoulders & Arms',
      isRecoveryDay: false,
      estimatedDurationMin: 50,
      warmUp: '3 min arm circles + 1 light Push-Up set.',
      cardioPrescription: '12 min brisk Step Cardio after circuits.',
      cooldown: '3 min upper-body stretch.',
      notes: 'Uses different angles than Monday (decline/incline push + horizontal row + triceps dips + biceps) for complete hypertrophy.',
      blocks: [
        {
          id: 'h-thu-1',
          title: 'Upper Hypertrophy Circuit (3–4 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: upperPushEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: horizPullEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: vertPushEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: tricepEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: bicepEx, sets: 3, repRange: [12, 15], targetRIR: 2 }
          ]
        }
      ]
    },
    {
      dayIndex: 4,
      dayName: 'Friday',
      title: 'Home Unilateral Lower + Posterior Posture & HIIT',
      focus: 'Single-Leg Quads, Glutes, Mid-Back & HIIT',
      isRecoveryDay: false,
      estimatedDurationMin: 50,
      warmUp: '3 min step cardio + 10 glute bridges.',
      cardioPrescription: '8× Mountain Climbers (30s/30s) finisher.',
      cooldown: '4 min lower-body stretch.',
      notes: 'Targets unilateral leg strength (split squats/reverse lunges) to fix left-right imbalances + upper-back posture.',
      blocks: [
        {
          id: 'h-fri-1',
          title: 'Unilateral Lower & Antagonist Circuit (3 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: quadUnilateralEx, sets: 3, repRange: [10, 12], targetRIR: 2 },
            { exerciseId: posteriorIsoEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: horizPullEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'home-superman-ytw', sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'home-calf-raise', sets: 3, repRange: [15, 20], targetRIR: 2 },
            { exerciseId: 'home-mountain-climber', sets: 8, repRange: [30, 30], targetRIR: 2 }
          ]
        }
      ]
    },
    {
      dayIndex: 5,
      dayName: 'Saturday',
      title: 'Home Full-Body Metabolic Gauntlet + Zone 2',
      focus: 'Full-Body Stamina & Fat Oxidation',
      isRecoveryDay: false,
      estimatedDurationMin: 55,
      warmUp: '3 min dynamic mobility.',
      cardioPrescription: '20 min brisk Home Step Cardio or Outdoor Walk.',
      cooldown: '5 min mobility flow.',
      notes: 'Full-body density circuit hitting push, pull, unilateral legs, core, and Zone 2 endurance before Sunday rest.',
      blocks: [
        {
          id: 'h-sat-1',
          title: '6-Station Home Gauntlet (3 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: horizPushEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: vertPullEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: quadUnilateralEx, sets: 3, repRange: [10, 12], targetRIR: 2 },
            { exerciseId: hingeEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 },
            { exerciseId: 'home-step-cardio', sets: 1, repRange: [20, 20], targetRIR: 3 }
          ]
        }
      ]
    },
    DEFAULT_WORKOUT_PLAN[6]
  ];

  if (profile.trainingMode === 'home') {
    return homePlan;
  }

  // 'mix' mode: Scientific Hybrid Split
  // Mon/Tue/Thu = Commercial Gym heavy mechanical tension & machines
  // Wed/Fri/Sat = Home unilateral legs, posture, core, HIIT & Zone 2 conditioning
  return [
    {
      ...DEFAULT_WORKOUT_PLAN[0],
      title: `Gym Day 1 — ${DEFAULT_WORKOUT_PLAN[0].title}`,
      notes: `Hybrid Gym Heavy Upper: ${DEFAULT_WORKOUT_PLAN[0].notes}`
    },
    {
      ...DEFAULT_WORKOUT_PLAN[1],
      title: `Gym Day 2 — ${DEFAULT_WORKOUT_PLAN[1].title}`,
      notes: `Hybrid Gym Bilateral Lower: ${DEFAULT_WORKOUT_PLAN[1].notes}`
    },
    {
      ...homePlan[2],
      title: 'Home Day 3 — HIIT, Core Stability & Joint Mobility'
    },
    {
      ...DEFAULT_WORKOUT_PLAN[3],
      title: `Gym Day 4 — ${DEFAULT_WORKOUT_PLAN[3].title}`,
      notes: `Hybrid Gym Upper Hypertrophy: ${DEFAULT_WORKOUT_PLAN[3].notes}`
    },
    {
      ...homePlan[4],
      title: `Home Day 5 — Unilateral Lower, Posture & HIIT (${gearLabel})`
    },
    {
      ...homePlan[5],
      title: `Home Day 6 — Full-Body Metabolic Gauntlet & Zone 2`
    },
    DEFAULT_WORKOUT_PLAN[6]
  ];
}
