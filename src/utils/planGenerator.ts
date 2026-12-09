import { UserProfile, WorkoutDayPlan } from '../types';
import { DEFAULT_WORKOUT_PLAN } from '../data/defaultData';

export const GYM_TO_HOME_EQUIVALENCE: Record<string, string> = {
  'chest-press-machine': 'home-pushup',
  'cable-chest-press': 'home-band-chest-press',
  'lat-pulldown': 'home-doorway-pullup',
  'seated-cable-row': 'home-band-row',
  'assisted-pullup': 'home-doorway-pullup',
  'shoulder-press-machine': 'home-pike-pushup',
  'cable-face-pull': 'home-superman-ytw',
  'cable-rope-pushdown': 'home-bench-dip',
  'leg-press': 'home-bulgarian-split-squat',
  'seated-leg-curl': 'home-single-leg-bridge',
  'leg-extension': 'home-reverse-lunge',
  'standing-calf-raise': 'home-calf-raise',
  'ab-coaster': 'dead-bug-plank',
  'incline-treadmill-walk': 'home-step-cardio',
  'stationary-cycle': 'home-step-cardio',
  'hiit-stationary-cycle': 'home-mountain-climber',
  'hiit-incline-treadmill': 'home-mountain-climber'
};

/**
 * 1-tap "Switch Today to Home" override: maps every Gym machine/cable exercise
 * in a day's plan to its verified Home equivalent without breaking weekly muscle volume.
 */
export function switchDayToHome(day: WorkoutDayPlan, profile: UserProfile): WorkoutDayPlan {
  const hasDB = profile.homeEquipment.includes('dumbbells');
  const hasPullup = profile.homeEquipment.includes('pullup_bar');
  const hasBands = profile.homeEquipment.includes('bands');
  const hasChair = profile.homeEquipment.includes('chair_bench');

  const resolveHomeId = (id: string): string => {
    if (id === 'chest-press-machine' && hasDB) return 'db-neutral-press';
    if (id === 'cable-chest-press' && !hasBands) return 'home-pushup';
    if ((id === 'lat-pulldown' || id === 'assisted-pullup') && !hasPullup) {
      return hasBands ? 'home-band-row' : 'home-towel-row';
    }
    if (id === 'seated-cable-row' && !hasBands) return hasDB ? 'db-row' : 'home-towel-row';
    if (id === 'leg-press' && !hasChair) return 'home-reverse-lunge';
    if (id === 'cable-rope-pushdown' && !hasChair) return 'home-pushup';
    return GYM_TO_HOME_EQUIVALENCE[id] ?? id;
  };

  return {
    ...day,
    title: day.title.includes('(Home Override)') ? day.title : `${day.title} (Home Override)`,
    blocks: day.blocks.map((b) => ({
      ...b,
      exercises: b.exercises.map((ex) => ({
        ...ex,
        exerciseId: resolveHomeId(ex.exerciseId)
      }))
    }))
  };
}

/**
 * Generates a scientifically structured 7-day Workout Plan tailored to:
 * - Training Mode: 'gym' | 'home' | 'mix'
 * - Available Home Equipment: bodyweight, dumbbells, bands, pullup_bar, chair_bench
 * - Session Duration: 60–75 min (1 to 1.25 hr) across Mon–Sat with warm-up, strength, accessories, HIIT/Zone 2 & cooldown
 */
