import {
  UserProfile,
  WorkoutDayPlan,
  RoutineBlock,
  SavedMealTemplate,
  BodyMetricLog,
  SleepRecoveryLog
} from '../types';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Athlete',
  age: 23,
  sex: 'male',
  heightCm: 183,
  weightKg: 110,
  targetWeightKg: 85,
  experienceMonths: 2,
  goal: 'fat_loss_recomp',
  prefersCircuit: true,
  dietType: 'lacto_vegetarian',
  dailyStepTarget: 8500,
  studyTargetHours: 6,
  foodBudgetINRPerDay: 250,
  wakeTime: '03:00',
  secondSleepStart: '06:00',
  secondSleepEnd: '07:30',
  gymTime: '16:00',
  fixedCommitmentStart: '18:30',
  fixedCommitmentEnd: '20:00',
  bedtimeTarget: '22:00',
  kneePainLevel: 2,
  elbowPainLevel: 2,
  injuryNotes: 'Intermittent mild elbow and knee discomfort; prioritize neutral grips and pain-free knee ROM.',
  availableEquipment: [
    'Leg Press',
    'Chest Press Machine',
    'Lat Pulldown',
    'Seated Cable Row',
    'Leg Extension',
    'Seated Leg Curl',
    'Cable Machine',
    'Dumbbells',
    'Bench',
    'Shoulder Press Machine',
    'Treadmill',
    'Stationary Cycle',
    'Smith Machine',
    'Ab Coaster',
    'Assisted Pull-up Machine',
    'Bodyweight'
  ],
  calorieOverride: null,
  proteinOverride: null,
  onboardingCompleted: true
};

