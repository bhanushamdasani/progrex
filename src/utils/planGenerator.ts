import { UserProfile, WorkoutDayPlan } from '../types';
import { DEFAULT_WORKOUT_PLAN } from '../data/defaultData';

/**
 * Generates a scientifically structured 7-day Workout Plan tailored to:
 * - Training Mode: 'gym' | 'home' | 'mix'
 * - Available Home Equipment: bodyweight, dumbbells, bands, pullup_bar, chair_bench
 * - Joint-safe knee & elbow rules
 */
export function generateWorkoutPlanForProfile(profile: UserProfile): WorkoutDayPlan[] {
  if (profile.trainingMode === 'gym') {
    return DEFAULT_WORKOUT_PLAN;
  }

  const hasDB = profile.homeEquipment.includes('dumbbells');
  const hasPullup = profile.homeEquipment.includes('pullup_bar');

  const chestEx = hasDB ? 'db-neutral-press' : 'home-pushup';
  const backEx = hasPullup ? 'assisted-pullup' : hasDB ? 'db-row' : 'home-towel-row';
  const deltEx = hasDB ? 'db-lateral-raise' : 'home-pushup';
  const armCurlEx = hasDB ? 'db-hammer-curl' : 'home-biceps-curl';
  const hingeEx = hasDB ? 'db-rdl' : 'home-hip-extension';
  const carryOrCoreEx = hasDB ? 'db-farmers-walk' : 'dead-bug-plank';

  const homePlan: WorkoutDayPlan[] = [
    {
      dayIndex: 0,
      dayName: 'Monday',
      title: `Home Upper Strength + Circuit + HIIT (${hasDB ? 'Dumbbell + BW' : 'Zero-Equipment'})`,
      focus: 'Chest, Back, Shoulders, Arms, Core + Home HIIT',
      isRecoveryDay: false,
      estimatedDurationMin: 50,
      warmUp: '3 min brisk step cardio + 10 shoulder circles + 1 light warm-up set of Push-Ups.',
      cardioPrescription: 'HOME HIIT: 8× (30s Low-Impact Mountain Climbers / 30s Rest) + 5m easy step cooldown.',
      cooldown: '3 min chest & back stretch.',
      notes: 'Uses antagonist Push/Pull pairing at home so you build strength and burn fat with zero gym machines.',
      blocks: [
        {
          id: 'h-mon-1',
          title: 'Phase 1: Upper Push/Pull Strength Pair (75s rest)',
          mode: 'circuit',
          restSeconds: 75,
          exercises: [
            { exerciseId: chestEx, sets: 4, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: backEx, sets: 4, repRange: [10, 15], targetRIR: 2 }
          ]
        },
        {
          id: 'h-mon-2',
          title: 'Phase 2: Shoulder, Arms & Core Circuit (3 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: deltEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: armCurlEx, sets: 3, repRange: [10, 15], targetRIR: 2 },
            { exerciseId: 'home-bench-dip', sets: 3, repRange: [10, 15], targetRIR: 2 },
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
      title: 'Home Lower Strength + Glutes/Core + Step Conditioning',
      focus: 'Quads, Glutes, Hamstrings, Calves & Core',
      isRecoveryDay: false,
      estimatedDurationMin: 48,
      warmUp: '3 min step cardio + 12 glute bridges + 10 ankle circles.',
      cardioPrescription: '15 min brisk Back-and-Forth Step Cardio (Zone 2 zero-impact fat burn).',
      cooldown: '4 min hamstring & calf stretch.',
      notes: 'Knee-friendly chair-depth squats paired with hip extensions/RDLs to shape legs without joint pain.',
      blocks: [
        {
          id: 'h-tue-1',
          title: 'Phase 1: Knee-Safe Lower Pair (75s rest)',
          mode: 'circuit',
          restSeconds: 75,
          exercises: [
            { exerciseId: 'home-half-squat', sets: 4, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: hingeEx, sets: 4, repRange: [12, 15], targetRIR: 2 }
          ]
        },
        {
          id: 'h-tue-2',
          title: 'Phase 2: Calves, Core & Step Conditioning (3 Rounds)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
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
      focus: 'VO2max, Core Tightening & Recovery',
      isRecoveryDay: false,
      estimatedDurationMin: 40,
      warmUp: '3 min gentle marching.',
      cardioPrescription: '8× Mountain Climber Intervals + 15m Zone 2 Step Cardio.',
      cooldown: '10 min Joint Mobility Flow.',
      notes: 'High-calorie-burn mid-week conditioning without heavy joint wear.',
      blocks: [
        {
          id: 'h-wed-1',
          title: 'Phase 1: Home Conditioning & Mobility',
          mode: 'circuit',
          restSeconds: 30,
          exercises: [
            { exerciseId: 'home-mountain-climber', sets: 8, repRange: [30, 30], targetRIR: 2 },
            { exerciseId: 'home-step-cardio', sets: 1, repRange: [15, 20], targetRIR: 3 },
            { exerciseId: 'joint-mobility-flow', sets: 2, repRange: [8, 10], targetRIR: 4 }
          ]
        }
      ]
    },
    {
      dayIndex: 3,
      dayName: 'Thursday',
      title: 'Home Upper Hypertrophy Circuit + Core',
      focus: 'Chest, Back, Arms, Shoulders & Abs',
      isRecoveryDay: false,
      estimatedDurationMin: 50,
      warmUp: '3 min arm circles + 1 light Push-Up set.',
      cardioPrescription: '12 min brisk Step Cardio after circuits.',
      cooldown: '3 min upper-body stretch.',
      notes: '3-round antagonist circuit keeps heart rate elevated while building upper-body tone.',
      blocks: [
        {
          id: 'h-thu-1',
          title: 'Upper Hypertrophy Circuit (3–4 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: chestEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: backEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'home-bench-dip', sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: armCurlEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 }
          ]
        }
      ]
    },
    {
      dayIndex: 4,
      dayName: 'Friday',
      title: 'Home Lower + Upper Antagonist Circuit + HIIT',
      focus: 'Glutes, Legs, Back, Core + HIIT',
      isRecoveryDay: false,
      estimatedDurationMin: 50,
      warmUp: '3 min step cardio + 10 glute bridges.',
      cardioPrescription: '8× Mountain Climbers (30s/30s) finisher.',
      cooldown: '4 min lower-body stretch.',
      notes: 'Alternates lower and upper body so blood circulates rapidly for peak calorie burn.',
      blocks: [
        {
          id: 'h-fri-1',
          title: 'Full-Flow Antagonist Circuit (3 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: hingeEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: backEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: 'home-half-squat', sets: 3, repRange: [12, 15], targetRIR: 2 },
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
      notes: 'Hits every major muscle group at home before Sunday active rest.',
      blocks: [
        {
          id: 'h-sat-1',
          title: '5-Station Home Gauntlet (3 Rounds, 45s rest)',
          mode: 'circuit',
          restSeconds: 45,
          exercises: [
            { exerciseId: chestEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
            { exerciseId: backEx, sets: 3, repRange: [12, 15], targetRIR: 2 },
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

  // 'mix' mode: Gym on Mon/Tue/Thu + Home Conditioning/Circuits on Wed/Fri/Sat + Sun Recovery
  return [
    DEFAULT_WORKOUT_PLAN[0],
    DEFAULT_WORKOUT_PLAN[1],
    homePlan[2],
    DEFAULT_WORKOUT_PLAN[3],
    homePlan[4],
    homePlan[5],
    DEFAULT_WORKOUT_PLAN[6]
  ];
}
