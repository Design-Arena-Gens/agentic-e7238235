'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import {
  CalendarCheck2,
  Dumbbell,
  Flame,
  Sparkles,
  Timer,
  Trophy
} from 'lucide-react';

type WorkoutIntensity = 'Light' | 'Medium' | 'Heavy';

type WorkoutEntry = {
  id: string;
  date: string;
  type: string;
  intensity: WorkoutIntensity;
  duration: number;
  notes: string;
  createdAt: number;
};

const STORAGE_KEY = 'pulseforge_entries_v1';

const intensityColors: Record<WorkoutIntensity, string> = {
  Light: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  Medium: 'bg-indigo-500/20 text-indigo-200 border-indigo-500/30',
  Heavy: 'bg-rose-500/20 text-rose-300 border-rose-500/40'
};

const intensityLabels: Record<WorkoutIntensity, string> = {
  Light: 'Light',
  Medium: 'Amped',
  Heavy: 'Beast Mode'
};

const quickTypes = [
  { label: 'Strength', icon: Dumbbell, intensity: 'Heavy' as WorkoutIntensity },
  { label: 'Cardio Burn', icon: Flame, intensity: 'Medium' as WorkoutIntensity },
  { label: 'Mobility', icon: Sparkles, intensity: 'Light' as WorkoutIntensity }
];

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(
    new Date(value + 'T00:00:00')
  );
}

function calculateStreak(entries: WorkoutEntry[]): number {
  const dates = new Set(entries.map((entry) => entry.date));
  let streak = 0;
  let cursor = new Date();
  const stop = new Date(cursor);
  stop.setDate(stop.getDate() - 365);
  while (cursor >= stop) {
    const iso = cursor.toISOString().slice(0, 10);
    if (dates.has(iso)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }
    if (iso === todayISO()) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }
    break;
  }
  return streak;
}

function totalMinutesThisWeek(entries: WorkoutEntry[]): number {
  const now = new Date();
  const start = new Date(now);
  const day = start.getDay();
  const diff = (day + 6) % 7;
  start.setDate(start.getDate() - diff);
  start.setHours(0, 0, 0, 0);
  return entries
    .filter((entry) => {
      const date = new Date(entry.date + 'T00:00:00');
      return date >= start && date <= now;
    })
    .reduce((sum, entry) => sum + entry.duration, 0);
}

function energyScore(entries: WorkoutEntry[]): number {
  if (!entries.length) return 0;
  const score = entries.reduce((acc, entry) => {
    const intensityMultiplier = entry.intensity === 'Heavy' ? 1.4 : entry.intensity === 'Medium' ? 1.1 : 0.8;
    return acc + entry.duration * intensityMultiplier;
  }, 0);
  return Math.round(score / entries.length);
}