export const DEFAULT_WORKOUT_PLAN: WorkoutDayPlan[] = [
  {
    dayIndex: 0,
    dayName: 'Monday',
    title: 'Upper Multi-Muscle Strength + Antagonist Circuit + HIIT Bike',
    focus: 'Chest, Back, Shoulders, Arms, Core + 15m HIIT',
    isRecoveryDay: false,
    estimatedDurationMin: 70,
    warmUp: '5 min easy cycle + 10 shoulder wall slides + 2 light warm-up sets on Chest Press & Lat Pulldown (50% load).',
    cardioPrescription: 'SYNC HIIT (Post-Lifting): 3m warm-up → 8× (30s Bike Sprint 95–110 RPM @ RPE 8–9 / 60s Easy Spin) → 2m cooldown.',
    cooldown: '3 min doorway chest stretch + lat hang + slow nasal breathing.',
    notes: 'Strategy: Heavy multi-muscle antagonist pairs first to preserve lean mass in a deficit, followed by a 3-muscle circuit + zero-impact HIIT bike.',
    blocks: [
      {
        id: 'mon-b1',
        title: 'Phase 1: Multi-Muscle Strength Pair (90s rest)',
        mode: 'circuit',
        restSeconds: 90,
        exercises: [
          { exerciseId: 'chest-press-machine', sets: 4, repRange: [8, 10], targetRIR: 2 },
          { exerciseId: 'lat-pulldown', sets: 4, repRange: [8, 10], targetRIR: 2 }
        ]
      },
      {
        id: 'mon-b2',
        title: 'Phase 2: Multi-Muscle Upper + Core Circuit (3 Rounds, 60s rest)',
        mode: 'circuit',
        restSeconds: 60,
        exercises: [
          { exerciseId: 'shoulder-press-machine', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'seated-cable-row', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'db-lateral-raise', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 }
        ]
      },
      {
        id: 'mon-b3',
        title: 'Phase 3: Elbow-Safe Arm Superset + Carry + Synced HIIT Bike',
        mode: 'circuit',
        restSeconds: 45,
        exercises: [
          { exerciseId: 'cable-chest-press', sets: 2, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'cable-face-pull', sets: 2, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'db-hammer-curl', sets: 2, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'cable-rope-pushdown', sets: 2, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'hiit-stationary-cycle', sets: 8, repRange: [30, 30], targetRIR: 1 }
        ]
      }
    ]
  },
  {
    dayIndex: 1,
    dayName: 'Tuesday',
    title: 'Lower Multi-Muscle Strength + Posterior Circuit + Incline HIIT',
    focus: 'Quads, Hamstrings, Glutes, Calves, Core + 16m Incline HIIT',
    isRecoveryDay: false,
    estimatedDurationMin: 68,
    warmUp: '5 min Stationary Cycle + 12 glute bridges + 10 ankle rocks + 1 light Leg Press warm-up set.',
    cardioPrescription: 'SYNC HIIT (Post-Lifting): 8× (60s Steep Incline Walk @ 7–8% / 60s Flat Recovery @ 1%) — high fat-burn, zero running impact.',
    cooldown: '4 min hamstring, hip flexor & calf stretch.',
    notes: 'Strategy: Knee-safe compound lower strength paired with posterior-chain multi-muscle circuit, finished with incline treadmill intervals.',
    blocks: [
      {
        id: 'tue-b1',
        title: 'Phase 1: Knee-Safe Lower Strength Pair (90s rest)',
        mode: 'circuit',
        restSeconds: 90,
        exercises: [
          { exerciseId: 'leg-press', sets: 4, repRange: [8, 12], targetRIR: 2 },
          { exerciseId: 'seated-leg-curl', sets: 4, repRange: [10, 12], targetRIR: 2 }
        ]
      },
      {
        id: 'tue-b2',
        title: 'Phase 2: Posterior Chain, Calves & Core Circuit (3 Rounds, 60s rest)',
        mode: 'circuit',
        restSeconds: 60,
        exercises: [
          { exerciseId: 'db-rdl', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'glute-bridge', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'standing-calf-raise', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 }
        ]
      },
      {
        id: 'tue-b3',
        title: 'Phase 3: Metabolic Carry + Synced Incline Treadmill Intervals',
        mode: 'straight',
        restSeconds: 60,
        exercises: [
          { exerciseId: 'db-farmers-walk', sets: 3, repRange: [30, 45], targetRIR: 2 },
          { exerciseId: 'hiit-incline-treadmill', sets: 8, repRange: [60, 60], targetRIR: 2 }
        ]
      }
    ]
  },
  {
    dayIndex: 2,
    dayName: 'Wednesday',
    title: 'Active Fat-Loss Conditioning: Core/Posture Circuit + HIIT + Zone 2',
    focus: 'VO2max, Fat Oxidation, Posture & Joint Recovery',
    isRecoveryDay: false,
    estimatedDurationMin: 55,
    warmUp: '5 min easy Stationary Cycle + dynamic hip/shoulder circles.',
    cardioPrescription: 'SYNC CONDITIONING: 16m Incline Power Intervals (60s/60s × 8) + 15m Zone 2 Stationary Cycle (120–130 bpm).',
    cooldown: '10 min Knee, Hip & Shoulder Mobility Flow.',
    notes: 'Strategy: Mid-week metabolic flush—maximizes calorie burn and aerobic capacity while giving primary pushing/squatting joints 48h recovery.',
    blocks: [
      {
        id: 'wed-b1',
        title: 'Phase 1: Posture, Core & Metabolic Carry Circuit (3 Rounds, 45s rest)',
        mode: 'circuit',
        restSeconds: 45,
        exercises: [
          { exerciseId: 'cable-face-pull', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'glute-bridge', sets: 3, repRange: [15, 15], targetRIR: 3 },
          { exerciseId: 'db-farmers-walk', sets: 3, repRange: [30, 45], targetRIR: 2 },
          { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 3 }
        ]
      },
      {
        id: 'wed-b2',
        title: 'Phase 2: Synced HIIT + Zone 2 Fat-Burn Engine',
        mode: 'straight',
        restSeconds: 60,
        exercises: [
          { exerciseId: 'hiit-incline-treadmill', sets: 8, repRange: [60, 60], targetRIR: 2 },
          { exerciseId: 'stationary-cycle', sets: 1, repRange: [15, 20], targetRIR: 3 }
        ]
      },
      {
        id: 'wed-b3',
        title: 'Phase 3: Joint Mobility Flow',
        mode: 'straight',
        restSeconds: 30,
        exercises: [
          { exerciseId: 'joint-mobility-flow', sets: 2, repRange: [8, 10], targetRIR: 4 }
        ]
      }
    ]
  },
  {
    dayIndex: 3,
    dayName: 'Thursday',
    title: 'Upper Multi-Muscle Hypertrophy Circuit + HIIT Bike',
    focus: 'Chest, Back, Delts, Arms + 12m HIIT',
    isRecoveryDay: false,
    estimatedDurationMin: 65,
    warmUp: '5 min treadmill walk + light cable face pulls (15 reps).',
    cardioPrescription: 'SYNC HIIT (Post-Circuit): 8× (30s Bike Sprint / 60s Easy Spin) to amplify post-session energy expenditure.',
    cooldown: '3 min upper-back & chest mobility.',
    notes: 'Strategy: Two back-to-back antagonist circuits keep heart rate elevated in fat-burn zone while driving 2nd weekly upper-body hypertrophy stimulus.',
    blocks: [
      {
        id: 'thu-b1',
        title: 'Circuit A: Multi-Muscle Push/Pull/Delt (3 Rounds, 60s rest)',
        mode: 'circuit',
        restSeconds: 60,
        exercises: [
          { exerciseId: 'db-neutral-press', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'db-row', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'db-lateral-raise', sets: 3, repRange: [12, 15], targetRIR: 2 }
        ]
      },
      {
        id: 'thu-b2',
        title: 'Circuit B: Cable Hypertrophy & Arms (3 Rounds, 45s rest)',
        mode: 'circuit',
        restSeconds: 45,
        exercises: [
          { exerciseId: 'cable-chest-press', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'cable-face-pull', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'db-hammer-curl', sets: 2, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'cable-rope-pushdown', sets: 2, repRange: [12, 15], targetRIR: 2 }
        ]
      },
      {
        id: 'thu-b3',
        title: 'Phase 3: Synced HIIT Stationary Bike',
        mode: 'straight',
        restSeconds: 60,
        exercises: [
          { exerciseId: 'hiit-stationary-cycle', sets: 8, repRange: [30, 30], targetRIR: 1 }
        ]
      }
    ]
  },
  {
    dayIndex: 4,
    dayName: 'Friday',
    title: 'Lower + Upper Antagonist Fat-Loss Circuit + HIIT Bike',
    focus: 'Glutes, Hamstrings, Quads, Back, Core + 12m HIIT',
    isRecoveryDay: false,
    estimatedDurationMin: 65,
    warmUp: '5 min Stationary Cycle + hip 90/90 switches + 10 glute bridges.',
    cardioPrescription: 'SYNC HIIT (Post-Circuit): 8× (30s Bike Sprint / 60s Easy Spin) + 5m easy cooldown.',
    cooldown: '4 min lower-body stretch.',
    notes: 'Strategy: Pairs lower-body movements with upper-back/core work so blood flow alternates top-to-bottom, maximizing calorie burn per minute.',
    blocks: [
      {
        id: 'fri-b1',
        title: 'Circuit A: Lower + Back Peripheral Heart Action (3 Rounds, 60s rest)',
        mode: 'circuit',
        restSeconds: 60,
        exercises: [
          { exerciseId: 'glute-bridge', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'lat-pulldown', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'seated-leg-curl', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'leg-press', sets: 3, repRange: [12, 15], targetRIR: 2 }
        ]
      },
      {
        id: 'fri-b2',
        title: 'Circuit B: Core, Calves & Synced HIIT Bike',
        mode: 'circuit',
        restSeconds: 45,
        exercises: [
          { exerciseId: 'dead-bug-plank', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'standing-calf-raise', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'hiit-stationary-cycle', sets: 8, repRange: [30, 30], targetRIR: 1 }
        ]
      }
    ]
  },
  {
    dayIndex: 5,
    dayName: 'Saturday',
    title: 'Full-Body Multi-Muscle Metabolic Circuit + Zone 2 Fat-Burn',
    focus: 'Total-Body Strength Endurance & Peak Weekly Fat Oxidation',
    isRecoveryDay: false,
    estimatedDurationMin: 68,
    warmUp: '5 min easy cycle + dynamic shoulder & hip mobility.',
    cardioPrescription: 'SYNC ZONE 2: 20 min Incline Treadmill Walk (4–6% incline, 120–135 bpm) immediately after the 5-station full-body circuit.',
    cooldown: '5 min full-body mobility flow.',
    notes: 'Strategy: 5-station full-body antagonist circuit hits every major muscle group a 3rd time, followed by steady Zone 2 to maximize fat loss before Sunday rest.',
    blocks: [
      {
        id: 'sat-b1',
        title: '6-Station Full-Body Multi-Muscle Metabolic Circuit (3 Rounds, 60s rest)',
        mode: 'circuit',
        restSeconds: 60,
        exercises: [
          { exerciseId: 'chest-press-machine', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'seated-cable-row', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'db-rdl', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'shoulder-press-machine', sets: 3, repRange: [10, 12], targetRIR: 2 },
          { exerciseId: 'cable-face-pull', sets: 3, repRange: [12, 15], targetRIR: 2 },
          { exerciseId: 'db-farmers-walk', sets: 3, repRange: [30, 40], targetRIR: 2 }
        ]
      },
      {
        id: 'sat-b2',
        title: 'Phase 2: Zone 2 Fat-Oxidation Finisher',
        mode: 'straight',
        restSeconds: 0,
        exercises: [
          { exerciseId: 'incline-treadmill-walk', sets: 1, repRange: [20, 25], targetRIR: 3 }
        ]
      }
    ]
  },
  {
    dayIndex: 6,
    dayName: 'Sunday',
    title: 'Active Recovery, 9k NEAT Steps & Sleep Catch-Up',
    focus: 'NEAT Walking, Cortisol Reset, Joint Mobility',
    isRecoveryDay: true,
    estimatedDurationMin: 30,
    warmUp: 'Gentle outdoor morning walk.',
    cardioPrescription: '8,500–10,000 relaxed daily steps outdoors (no HIIT or heavy lifting).',
    cooldown: '10 min Knee, Hip & Shoulder Mobility Flow.',
    notes: 'Strategy: Full recovery day lowers cortisol and water retention while keeping NEAT high so fat loss continues smoothly.',
    blocks: [
      {
        id: 'sun-b1',
        title: 'Optional Joint Mobility & Recovery',
        mode: 'straight',
        restSeconds: 30,
        exercises: [
          { exerciseId: 'joint-mobility-flow', sets: 2, repRange: [8, 10], targetRIR: 4 }
        ]
      }
    ]
  }
];

