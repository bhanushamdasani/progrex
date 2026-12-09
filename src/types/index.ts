export type EvidenceGrade = 'Strong (A)' | 'Moderate (B)' | 'Emerging (C)' | 'Expert Opinion (D)';

export type PageId =
  | 'dashboard'
  | 'workout-planner'
  | 'active-workout'
  | 'exercise-library'
  | 'diet-planner'
  | 'food-database'
  | 'routine-study'
  | 'sleep-recovery'
  | 'analytics'
  | 'research-library'
  | 'ai-coach'
  | 'profile-settings';

export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Quadriceps'
  | 'Hamstrings'
  | 'Glutes'
  | 'Calves'
  | 'Core'
  | 'Cardio'
  | 'Mobility';

export type EquipmentType =
  | 'Leg Press'
  | 'Chest Press Machine'
  | 'Lat Pulldown'
  | 'Seated Cable Row'
  | 'Leg Extension'
  | 'Seated Leg Curl'
  | 'Cable Machine'
  | 'Dumbbells'
  | 'Bench'
  | 'Shoulder Press Machine'
  | 'Treadmill'
  | 'Stationary Cycle'
  | 'Smith Machine'
  | 'Ab Coaster'
  | 'Assisted Pull-up Machine'
  | 'Pull-Up Bar'
  | 'Resistance Bands'
  | 'Chair / Bench'
  | 'Bodyweight';

export type TrainingMode = 'gym' | 'home' | 'mix';
export type HomeEquipment = 'bodyweight' | 'dumbbells' | 'bands' | 'pullup_bar' | 'chair_bench';

export interface UserProfile {
  name: string;
  age: number;
  sex: 'male' | 'female';
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  experienceMonths: number;
  goal: 'fat_loss_recomp' | 'muscle_gain' | 'maintenance';
  trainingMode: TrainingMode;
  homeEquipment: HomeEquipment[];
  prefersCircuit: boolean;
  dietType: 'lacto_vegetarian' | 'vegan' | 'eggetarian';
  dailyStepTarget: number;
  studyTargetHours: number;
  foodBudgetINRPerDay: number;
  wakeTime: string; // e.g. "03:00"
  secondSleepStart: string; // e.g. "06:00"
  secondSleepEnd: string; // e.g. "07:30"
  gymTime: string; // e.g. "16:00"
  fixedCommitmentStart: string; // e.g. "18:30"
  fixedCommitmentEnd: string; // e.g. "20:00"
  bedtimeTarget: string; // e.g. "22:00"
  kneePainLevel: number; // 0-10
  elbowPainLevel: number; // 0-10
  injuryNotes: string;
  availableEquipment: EquipmentType[];
  calorieOverride: number | null;
  proteinOverride: number | null;
  onboardingCompleted: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  category: 'Compound' | 'Isolation' | 'Core' | 'Cardio' | 'Mobility';
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: EquipmentType;
  difficulty: 'Beginner' | 'Intermediate';
  kneeFriendly: boolean;
  elbowFriendly: boolean;
  jointNotes: string;
  defaultSets: number;
  repRange: [number, number];
  restSeconds: number;
  tempo: string;
  targetRIR: number;
  setup: string;
  startingPosition: string;
  movement: string;
  breathing: string;
  rangeOfMotion: string;
  commonMistakes: string[];
  safetyConsiderations: string;
  easierVariation: string;
  harderVariation: string;
  substitutions: string[]; // exercise IDs
  homeAlternativeId?: string;
  gymAlternativeId?: string;
  svgType: 'press' | 'pull' | 'row' | 'legs' | 'curl' | 'core' | 'cardio' | 'shoulder';
  gifUrl?: string;
}

export interface CircuitPair {
  id: string;
  label: string;
  type: 'antagonist' | 'upper_lower' | 'core' | 'conditioning';
  rounds: number;
  transitionRestSeconds: number;
  roundRestSeconds: number;
  exerciseIds: string[];
}

export interface WorkoutDayPlan {
  dayIndex: number; // 0 = Mon .. 6 = Sun
  dayName: string;
  title: string;
  focus: string;
  isRecoveryDay: boolean;
  estimatedDurationMin: number;
  warmUp: string;
  cardioPrescription: string;
  cooldown: string;
  notes: string;
  blocks: {
    id: string;
    title: string;
    mode: 'straight' | 'circuit';
    restSeconds: number;
    exercises: {
      exerciseId: string;
      sets: number;
      repRange: [number, number];
      targetRIR: number;
    }[];
  }[];
}

