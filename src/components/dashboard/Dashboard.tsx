import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Award,
  BookOpenCheck,
  Flame,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  RotateCcw,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Button from '@/components/ui/Button';
import { Card, CardBody, EmptyState, Pill, Progress } from '@/components/ui/primitives';
import { cn, formatDate, formatDuration, percent } from '@/lib/utils';
import { getAttempts, getProgress, subscribe } from '@/lib/progress';
import { getQuestionById } from '@/lib/data/questions';
import { subjects } from '@/lib/data/subjects';
import { badges } from '@/lib/data/badges';
import { lessons } from '@/lib/data/lessons';
import type { Attempt, UserProgress } from '@/lib/types';

export default function Dashboard() {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function sync() {
      setAttempts(getAttempts());
      setProgress(getProgress());
      setReady(true);
    }
    sync();
    const unsub = subscribe(sync);
    return () => {
      unsub();
    };
  }, []);

  const metrics = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    const bySubject = new Map<string, { correct: number; total: number }>();

    attempts.forEach((a) => {
      a.answers.forEach((ans) => {
        if (ans.selectedIndex === null) return;
        const q = getQuestionById(ans.questionId);
        if (!q) return;
        attempted += 1;
        const bucket = bySubject.get(q.subjectId) ?? { correct: 0, total: 0 };
        bucket.total += 1;
        const isCorrect = ans.selectedIndex === q.correctIndex;
        if (isCorrect) {
          correct += 1;
          bucket.correct += 1;
        }
        bySubject.set(q.subjectId, bucket);
      });
    });

    const mockCount = attempts.filter((a) => a.config.mode === 'mock').length;
    const lessonsCompleted = progress?.completedLessonIds.length ?? 0;

    return {
      attempted,
      correct,
      accuracy: percent(correct, attempted),
      mockCount,
      lessonsCompleted,
      totalLessons: lessons.length,
      bySubject: [...bySubject.entries()].map(([subjectId, v]) => ({
        subjectId,
        name: subjects.find((s) => s.id === subjectId)?.name ?? subjectId,
        accuracy: percent(v.correct, v.total),
        total: v.total,
      })),
    };
  }, [attempts, progress]);

  const weakSubjects = [...metrics.bySubject].sort((a, b) => a.accuracy - b.accuracy).slice(0, 3);

  const earnedBadges = useMemo(() => {
    const earned = new Set(progress?.earnedBadgeIds ?? []);
    return badges.map((b) => {
      const value =
        b.metric === 'questions_attempted'
          ? metrics.attempted
          : b.metric === 'lessons_completed'
            ? metrics.lessonsCompleted
            : b.metric === 'accuracy'
              ? metrics.accuracy
              : b.metric === 'mock_exams'
                ? metrics.mockCount
                : progress?.streakDays ?? 0;
      return { badge: b, earned: earned.has(b.id) || value >= b.threshold, value };
    });
  }, [progress, metrics]);

  if (!ready) return null;

  const lastLesson = progress?.lastLessonSlug ? lessons.find((l) => l.slug === progress.lastLessonSlug) : undefined;

  if (attempts.length === 0 && metrics.lessonsCompleted === 0) {
    return (
      <EmptyState
        icon={<LayoutDashboard className="size-10" />}
        title="Your dashboard is waiting"
        description="Start a lesson or attempt a practice quiz and your progress, accuracy and analytics will appear here."
        action={
          <div className="flex gap-3">
            <Button href="/learn">Start learning</Button>
            <Button href="/practice" variant="outline">
              Practice MCQs
            </Button>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={<ListChecks className="size-5" />} label="Questions attempted" value={metrics.attempted} />
        <Kpi icon={<Target className="size-5" />} label="Overall accuracy" value={`${metrics.accuracy}%`} tone="brand" />
        <Kpi icon={<BookOpenCheck className="size-5" />} label="Lessons completed" value={`${metrics.lessonsCompleted}/${metrics.totalLessons}`} />
        <Kpi icon={<Flame className="size-5" />} label="Study streak" value={`${progress?.streakDays ?? 0} day(s)`} tone="gold" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Subject chart */}
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <h2 className="font-bold">Subject-wise accuracy</h2>
              <Pill tone="neutral">{metrics.bySubject.length} subjects attempted</Pill>
            </div>
            {metrics.bySubject.length ? (
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.bySubject} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-12} textAnchor="end" height={54} stroke="var(--text-muted)" />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                    <Tooltip
                      contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }}
                      formatter={(v: number) => [`${v}%`, 'Accuracy']}
                    />
                    <Bar dataKey="accuracy" radius={[8, 8, 0, 0]}>
                      {metrics.bySubject.map((s) => (
                        <Cell key={s.subjectId} fill={s.accuracy >= 70 ? '#19A88A' : s.accuracy >= 50 ? '#E8B65A' : '#ef4444'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted">Attempt some practice questions to see your subject breakdown.</p>
            )}
          </CardBody>
        </Card>

        {/* Continue learning + revision */}
        <div className="space-y-6">
          <Card>
            <CardBody>
              <h2 className="font-bold">Continue learning</h2>
              {lastLesson ? (
                <>
                  <p className="mt-2 text-sm text-muted">Pick up where you left off:</p>
                  <a
                    href={`/learn/lesson/${lastLesson.slug}`}
                    className="mt-3 block rounded-xl border border-[var(--border)] p-3 transition hover:border-brand-500"
                  >
                    <p className="font-semibold">{lastLesson.title}</p>
                    <p className="text-xs text-muted">{subjects.find((s) => s.id === lastLesson.subjectId)?.name}</p>
                  </a>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted">No lesson opened yet.</p>
              )}
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-muted">
                  <span>Course progress</span>
                  <span>{percent(metrics.lessonsCompleted, metrics.totalLessons)}%</span>
                </div>
                <Progress value={percent(metrics.lessonsCompleted, metrics.totalLessons)} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Revision queue</h2>
                <Pill tone="warning">{progress?.revisionQueue.length ?? 0} questions</Pill>
              </div>
              <p className="mt-2 text-sm text-muted">Questions you answered incorrectly are saved here for targeted revision.</p>
              <Button href="/revision" variant="outline" size="sm" className="mt-3">
                <RotateCcw className="size-4" /> Start revision
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Weak areas + recent */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardBody>
            <h2 className="flex items-center gap-2 font-bold">
              <TrendingUp className="size-5" /> Focus areas
            </h2>
            {weakSubjects.length ? (
              <ul className="mt-4 space-y-3">
                {weakSubjects.map((s) => (
                  <li key={s.subjectId} className="flex items-center justify-between gap-3">
                    <span className="text-sm">{s.name}</span>
                    <span className="flex items-center gap-2">
                      <span className="w-32"><Progress value={s.accuracy} tone={s.accuracy >= 70 ? 'brand' : s.accuracy >= 50 ? 'gold' : 'pine'} /></span>
                      <span className="text-xs font-semibold tabular-nums">{s.accuracy}%</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">No data yet.</p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h2 className="flex items-center gap-2 font-bold">
              <GraduationCap className="size-5" /> Recent tests
            </h2>
            <ul className="mt-4 divide-y divide-[var(--border)]">
              {attempts.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{a.config.title ?? a.config.mode}</p>
                    <p className="text-xs text-muted">
                      {formatDate(a.startedAt)} · {formatDuration(a.durationSeconds)}
                    </p>
                  </div>
                  <Pill tone={percent(a.score, a.total) >= 70 ? 'success' : percent(a.score, a.total) >= 50 ? 'warning' : 'danger'}>
                    {a.score}/{a.total}
                  </Pill>
                </li>
              ))}
              {attempts.length === 0 && <li className="py-3 text-sm text-muted">No attempts yet.</li>}
            </ul>
          </CardBody>
        </Card>
      </div>

      {/* Badges */}
      <Card>
        <CardBody>
          <h2 className="flex items-center gap-2 font-bold">
            <Award className="size-5" /> Achievements
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {earnedBadges.map(({ badge, earned }) => (
              <div
                key={badge.id}
                className={cn(
                  'rounded-xl border p-4 text-center transition',
                  earned ? 'border-brand-500/40 bg-brand-500/8' : 'border-[var(--border)] opacity-60',
                )}
              >
                <Award className={cn('mx-auto size-6', earned ? 'text-gold-500' : 'text-muted')} />
                <p className="mt-2 text-sm font-semibold">{badge.name}</p>
                <p className="mt-0.5 text-xs text-muted">{badge.requirement}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

function Kpi({ icon, label, value, tone = 'pine' }: { icon: ReactNode; label: string; value: ReactNode; tone?: 'pine' | 'brand' | 'gold' }) {
  const toneClass = { pine: 'bg-pine-500/12 text-pine-500 dark:text-ink-200', brand: 'bg-brand-500/12 text-brand-600 dark:text-brand-400', gold: 'bg-gold-500/15 text-gold-700 dark:text-gold-400' }[tone];
  return (
    <Card>
      <CardBody className="flex items-center gap-4">
        <span className={cn('inline-flex size-11 items-center justify-center rounded-xl', toneClass)}>{icon}</span>
        <div>
          <p className="text-xs text-muted">{label}</p>
          <p className="text-xl font-bold tabular-nums">{value}</p>
        </div>
      </CardBody>
    </Card>
  );
}