export const DEFAULT_ROUTINE_BLOCKS: RoutineBlock[] = [
  { id: 'r-1', title: 'Wake, Hydrate (500 ml) & Prayer / Spiritual Routine', category: 'prayer', startTime: '03:00', endTime: '06:00', completed: false },
  { id: 'r-2', title: 'Second Sleep Block (90-min full cycle recommended)', category: 'sleep', startTime: '06:00', endTime: '07:30', completed: false },
  { id: 'r-3', title: 'Freshen Up, Sunlight & Morning Mobility', category: 'walk', startTime: '07:30', endTime: '08:30', completed: false },
  { id: 'r-4', title: 'High-Protein Breakfast & Day Prep', category: 'meal', startTime: '08:30', endTime: '09:15', completed: false },
  { id: 'r-5', title: 'Study Block 1 — Deep Focus (Hardest Subject)', category: 'study', startTime: '09:15', endTime: '12:15', completed: false, subject: 'Core Subject' },
  { id: 'r-6', title: 'Lunch + 15-Min Post-Meal Walk (NEAT)', category: 'meal', startTime: '12:15', endTime: '13:00', completed: false },
  { id: 'r-7', title: 'Study Block 2 — Practice & Problem Solving', category: 'study', startTime: '13:00', endTime: '15:15', completed: false, subject: 'Practice / Revision' },
  { id: 'r-8', title: 'Pre-Workout Meal (No Caffeine) & Gym Commute', category: 'meal', startTime: '15:15', endTime: '16:00', completed: false },
  { id: 'r-9', title: 'Gym Training + Zone 2 Cardio', category: 'gym', startTime: '16:00', endTime: '17:30', completed: false },
  { id: 'r-10', title: 'Post-Workout Shake / Meal & Shower', category: 'meal', startTime: '17:30', endTime: '18:30', completed: false },
  { id: 'r-11', title: 'Fixed Daily Commitment', category: 'commitment', startTime: '18:30', endTime: '20:00', completed: false },
  { id: 'r-12', title: 'Dinner + 10-Min Light Walk', category: 'meal', startTime: '20:00', endTime: '20:30', completed: false },
  { id: 'r-13', title: 'Study Block 3 — Active Recall & Review', category: 'study', startTime: '20:30', endTime: '21:15', completed: false, subject: 'Daily Review' },
  { id: 'r-14', title: 'Leisure / Roaming & Wind-Down (Dim Lights)', category: 'leisure', startTime: '21:15', endTime: '22:00', completed: false }
];