export interface LoggedSet {
  id: string;
  type: 'warmup' | 'working' | 'drop';
  weightKg: number;
  reps: number;
  rir: number;
  completed: boolean;
}

export interface LoggedExercise {
  exerciseId: string;
  exerciseName: string;
  primaryMuscle: MuscleGroup;
  sets: LoggedSet[];
  notes: string;
  jointPainReported: number;
}

export interface WorkoutSession {
  id: string;
  date: string; // YYYY-MM-DD
  dayName: string;
  title: string;
  startedAt: string;
  completedAt: string | null;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  durationSeconds: number;
  totalVolumeKg: number;
  exercises: LoggedExercise[];
  prsAchieved: string[];
  readinessAtStart: number;
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'Dairy & Whey' | 'Soy & Legumes' | 'Grains & Roti' | 'Vegetables & Fruits' | 'Nuts & Seeds' | 'Snacks & Meals';
  servingSize: number;
  servingUnit: string;
  state: 'raw_dry' | 'cooked_prepared';
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre: number;
  source: 'IFCT 2017 (NIN/ICMR)' | 'USDA FoodData Central' | 'Manufacturer Label';
  costINR: number;
  highProtein?: boolean;
  budgetFriendly?: boolean;
}

export type MealSlot = 'Breakfast' | 'Lunch' | 'Pre-Workout' | 'Post-Workout' | 'Dinner' | 'Snacks';

export interface LoggedFoodEntry {
  id: string;
  foodId: string;
  name: string;
  grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre: number;
  costINR: number;
}

export interface DailyNutritionLog {
  date: string; // YYYY-MM-DD
  meals: Record<MealSlot, LoggedFoodEntry[]>;
  waterLiters: number;
}

export interface SavedMealTemplate {
  id: string;
  name: string;
  slot: MealSlot;
  items: { foodId: string; grams: number }[];
}

export interface RoutineBlock {
  id: string;
  title: string;
  category: 'prayer' | 'sleep' | 'study' | 'gym' | 'meal' | 'commitment' | 'leisure' | 'walk';
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  completed: boolean;
  subject?: string;
}

export interface StudySessionLog {
  id: string;
  date: string;
  subject: string;
  minutes: number;
  mode: 'pomodoro' | 'deep_work' | 'review';
  timestamp: string;
}

export interface SleepRecoveryLog {
  date: string; // YYYY-MM-DD
  bedtime: string;
  wakeTime: string;
  nightSleepHours: number;
  morningSecondSleepHours: number;
  napHours: number;
  sleepQuality: number; // 1-5
  energyOnWaking: number; // 1-5
  muscleSoreness: number; // 1-5
  kneePain: number; // 0-10
  elbowPain: number; // 0-10
  caffeineCutoffMet: boolean;
  notes: string;
}

export interface BodyMetricLog {
  date: string; // YYYY-MM-DD
  weightKg: number;
  steps: number;
  waistCm?: number;
  hipCm?: number;
  chestCm?: number;
  thighCm?: number;
  armCm?: number;
}

export interface ResearchSource {
  id: string;
  title: string;
  authors: string;
  journal: string;
  year: number;
  doi: string;
  url: string;
  category: 'Fat Loss' | 'Hypertrophy & Circuits' | 'Cardio & Steps' | 'Vegetarian Nutrition' | 'Sleep & Circadian' | 'Behavioural Psychology';
  evidenceGrade: EvidenceGrade;
  lastVerified: string;
  summary: string;
  practicalInterpretation: string;
  limitations: string;
}

export interface AppState {
  schemaVersion?: number;
  theme: 'dark' | 'light';
  profile: UserProfile;
  workoutPlan: WorkoutDayPlan[];
  workoutSessions: WorkoutSession[];
  activeSession: WorkoutSession | null;
  nutritionLogs: Record<string, DailyNutritionLog>;
  savedMeals: SavedMealTemplate[];
  routineBlocksByDate: Record<string, RoutineBlock[]>;
  wakeClockInByDate?: Record<string, string>;
  studyLogs: StudySessionLog[];
  sleepLogs: Record<string, SleepRecoveryLog>;
  bodyMetrics: Record<string, BodyMetricLog>;
  customFoods: FoodItem[];
}