export default function WorkoutDashboard() {
  const [entries, setEntries] = useState<WorkoutEntry[]>([]);
  const [date, setDate] = useState<string>(todayISO());
  const [type, setType] = useState<string>('');
  const [intensity, setIntensity] = useState<WorkoutIntensity>('Medium');
  const [duration, setDuration] = useState<number>(45);
  const [notes, setNotes] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: WorkoutEntry[] = JSON.parse(stored);
        setEntries(parsed);
      }
    } catch (error) {
      console.error('Failed to load workouts', error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    if (!isSaved) return;
    const timeout = setTimeout(() => setIsSaved(false), 1800);
    return () => clearTimeout(timeout);
  }, [isSaved]);

  const stats = useMemo(() => {
    const sorted = [...entries].sort((a, b) => (a.date < b.date ? 1 : -1));
    const streak = calculateStreak(entries);
    const minutes = totalMinutesThisWeek(entries);
    const energy = energyScore(entries);
    return {
      total: entries.length,
      streak,
      minutes,
      energy,
      recent: sorted.slice(0, 6)
    };
  }, [entries]);

  const entriesByDate = useMemo(() => {
    return [...entries].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [entries]);

  function resetForm() {
    setType('');
    setIntensity('Medium');
    setDuration(45);
    setNotes('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!type.trim()) return;
    const entry: WorkoutEntry = {
      id: crypto.randomUUID(),
      date,
      type: type.trim(),
      intensity,
      duration,
      notes: notes.trim(),
      createdAt: Date.now()
    };
    setEntries((prev) => [entry, ...prev]);
    resetForm();
    setIsSaved(true);
  }

  function deleteEntry(id: string) {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="absolute inset-0 bg-grid [background-size:30px_30px] opacity-30 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/20 via-transparent to-neon-blue/30 pointer-events-none animate-tilt" />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 py-16">
        <header className="glass-panel neon-border border-transparent bg-black/20 px-10 py-12 shadow-2xl">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="uppercase tracking-[0.45em] text-sm text-white/60">Daily domination</p>
              <h1 className="mt-4 text-4xl font-extrabold md:text-6xl">
                <span className="gradient-text">PulseForge</span>{' '}
                <span className="text-white">Workout Chronicle</span>
              </h1>
              <p className="mt-3 max-w-xl text-white/70">
                Log every rep, track every surge, and ride the momentum. This is your arena—fuel it with consistency and
                hype.
              </p>
            </div>
            <div className="grid w-full max-w-sm grid-cols-2 gap-4 text-sm uppercase tracking-wide text-white/70">
              <div className="glass-panel border-transparent p-4 text-center">
                <p className="text-xs text-white/50">Streak</p>
                <p className="mt-2 text-3xl font-extrabold text-neon-blue">{stats.streak}</p>
              </div>
              <div className="glass-panel border-transparent p-4 text-center">
                <p className="text-xs text-white/50">This week</p>
                <p className="mt-2 text-3xl font-extrabold text-neon-pink">{stats.minutes}m</p>
              </div>
              <div className="glass-panel border-transparent p-4 text-center col-span-2">
                <p className="text-xs text-white/50">Energy Charge</p>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <div className="relative h-3 w-40 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-neon-yellow via-neon-pink to-neon-blue"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, stats.energy)}%` }}
                      transition={{ type: 'spring', stiffness: 80, damping: 12 }}
                    />
                  </div>
                  <span className="text-xl font-black text-white">{stats.energy}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-[2fr_3fr]">
          <motion.form
            onSubmit={handleSubmit}
            className="glass-panel neon-border border-transparent space-y-6 px-8 py-10 shadow-xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-neon-yellow">Lock it in</p>
              <h2 className="mt-2 text-3xl font-extrabold text-white">Log today&apos;s battle</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-white/70">Date</span>
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="glass-panel border-white/10 bg-black/30 px-4 py-3 text-sm uppercase tracking-wide text-white outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/50"
                  max={todayISO()}
                  required
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-white/70">Session length (minutes)</span>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={duration}
                  onChange={(event) => setDuration(Number(event.target.value))}
                  className="glass-panel border-white/10 bg-black/30 px-4 py-3 text-sm uppercase tracking-wide text-white outline-none focus:border-neon-pink focus:ring-2 focus:ring-neon-pink/50"
                  required
                />
              </label>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-white/70">Workout focus</span>
              <input
                type="text"
                placeholder="Eg. Upper body push, HIIT sprints, yoga flow..."
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="glass-panel border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-neon-yellow focus:ring-2 focus:ring-neon-yellow/50"
                required
              />
            </label>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-white/70">Intensity</p>
              <div className="grid grid-cols-3 gap-3">
                {(Object.keys(intensityColors) as WorkoutIntensity[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setIntensity(level)}
                    className={clsx(
                      'glass-panel border transition-all duration-200 px-4 py-3 text-sm font-semibold uppercase tracking-wide',
                      intensity === level ? intensityColors[level] : 'text-white/50 hover:text-white'
                    )}
                  >
                    {intensityLabels[level]}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-white/70">Notes & highlights</span>
              <textarea
                placeholder="Key wins, PRs shattered, what you felt..."
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={4}
                className="glass-panel border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/40"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-3">
              {quickTypes.map(({ label, icon: Icon, intensity: quickIntensity }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setType(label);
                    setIntensity(quickIntensity);
                  }}
                  className="glass-panel border-white/10 bg-gradient-to-br from-white/10 via-transparent to-transparent px-3 py-3 text-left transition hover:border-neon-blue/60 hover:bg-white/20"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-white/10 p-2">
                      <Icon className="h-5 w-5 text-neon-yellow" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{label}</p>
                      <p className="text-xs text-white/50">{intensityLabels[quickIntensity]}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                className="relative overflow-hidden rounded-full border border-white/20 bg-gradient-to-r from-neon-pink via-neon-yellow to-neon-blue px-6 py-3 text-sm font-bold uppercase tracking-[0.4em] text-black shadow-lg transition hover:scale-[1.01]"
              >
                Forge the log
              </button>
              <AnimatePresence>
                {isSaved && (
                  <motion.p
                    className="text-xs uppercase tracking-[0.4em] text-neon-blue"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                  >
                    Logged! Keep the fire burning.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.form>

          <motion.section
            className="glass-panel neon-border border-transparent flex flex-col gap-8 px-8 py-10 shadow-xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-neon-blue">Momentum</p>
                <h2 className="mt-2 text-3xl font-extrabold text-white">Recent triumphs</h2>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs uppercase tracking-wide text-white/60">
                <CalendarCheck2 className="h-4 w-4 text-neon-yellow" />
                <span>{stats.total} entries</span>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="glass-panel border-white/10 p-5">
                <div className="flex items-center gap-3 text-sm uppercase tracking-wide text-white/70">
                  <Timer className="h-4 w-4 text-neon-pink" />
                  <span>Week total</span>
                </div>
                <p className="mt-3 text-3xl font-black text-white">{stats.minutes} mins</p>
                <p className="text-xs text-white/50">Keep stacking minutes to amplify gains.</p>
              </div>
              <div className="glass-panel border-white/10 p-5">
                <div className="flex items-center gap-3 text-sm uppercase tracking-wide text-white/70">
                  <Trophy className="h-4 w-4 text-neon-yellow" />
                  <span>Current streak</span>
                </div>
                <p className="mt-3 text-3xl font-black text-white">{stats.streak} days</p>
                <p className="text-xs text-white/50">Ride the streak—don&apos;t let the chain snap.</p>
              </div>
            </div>

            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {entriesByDate.length === 0 ? (
                  <motion.div
                    key="empty"
                    className="glass-panel border-dashed border-white/10 px-6 py-16 text-center text-white/50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <p className="text-sm uppercase tracking-[0.3em]">No logs yet</p>
                    <p className="mt-2 text-lg font-semibold text-white/60">Command your first session and fuel the feed.</p>
                  </motion.div>
                ) : (
                  entriesByDate.map((entry, index) => (
                    <motion.article
                      key={entry.id}
                      className="glass-panel border-white/10 p-6 shadow-lg transition hover:border-neon-blue/30 hover:bg-white/10"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.04 }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.3em] text-white/50">{formatDate(entry.date)}</p>
                          <h3 className="mt-1 text-xl font-bold text-white">{entry.type}</h3>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-wide text-white/60">
                            {entry.duration} mins
                          </span>
                          <span
                            className={clsx(
                              'rounded-full border px-3 py-1 text-xs uppercase tracking-wide',
                              intensityColors[entry.intensity]
                            )}
                          >
                            {intensityLabels[entry.intensity]}
                          </span>
                        </div>
                      </div>
                      {entry.notes && (
                        <p className="mt-3 text-sm text-white/70">{entry.notes}</p>
                      )}
                      <div className="mt-4 flex items-center justify-between text-xs text-white/40">
                        <span>{new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <button
                          type="button"
                          onClick={() => deleteEntry(entry.id)}
                          className="text-xs uppercase tracking-[0.3em] text-rose-300/70 hover:text-rose-300"
                        >
                          Delete
                        </button>
                      </div>
                    </motion.article>
                  ))
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        </section>
      </div>
    </main>
  );
}