export function generateWorkoutPlanForProfile(profile: UserProfile): WorkoutDayPlan[] {
  if (profile.trainingMode === 'gym') {
    return DEFAULT_WORKOUT_PLAN;
  }

  const hasDB = profile.homeEquipment.includes('dumbbells');
  const hasBands = profile.homeEquipment.includes('bands');
  const hasPullup = profile.homeEquipment.includes('pullup_bar');
  const hasChair = profile.homeEquipment.includes('chair_bench');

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

  const gearLabel =
    [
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
      estimatedDurationMin: 68,
      warmUp: '6 min brisk step cardio + shoulder circles + 1 light warm-up set of Push-Ups.',
      cardioPrescription: 'HOME HIIT: 10× (30s Low-Impact Mountain Climbers / 30s Rest) + 12m Zone 2 step cardio.',
      cooldown: '5 min chest, lat & shoulder stretch.',
      notes: '1h 08m full session: heavy push/pull strength, vertical shoulders, scapular posture, arms/core, and HIIT + Zone 2.',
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
          title: 'Phase 2: Vertical Shoulders, Posture & Arms (3 Rounds, 60s rest)',
          mode: 'circuit',
          restSeconds: 60,
          exercises: [
            { exerciseId: vertPushEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: 'home-superman-ytw', sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: bicepEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 }
          ]
        },
        {
          id: 'h-mon-3',
          title: 'Phase 3: Home HIIT (10 Rounds) + 12m Zone 2 Finisher',
          mode: 'straight',
          restSeconds: 30,
          exercises: [
            { exerciseId: 'home-mountain-climber', sets: 10, repRange: [30, 30], targetRIR: 2 },
            { exerciseId: 'home-step-cardio', sets: 1, repRange: [12, 15], targetRIR: 3 }
          ]
        }
      ]
    },
    {
      dayIndex: 1,
      dayName: 'Tuesday',
      title: 'Home Lower Strength — Squat, Hinge & Unilateral Glutes',
      focus: 'Quads, Hamstrings, Glutes, Calves & Core',
      isRecoveryDay: false,
      estimatedDurationMin: 68,
      warmUp: '6 min step cardio + 15 glute bridges + ankle & hip mobility.',
      cardioPrescription: '20 min brisk Back-and-Forth Step Cardio (Zone 2 zero-impact fat burn).',
      cooldown: '5 min hamstring, quad & calf stretch.',
      notes: '1h 08m lower session balancing knee-safe squats, hip hinges, single-leg glute bridges, calves, core & 20m Zone 2.',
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
          title: 'Phase 2: Unilateral Posterior, Calves & Core (4 Rounds, 60s rest)',
          mode: 'circuit',
          restSeconds: 60,
          exercises: [
            { exerciseId: posteriorIsoEx, sets: 4, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: 'home-calf-raise', sets: 4, repRange: [15, 20], targetRIR: 2 },
            { exerciseId: carryOrCoreEx, sets: 4, repRange: [12, 15], targetRIR: 2 }
          ]
        },
        {
          id: 'h-tue-3',
          title: 'Phase 3: 20-Min Zone 2 Step Cardio',
          mode: 'straight',
          restSeconds: 0,
          exercises: [{ exerciseId: 'home-step-cardio', sets: 1, repRange: [20, 20], targetRIR: 3 }]
        }
      ]
    },
    {
      dayIndex: 2,
      dayName: 'Wednesday',
      title: 'Home Conditioning: Posture/Core + HIIT + 20m Zone 2',
      focus: 'VO2max, Core Stability, Posture & Mobility',
      isRecoveryDay: false,
      estimatedDurationMin: 60,
      warmUp: '5 min gentle marching & thoracic rotations.',
      cardioPrescription: '10× Mountain Climber Intervals + 20m Zone 2 Step Cardio.',
      cooldown: '10 min Joint Mobility Flow.',
      notes: '60-minute mid-week conditioning engine: posture & core circuit, 10m HIIT, 20m Zone 2 & full mobility flow.',
      blocks: [
        {
          id: 'h-wed-1',
          title: 'Phase 1: Posture & Core Stability Circuit (4 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: 'home-superman-ytw', sets: 4, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'dead-bug-plank', sets: 4, repRange: [10, 12], targetRIR: 2 }
          ]
        },
        {
          id: 'h-wed-2',
          title: 'Phase 2: 10-Round HIIT + 20m Zone 2 Stamina',
          mode: 'straight',
          restSeconds: 30,
          exercises: [
            { exerciseId: 'home-mountain-climber', sets: 10, repRange: [30, 30], targetRIR: 2 },
            { exerciseId: 'home-step-cardio', sets: 1, repRange: [20, 20], targetRIR: 3 }
          ]
        },
        {
          id: 'h-wed-3',
          title: 'Phase 3: 10-Min Joint Mobility Flow',
          mode: 'straight',
          restSeconds: 30,
          exercises: [{ exerciseId: 'joint-mobility-flow', sets: 2, repRange: [8, 10], targetRIR: 4 }]
        }
      ]
    },
    {
      dayIndex: 3,
      dayName: 'Thursday',
      title: 'Home Upper Hypertrophy — Decline Push, Rows & Arms',
      focus: 'Upper Chest, Mid-Back, Shoulders, Arms & HIIT',
      isRecoveryDay: false,
      estimatedDurationMin: 68,
      warmUp: '6 min step cardio + arm circles + 1 light Push-Up set.',
      cardioPrescription: '10× HIIT Mountain Climbers + 12 min Zone 2 Step Cardio.',
      cooldown: '5 min upper-body stretch.',
      notes: '1h 08m hypertrophy session hitting different angles than Monday + arm superset + HIIT/Zone 2 finisher.',
      blocks: [
        {
          id: 'h-thu-1',
          title: 'Phase 1: Upper Hypertrophy Circuit (4 Rounds, 60s rest)',
          mode: 'circuit',
          restSeconds: 60,
          exercises: [
            { exerciseId: upperPushEx, sets: 4, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: horizPullEx, sets: 4, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: vertPushEx, sets: 4, repRange: [10, 15], targetRIR: 2 }
          ]
        },
        {
          id: 'h-thu-2',
          title: 'Phase 2: Arms & Core Density (3 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: tricepEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: bicepEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 }
          ]
        },
        {
          id: 'h-thu-3',
          title: 'Phase 3: 10-Round HIIT + 12m Zone 2 Step Cardio',
          mode: 'straight',
          restSeconds: 30,
          exercises: [
            { exerciseId: 'home-mountain-climber', sets: 10, repRange: [30, 30], targetRIR: 2 },
            { exerciseId: 'home-step-cardio', sets: 1, repRange: [12, 15], targetRIR: 3 }
          ]
        }
      ]
    },
    {
      dayIndex: 4,
      dayName: 'Friday',
      title: 'Home Unilateral Lower + Posterior Posture & HIIT',
      focus: 'Single-Leg Quads, Glutes, Mid-Back, Calves & HIIT',
      isRecoveryDay: false,
      estimatedDurationMin: 70,
      warmUp: '6 min step cardio + 12 glute bridges + hip openers.',
      cardioPrescription: '10× Mountain Climbers (30s/30s) + 15m Zone 2 Step Cardio.',
      cooldown: '5 min lower-body stretch.',
      notes: '1h 10m unilateral leg & posterior session fixing left-right imbalances + posture & conditioning.',
      blocks: [
        {
          id: 'h-fri-1',
          title: 'Phase 1: Unilateral Lower Pair (4 Rounds, 75s rest)',
          mode: 'circuit',
          restSeconds: 75,
          exercises: [
            { exerciseId: quadUnilateralEx, sets: 4, repRange: [10, 12], targetRIR: 2 },
            { exerciseId: posteriorIsoEx, sets: 4, repRange: [12, 15], targetRIR: 2 }
          ]
        },
        {
          id: 'h-fri-2',
          title: 'Phase 2: Mid-Back, Posture & Calves (3 Rounds, 60s rest)',
          mode: 'circuit',
          restSeconds: 60,
          exercises: [
            { exerciseId: horizPullEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'home-superman-ytw', sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'home-calf-raise', sets: 3, repRange: [15, 20], targetRIR: 2 }
          ]
        },
        {
          id: 'h-fri-3',
          title: 'Phase 3: 10-Round HIIT + 15m Zone 2 Step Cardio',
          mode: 'straight',
          restSeconds: 30,
          exercises: [
            { exerciseId: 'home-mountain-climber', sets: 10, repRange: [30, 30], targetRIR: 2 },
            { exerciseId: 'home-step-cardio', sets: 1, repRange: [15, 15], targetRIR: 3 }
          ]
        }
      ]
    },
    {
      dayIndex: 5,
      dayName: 'Saturday',
      title: 'Home Full-Body Metabolic Gauntlet + 25m Zone 2',
      focus: 'Full-Body Stamina & Fat Oxidation',
      isRecoveryDay: false,
      estimatedDurationMin: 75,
      warmUp: '6 min dynamic mobility & light squats.',
      cardioPrescription: '25 min brisk Home Step Cardio or Outdoor Walk.',
      cooldown: '5 min mobility flow.',
      notes: '1h 15m full-body density gauntlet (4 rounds × 6 stations) + 25m Zone 2 fat-oxidation climb before Sunday rest.',
      blocks: [
        {
          id: 'h-sat-1',
          title: 'Phase 1: 6-Station Home Gauntlet (4 Rounds, 60s rest)',
          mode: 'circuit',
          restSeconds: 60,
          exercises: [
            { exerciseId: horizPushEx, sets: 4, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: vertPullEx, sets: 4, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: quadUnilateralEx, sets: 4, repRange: [10, 12], targetRIR: 2 },
            { exerciseId: hingeEx, sets: 4, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'home-superman-ytw', sets: 4, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'dead-bug-plank', sets: 4, repRange: [10, 12], targetRIR: 2 }
          ]
        },
        {
          id: 'h-sat-2',
          title: 'Phase 2: 25-Min Zone 2 Fat-Oxidation Step Cardio',
          mode: 'straight',
          restSeconds: 0,
          exercises: [{ exerciseId: 'home-step-cardio', sets: 1, repRange: [25, 25], targetRIR: 3 }]
        },
        {
          id: 'h-sat-3',
          title: 'Phase 3: Full-Body Joint Mobility Cooldown',
          mode: 'straight',
          restSeconds: 30,
          exercises: [{ exerciseId: 'joint-mobility-flow', sets: 2, repRange: [8, 10], targetRIR: 4 }]
        }
      ]
    },
    DEFAULT_WORKOUT_PLAN[6]
  ];

  if (profile.trainingMode === 'home') {
    return homePlan;
  }

  // 'mix' mode: Scientific Hybrid Split (every Mon–Sat session 60–75 min / 1 to 1.25 hr)
  return [
    {
      ...DEFAULT_WORKOUT_PLAN[0],
      title: `Gym Day 1 — ${DEFAULT_WORKOUT_PLAN[0].title}`,
      notes: `Hybrid Gym Heavy Upper (${DEFAULT_WORKOUT_PLAN[0].estimatedDurationMin} min): ${DEFAULT_WORKOUT_PLAN[0].notes}`
    },
    {
      ...DEFAULT_WORKOUT_PLAN[1],
      title: `Gym Day 2 — ${DEFAULT_WORKOUT_PLAN[1].title}`,
      notes: `Hybrid Gym Bilateral Lower (${DEFAULT_WORKOUT_PLAN[1].estimatedDurationMin} min): ${DEFAULT_WORKOUT_PLAN[1].notes}`
    },
    {
      ...homePlan[2],
      title: 'Home Day 3 — Conditioning, Posture/Core, HIIT & 20m Zone 2'
    },
    {
      ...DEFAULT_WORKOUT_PLAN[3],
      title: `Gym Day 4 — ${DEFAULT_WORKOUT_PLAN[3].title}`,
      notes: `Hybrid Gym Upper Hypertrophy (${DEFAULT_WORKOUT_PLAN[3].estimatedDurationMin} min): ${DEFAULT_WORKOUT_PLAN[3].notes}`
    },
    {
      ...homePlan[4],
      title: `Home Day 5 — Unilateral Lower, Posture & HIIT (${gearLabel})`
    },
    {
      ...homePlan[5],
      title: `Home Day 6 — Full-Body Metabolic Gauntlet & 25m Zone 2`
    },
    DEFAULT_WORKOUT_PLAN[6]
  ];
}
