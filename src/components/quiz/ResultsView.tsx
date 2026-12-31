import { useMemo, useState, type ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Circle, RotateCcw, Target, Timer, TrendingUp, XCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Card, CardBody, Pill } from '@/components/ui/primitives';
import { cn, formatDuration, gradeFor, percent } from '@/lib/utils';
import { subjects } from '@/lib/data/subjects';
import type { AttemptAnswer, Question } from '@/lib/types';

export interface ResultsViewProps {
  questions: Question[];
  answers: AttemptAnswer[];
  title: string;
  durationSeconds: number;
  examMode: boolean;
  onRetry?: () => void;
}

export default function ResultsView({ questions, answers, title, durationSeconds, examMode, onRetry }: ResultsViewProps) {
  const [reviewOpen, setReviewOpen] = useState(false);

  const stats = useMemo(() => {
    const map = new Map(answers.map((a) => [a.questionId, a]));
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;

    const bySubject = new Map<string, { correct: number; total: number }>();

    questions.forEach((q) => {
      const a = map.get(q.id);
      const bucket = bySubject.get(q.subjectId) ?? { correct: 0, total: 0 };
      bucket.total += 1;
      if (!a || a.selectedIndex === null) {
        unanswered += 1;
      } else if (a.selectedIndex === q.correctIndex) {
        correct += 1;
        bucket.correct += 1;
      } else {
        incorrect += 1;
      }
      bySubject.set(q.subjectId, bucket);
    });

    const total = questions.length;
    const attempted = total - unanswered;
    return {
      total,
      attempted,
      correct,
      incorrect,
      unanswered,
      score: correct,
      percentage: percent(correct, total),
      accuracy: percent(correct, attempted),
      bySubject: [...bySubject.entries()].map(([subjectId, v]) => {
        const s = subjects.find((x) => x.id === subjectId);
        return {
          subjectId,
          name: s?.name ?? subjectId,
          accuracy: percent(v.correct, v.total),
          correct: v.correct,
          total: v.total,
        };
      }),
    };
  }, [questions, answers]);

  const grade = gradeFor(stats.percentage);
  const gradeTone = {
    great: 'text-emerald-600 dark:text-emerald-400',
    good: 'text-brand-600 dark:text-brand-400',
    fair: 'text-amber-600 dark:text-amber-400',
    weak: 'text-red-600 dark:text-red-400',
  }[grade.tone];

  const weakest = [...stats.bySubject].sort((a, b) => a.accuracy - b.accuracy)[0];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <Card>
        <CardBody>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">{examMode ? 'Mock exam result' : 'Practice result'}</p>
              <h2 className="mt-1 text-xl font-bold">{title}</h2>
            </div>
            <div className="text-right">
              <p className={cn('font-[family-name:var(--font-display)] text-4xl font-extrabold', gradeTone)}>
                {stats.percentage}%
              </p>
              <p className="text-sm font-semibold text-muted">{grade.label}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Stat icon={<Target className="size-4" />} label="Score" value={`${stats.score}/${stats.total}`} />
            <Stat icon={<CheckCircle2 className="size-4 text-emerald-500" />} label="Correct" value={stats.correct} />
            <Stat icon={<XCircle className="size-4 text-red-500" />} label="Incorrect" value={stats.incorrect} />
            <Stat icon={<Circle className="size-4 text-muted" />} label="Unanswered" value={stats.unanswered} />
            <Stat icon={<TrendingUp className="size-4" />} label="Accuracy" value={`${stats.accuracy}%`} />
            <Stat icon={<Timer className="size-4" />} label="Time" value={formatDuration(durationSeconds)} />
          </div>

          {weakest && (
            <p className="mt-4 rounded-xl bg-gold-500/10 px-4 py-3 text-sm">
              <span className="font-semibold">Focus area:</span> your weakest subject was{' '}
              <span className="font-semibold">{weakest.name}</span> at {weakest.accuracy}%. Add these to revision and
              revisit the lessons.
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => setReviewOpen((v) => !v)} variant="outline">
              {reviewOpen ? 'Hide' : 'Review'} answers
            </Button>
            {onRetry && (
              <Button onClick={onRetry} variant="primary">
                <RotateCcw className="size-4" /> Retry
              </Button>
            )}
            <Button href="/revision" variant="ghost">
              Go to revision queue
            </Button>
            <Button href="/dashboard" variant="ghost">
              View dashboard
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Subject breakdown chart */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardBody>
            <h3 className="mb-4 font-bold">Subject-wise accuracy</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.bySubject} margin={{ top: 4, right: 8, bottom: 0, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-12} textAnchor="end" height={54} stroke="var(--text-muted)" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="var(--text-muted)" />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    formatter={(v: number) => [`${v}%`, 'Accuracy']}
                  />
                  <Bar dataKey="accuracy" radius={[8, 8, 0, 0]}>
                    {stats.bySubject.map((s) => (
                      <Cell key={s.subjectId} fill={s.accuracy >= 70 ? '#19A88A' : s.accuracy >= 50 ? '#E8B65A' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h3 className="mb-4 font-bold">Breakdown</h3>
            <ul className="space-y-3">
              {stats.bySubject.map((s) => (
                <li key={s.subjectId} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate">{s.name}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-muted">
                      {s.correct}/{s.total}
                    </span>
                    <Pill tone={s.accuracy >= 70 ? 'success' : s.accuracy >= 50 ? 'warning' : 'danger'}>{s.accuracy}%</Pill>
                  </span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      {/* Answer review */}
      {reviewOpen && (
        <Card>
          <CardBody>
            <h3 className="mb-4 font-bold">Answer review</h3>
            <ol className="space-y-5">
              {questions.map((q, i) => {
                const a = answers.find((x) => x.questionId === q.id);
                const selected = a?.selectedIndex ?? null;
                const isCorrect = selected === q.correctIndex;
                return (
                  <li key={q.id} className="border-b border-[var(--border)] pb-5 last:border-0 last:pb-0">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ink-500/10 text-xs font-bold">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{q.statement}</p>
                        <ul className="mt-3 space-y-1.5">
                          {q.options.map((opt, oi) => {
                            const correct = oi === q.correctIndex;
                            const chosen = oi === selected;
                            return (
                              <li
                                key={oi}
                                className={cn(
                                  'flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm',
                                  correct && 'border-emerald-500/40 bg-emerald-500/10',
                                  chosen && !correct && 'border-red-500/40 bg-red-500/10',
                                  !correct && !chosen && 'border-[var(--border)]',
                                )}
                              >
                                <span className="font-semibold">{String.fromCharCode(65 + oi)}.</span>
                                <span>{opt}</span>
                                {chosen && <span className="ml-auto text-xs text-muted">your answer</span>}
                              </li>
                            );
                          })}
                        </ul>
                        <p className="mt-2 text-xs text-muted">
                          <span className={cn('font-semibold', isCorrect ? 'text-emerald-600' : 'text-red-600')}>
                            {selected === null ? 'Not answered' : isCorrect ? 'Correct' : 'Incorrect'}
                          </span>{' '}
                          — {q.explanation}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
      <p className="flex items-center gap-1.5 text-xs text-muted">
        {icon} {label}
      </p>
      <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
    </div>
  );
}
