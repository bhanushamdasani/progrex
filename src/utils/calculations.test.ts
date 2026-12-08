import { describe, it, expect } from 'vitest';
import {
  calculateNutritionTargets,
  calculateReadiness,
  computeWeightSeries,
  detectScheduleConflicts,
  generateDynamicScheduleForWakeTime,
  getProgressionSuggestion
} from './calculations';
import { generateWorkoutPlanForProfile } from './planGenerator';
import { DEFAULT_PROFILE } from '../data/defaultData';
import { EXERCISES } from '../data/exercises';
import { WorkoutSession } from '../types';

describe('AetherFit OS Core Calculations', () => {
  it('calculates Mifflin-St Jeor BMR and sustainable fat-loss macros for baseline profile', () => {
    const res = calculateNutritionTargets(DEFAULT_PROFILE);
    // 10*110 + 6.25*183 - 5*23 + 5 = 1100 + 1143.75 - 115 + 5 = 2133.75 -> 2134
    expect(res.bmr).toBe(2134);
    expect(res.calorieTarget).toBeGreaterThanOrEqual(2200);
    expect(res.calorieTarget).toBeLessThanOrEqual(2700);
    expect(res.proteinGrams).toBeGreaterThanOrEqual(140);
    expect(res.proteinGrams).toBeLessThanOrEqual(170);
  });

  it('computes 7-day moving average weight accurately', () => {
    const series = computeWeightSeries({
      '2026-12-01': { date: '2026-12-01', weightKg: 110.0, steps: 8000 },
      '2026-12-02': { date: '2026-12-02', weightKg: 109.6, steps: 8500 },
      '2026-12-03': { date: '2026-12-03', weightKg: 109.2, steps: 9000 }
    });
    expect(series).toHaveLength(3);
    expect(series[2].avg7).toBe(109.6);
  });

  it('flags low recovery when split sleep is insufficient or joint pain is high', () => {
    const low = calculateReadiness({
      date: '2026-12-08',
      bedtime: '23:30',
      wakeTime: '03:00',
      nightSleepHours: 3.5,
      morningSecondSleepHours: 1.0,
      napHours: 0,
      sleepQuality: 2,
      energyOnWaking: 2,
      muscleSoreness: 4,
      kneePain: 5,
      elbowPain: 2,
      caffeineCutoffMet: false,
      notes: ''
    });
    expect(low.totalSleepHours).toBe(4.5);
    expect(low.label).toBe('Low Recovery');
  });

  it('suggests weight increase only when top of rep range is met with low joint pain', () => {
    const sessions: WorkoutSession[] = [
      {
        id: 'w1',
        date: '2026-12-05',
        dayName: 'Tuesday',
        title: 'Lower',
        startedAt: '2026-12-05T16:00:00Z',
        completedAt: '2026-12-05T17:00:00Z',
        status: 'completed',
        durationSeconds: 3600,
        totalVolumeKg: 2880,
        prsAchieved: [],
        readinessAtStart: 80,
        exercises: [
          {
            exerciseId: 'leg-press',
            exerciseName: 'Leg Press',
            primaryMuscle: 'Quadriceps',
            notes: '',
            jointPainReported: 1,
            sets: [
              { id: '1', type: 'working', weightKg: 80, reps: 12, rir: 2, completed: true },
              { id: '2', type: 'working', weightKg: 80, reps: 12, rir: 2, completed: true },
              { id: '3', type: 'working', weightKg: 80, reps: 12, rir: 1, completed: true }
            ]
          }
        ]
      }
    ];

    const inc = getProgressionSuggestion('leg-press', [10, 12], sessions, 82, 1);
    expect(inc?.action).toBe('increase_weight');
    expect(inc?.suggestedWeightKg).toBe(85);

    const deload = getProgressionSuggestion('leg-press', [10, 12], sessions, 82, 5);
    expect(deload?.action).toBe('deload');
  });

  it('detects overlapping schedule blocks', () => {
    const conflicts = detectScheduleConflicts([
      { id: '1', title: 'Study', category: 'study', startTime: '15:00', endTime: '16:30', completed: false },
      { id: '2', title: 'Gym', category: 'gym', startTime: '16:00', endTime: '17:30', completed: false }
    ]);
    expect(conflicts).toHaveLength(1);
  });

  it('adapts full daily schedule dynamically for 03:00 vs 10:00 wake clock-in', () => {
    const early = generateDynamicScheduleForWakeTime('03:00', DEFAULT_PROFILE);
    expect(early.mealTimes.Breakfast).toBe('08:30');
    expect(early.gymStart).toBe('16:00');

    const late = generateDynamicScheduleForWakeTime('10:00', DEFAULT_PROFILE);
    expect(late.mealTimes.Breakfast).toBe('10:30');
    expect(late.gymStart).toBe('16:00');
    expect(late.mealTimes.Dinner).toBe('20:00');
  });

  it('calculates lower BMR for female profile and generates Gym, Home, and Mix plans', () => {
    const femaleTargets = calculateNutritionTargets({
      ...DEFAULT_PROFILE,
      sex: 'female',
      weightKg: 65,
      targetWeightKg: 58,
      heightCm: 165
    });
    expect(femaleTargets.bmr).toBeLessThan(1500);
    expect(femaleTargets.calorieTarget).toBeGreaterThanOrEqual(1800);

    const validIds = new Set(EXERCISES.map((e) => e.id));

    const homeBw = generateWorkoutPlanForProfile({
      ...DEFAULT_PROFILE,
      trainingMode: 'home',
      homeEquipment: ['bodyweight']
    });
    expect(homeBw).toHaveLength(7);
    expect(homeBw[0].title).toContain('Bodyweight');
    const bwIds = homeBw.flatMap((d) => d.blocks.flatMap((b) => b.exercises.map((e) => e.exerciseId)));
    expect(bwIds).toContain('home-pike-pushup');
    expect(bwIds).toContain('home-reverse-lunge');
    expect(bwIds).toContain('home-superman-ytw');
    bwIds.forEach((id) => expect(validIds.has(id)).toBe(true));

    const homeFull = generateWorkoutPlanForProfile({
      ...DEFAULT_PROFILE,
      trainingMode: 'home',
      homeEquipment: ['bodyweight', 'chair_bench', 'bands', 'pullup_bar']
    });
    const fullIds = homeFull.flatMap((d) => d.blocks.flatMap((b) => b.exercises.map((e) => e.exerciseId)));
    expect(fullIds).toContain('home-doorway-pullup');
    expect(fullIds).toContain('home-band-chest-press');
    expect(fullIds).toContain('home-decline-pushup');
    expect(fullIds).toContain('home-bulgarian-split-squat');
    fullIds.forEach((id) => expect(validIds.has(id)).toBe(true));

    const homeDb = generateWorkoutPlanForProfile({
      ...DEFAULT_PROFILE,
      trainingMode: 'home',
      homeEquipment: ['bodyweight', 'dumbbells']
    });
    expect(homeDb[0].title).toContain('Dumbbells');

    const mixPlan = generateWorkoutPlanForProfile({
      ...DEFAULT_PROFILE,
      trainingMode: 'mix'
    });
    expect(mixPlan[0].title).toContain('Gym Day 1');
    expect(mixPlan[4].title).toContain('Home Day 5');

    // Every Mon-Sat training day across Gym, Home, and Mix lasts 60-90 min and has Phase 1, Phase 2, and Phase 3
    [DEFAULT_PROFILE, { ...DEFAULT_PROFILE, trainingMode: 'home' as const }, { ...DEFAULT_PROFILE, trainingMode: 'mix' as const }].forEach(
      (prof) => {
        const plan = generateWorkoutPlanForProfile(prof);
        plan.slice(0, 6).forEach((day) => {
          expect(day.estimatedDurationMin).toBeGreaterThanOrEqual(60);
          expect(day.estimatedDurationMin).toBeLessThanOrEqual(90);
          expect(day.blocks).toHaveLength(3);
          expect(day.blocks[0].title).toContain('Phase 1:');
          expect(day.blocks[1].title).toContain('Phase 2:');
          expect(day.blocks[2].title).toContain('Phase 3:');
        });
      }
    );
  });
});
