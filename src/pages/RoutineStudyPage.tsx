import React, { useEffect, useState } from 'react';
import { AppState, RoutineBlock, StudySessionLog } from '../types';
import { calculateReadiness, detectScheduleConflicts, timeToMinutes } from '../utils/calculations';
import { getTodayISO } from '../data/defaultData';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2
} from 'lucide-react';

interface Props {
  state: AppState;
  onUpdateRoutine: (date: string, blocks: RoutineBlock[]) => void;
  onAddStudyLog: (log: StudySessionLog) => void;
}

export const RoutineStudyPage: React.FC<Props> = ({ state, onUpdateRoutine, onAddStudyLog }) => {
  const today = getTodayISO();
  const blocks = [...(state.routineBlocksByDate[today] ?? [])].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );
  const conflicts = detectScheduleConflicts(blocks);
  const readiness = calculateReadiness(state.sleepLogs[today]);

  // Study Timer state (Pomodoro 25m or Deep Work 50m)
  const [mode, setMode] = useState<'pomodoro' | 'deep_work' | 'review'>('deep_work');
  const defaultSec = mode === 'pomodoro' ? 25 * 60 : mode === 'deep_work' ? 50 * 60 : 20 * 60;
  const [secondsLeft, setSecondsLeft] = useState<number>(defaultSec);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState('Core Subject');

  // New routine block form
  const [newTitle, setNewTitle] = useState('');
  const [newStart, setNewStart] = useState('21:15');
  const [newEnd, setNewEnd] = useState('21:45');
  const [newCat, setNewCat] = useState<RoutineBlock['category']>('study');

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          const mins = Math.round(defaultSec / 60);
          onAddStudyLog({
            id: `study-${Date.now()}`,
            date: today,
            subject,
            minutes: mins,
            mode,
            timestamp: new Date().toISOString()
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, defaultSec, mode, subject, today]);

  const switchMode = (m: 'pomodoro' | 'deep_work' | 'review') => {
    setRunning(false);
    setMode(m);
    setSecondsLeft(m === 'pomodoro' ? 25 * 60 : m === 'deep_work' ? 50 * 60 : 20 * 60);
  };

  const todayStudyMin = state.studyLogs
    .filter((l) => l.date === today)
    .reduce((acc, l) => acc + l.minutes, 0);
  const targetMin = state.profile.studyTargetHours * 60;

  const toggleBlock = (id: string) => {
    onUpdateRoutine(
      today,
      blocks.map((b) => (b.id === id ? { ...b, completed: !b.completed } : b))
    );
  };

  const shiftBlockTime = (id: string, field: 'startTime' | 'endTime', val: string) => {
    onUpdateRoutine(
      today,
      blocks.map((b) => (b.id === id ? { ...b, [field]: val } : b))
    );
  };

  const deleteBlock = (id: string) => {
    onUpdateRoutine(
      today,
      blocks.filter((b) => b.id !== id)
    );
  };

  const addBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onUpdateRoutine(today, [
      ...blocks,
      {
        id: `rb-${Date.now()}`,
        title: newTitle.trim(),
        category: newCat,
        startTime: newStart,
        endTime: newEnd,
        completed: false
      }
    ]);
    setNewTitle('');
  };

  const logManualStudy = (mins: number) => {
    onAddStudyLog({
      id: `study-${Date.now()}`,
      date: today,
      subject,
      minutes: mins,
      mode,
      timestamp: new Date().toISOString()
    });
  };

  const mm = Math.floor(secondsLeft / 60);
  const ss = secondsLeft % 60;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Daily Routine & Study Planner</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Balances your 3:00 AM wake-up, split sleep, 6h study goal, 4:00 PM gym, and 6:30–8:00 PM commitment.
        </p>
      </div>

      {readiness.label === 'Low Recovery' && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-200 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            Fatigue-Aware Mode: Sleep is {readiness.totalSleepHours}h. Use 25-min Pomodoro blocks instead of 50-min deep work, and move missed afternoon study to 8:30–9:30 PM review rather than cutting into sleep.
          </span>
        </div>
      )}

      {conflicts.length > 0 && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-300 space-y-1">
          <div className="font-semibold">Schedule Conflict Detected</div>
          {conflicts.map((c, idx) => (
            <div key={idx}>{c}</div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Study Timer & Progress */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-violet-400" /> Study Focus Timer
              </h2>
              <span className="text-xs font-mono text-violet-400 tabular-nums">
                {(todayStudyMin / 60).toFixed(1)}h / {state.profile.studyTargetHours}h
              </span>
            </div>

            <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
              <div
                className="h-full bg-violet-500 transition-all"
                style={{ width: `${Math.min(100, Math.round((todayStudyMin / targetMin) * 100))}%` }}
              />
            </div>

            <div className="flex gap-1.5">
              {[
                { id: 'deep_work', label: 'Deep Work (50m)' },
                { id: 'pomodoro', label: 'Pomodoro (25m)' },
                { id: 'review', label: 'Recall (20m)' }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => switchMode(m.id as 'pomodoro' | 'deep_work' | 'review')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium ${
                    mode === m.id
                      ? 'bg-violet-500 text-white font-semibold'
                      : 'bg-[var(--surface-elevated)] text-[var(--text-muted)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject / Topic"
              className="w-full rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-2 text-sm"
            />

            <div className="text-center py-4">
              <div className="text-5xl font-bold font-mono tabular-nums tracking-tight">
                {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
              </div>
              <div className="flex items-center justify-center gap-3 mt-4">
                <button
                  onClick={() => setRunning(!running)}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-500 hover:bg-violet-600 text-white font-semibold px-5 py-2.5 text-sm"
                >
                  {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  {running ? 'Pause' : 'Start Focus'}
                </button>
                <button
                  onClick={() => switchMode(mode)}
                  className="p-2.5 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)]"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border)] text-xs">
              <span className="text-[var(--text-muted)]">Quick Log Offline Study:</span>
              <div className="flex gap-1.5">
                <button onClick={() => logManualStudy(30)} className="px-2.5 py-1 rounded bg-[var(--surface-elevated)] hover:bg-[var(--surface-muted)] font-semibold">+30m</button>
                <button onClick={() => logManualStudy(60)} className="px-2.5 py-1 rounded bg-[var(--surface-elevated)] hover:bg-[var(--surface-muted)] font-semibold">+1h</button>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Time-Block Timeline */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-3">
            <h2 className="font-semibold text-base">Today’s Time-Block Schedule</h2>
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {blocks.map((b) => (
                <div
                  key={b.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl p-3 border transition-colors ${
                    b.completed
                      ? 'bg-emerald-500/10 border-emerald-500/20 opacity-80'
                      : 'bg-[var(--surface-elevated)] border-[var(--border)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button onClick={() => toggleBlock(b.id)} className="shrink-0 text-emerald-400" aria-label="Toggle block">
                      {b.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5 text-[var(--text-muted)]" />}
                    </button>
                    <div className="min-w-0">
                      <div className={`text-sm font-medium truncate ${b.completed ? 'line-through' : ''}`}>{b.title}</div>
                      <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">{b.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="time"
                      value={b.startTime}
                      onChange={(e) => shiftBlockTime(b.id, 'startTime', e.target.value)}
                      className="rounded bg-[var(--surface)] border border-[var(--border)] px-1.5 py-1 text-xs font-mono"
                    />
                    <span className="text-xs text-[var(--text-muted)]">–</span>
                    <input
                      type="time"
                      value={b.endTime}
                      onChange={(e) => shiftBlockTime(b.id, 'endTime', e.target.value)}
                      className="rounded bg-[var(--surface)] border border-[var(--border)] px-1.5 py-1 text-xs font-mono"
                    />
                    <button onClick={() => deleteBlock(b.id)} className="p-1 text-[var(--text-muted)] hover:text-rose-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={addBlock} className="pt-3 border-t border-[var(--border)] flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Add block (e.g., Revision)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="flex-1 min-w-[160px] rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-1.5 text-xs"
              />
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as RoutineBlock['category'])}
                className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1.5 text-xs"
              >
                <option value="study">Study</option>
                <option value="sleep">Sleep</option>
                <option value="meal">Meal</option>
                <option value="walk">Walk</option>
                <option value="leisure">Leisure</option>
              </select>
              <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1.5 text-xs font-mono" />
              <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} className="rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] px-2 py-1.5 text-xs font-mono" />
              <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 text-slate-950 font-semibold px-3 py-1.5 text-xs">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