export const DEFAULT_SAVED_MEALS: SavedMealTemplate[] = [
  {
    id: 'meal-bf-1',
    name: 'Oats + Milk + Whey Power Bowl (38g P)',
    slot: 'Breakfast',
    items: [
      { foodId: 'oats-rolled', grams: 50 },
      { foodId: 'toned-milk', grams: 250 },
      { foodId: 'whey-isolate-concentrate', grams: 33 },
      { foodId: 'chia-flax-seeds', grams: 15 }
    ]
  },
  {
    id: 'meal-bf-2',
    name: 'Besan Chilla + Low-Fat Paneer (33g P)',
    slot: 'Breakfast',
    items: [
      { foodId: 'besan-dry', grams: 60 },
      { foodId: 'paneer-low-fat', grams: 100 },
      { foodId: 'cooking-oil-ghee', grams: 5 }
    ]
  },
  {
    id: 'meal-lunch-1',
    name: 'Soy Chunks Curry + 2 Rotis + Dal + Curd (44g P)',
    slot: 'Lunch',
    items: [
      { foodId: 'soy-chunks-dry', grams: 50 },
      { foodId: 'wheat-roti', grams: 90 },
      { foodId: 'toor-dal-cooked', grams: 150 },
      { foodId: 'curd-toned', grams: 150 },
      { foodId: 'cucumber-tomato-salad', grams: 150 }
    ]
  },
  {
    id: 'meal-pre-1',
    name: 'Banana + High-Protein Curd Pre-Workout (15g P)',
    slot: 'Pre-Workout',
    items: [
      { foodId: 'banana-medium', grams: 110 },
      { foodId: 'high-protein-curd', grams: 150 }
    ]
  },
  {
    id: 'meal-post-1',
    name: 'Whey + Roasted Chana Post-Workout (33g P)',
    slot: 'Post-Workout',
    items: [
      { foodId: 'whey-isolate-concentrate', grams: 33 },
      { foodId: 'roasted-chana', grams: 40 }
    ]
  },
  {
    id: 'meal-din-1',
    name: 'Paneer Sabzi + 2 Rotis + Veg (31g P)',
    slot: 'Dinner',
    items: [
      { foodId: 'paneer-low-fat', grams: 120 },
      { foodId: 'wheat-roti', grams: 90 },
      { foodId: 'mixed-veg-sabzi', grams: 150 },
      { foodId: 'cooking-oil-ghee', grams: 5 }
    ]
  }
];

export const getTodayISO = (): string => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export const createInitialTodayMetrics = (profile: UserProfile): Record<string, BodyMetricLog> => {
  const today = getTodayISO();
  return {
    [today]: {
      date: today,
      weightKg: profile.weightKg,
      steps: 0
    }
  };
};

export const createInitialTodaySleep = (): Record<string, SleepRecoveryLog> => {
  const today = getTodayISO();
  return {
    [today]: {
      date: today,
      bedtime: '22:30',
      wakeTime: '03:00',
      nightSleepHours: 4.5,
      morningSecondSleepHours: 1.5,
      napHours: 0,
      sleepQuality: 3,
      energyOnWaking: 3,
      muscleSoreness: 2,
      kneePain: 2,
      elbowPain: 2,
      caffeineCutoffMet: true,
      notes: 'Initial baseline entry.'
    }
  };
};
