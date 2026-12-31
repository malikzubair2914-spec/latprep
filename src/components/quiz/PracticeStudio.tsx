import { useMemo, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Clock, ListChecks, Shuffle, Sparkles, Wand2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Card, CardBody, Pill } from '@/components/ui/primitives';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';
import { subjects } from '@/lib/data/subjects';
import { getChaptersBySubject, getTopicsByChapter } from '@/lib/data/curriculum';
import { selectQuestions } from '@/lib/data';
import { apiMode, fetchQuestions } from '@/lib/api';
import type { Difficulty, Question, QuizConfig } from '@/lib/types';
import QuizEngine from './QuizEngine';

export interface PracticeStudioProps {
  initialSlugs?: string[];
  presetTimed?: boolean;
  presetDuration?: number;
}

export default function PracticeStudio(props: PracticeStudioProps) {
  return (
    <ToastProvider>
      <Studio {...props} />
    </ToastProvider>
  );
}

function Studio({ initialSlugs = [], presetTimed = false, presetDuration = 20 }: PracticeStudioProps) {
  const { toast } = useToast();
  const [selected, setSelected] = useState<string[]>(initialSlugs);
  const [count, setCount] = useState(20);
  const [difficulty, setDifficulty] = useState<Difficulty | 'mixed'>('mixed');
  const [timed, setTimed] = useState(presetTimed);
  const [duration, setDuration] = useState(presetDuration);
  const [order, setOrder] = useState<'random' | 'sequential'>('random');
  const [instant, setInstant] = useState(true);
  const [topicFilter, setTopicFilter] = useState<string[]>([]);
  const [running, setRunning] = useState<{ questions: Question[]; config: QuizConfig } | null>(null);
  const [starting, setStarting] = useState(false);

  const availableQuestions = useMemo(
    () => selectQuestions({ subjectIds: selected.length ? selected : undefined, topicIds: topicFilter.length ? topicFilter : undefined, count: 9999, order: 'sequential' }),
    [selected, topicFilter],
  );

  const topicsForSubjects = useMemo(
    () => selected.flatMap((sid) => getChaptersBySubject(sid).flatMap((ch) => getTopicsByChapter(ch.id))),
    [selected],
  );

  function toggleSubject(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setTopicFilter([]);
  }

  function toggleTopic(id: string) {
    setTopicFilter((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function start() {
    if (!selected.length) {
      toast({ title: 'Pick at least one subject', tone: 'warning' });
      return;
    }

    // Supabase mode: questions (and their answer keys) come from the secure
    // get_practice_questions() function — keys are NEVER part of the payload.
    let questions: Question[];
    if (apiMode === 'supabase') {
      setStarting(true);
      try {
        questions = await fetchQuestions({
          subjectIds: selected,
          topicIds: topicFilter.length ? topicFilter : undefined,
          difficulties: difficulty === 'mixed' ? undefined : [difficulty],
          limit: count,
        });
      } catch (err) {
        toast({ title: 'Could not load questions', description: String(err), tone: 'warning' });
        setStarting(false);
        return;
      }
      setStarting(false);
    } else {
      questions = selectQuestions({
        subjectIds: selected,
        topicIds: topicFilter.length ? topicFilter : undefined,
        difficulty,
        count,
        order,
        seed: Math.floor(Math.random() * 1e9),
      });
    }

    if (!questions.length) {
      toast({ title: 'No questions match those filters', description: 'Try widening your selection.', tone: 'warning' });
      return;
    }
    setRunning({
      questions,
      config: {
        mode: timed ? 'subject-test' : 'custom',
        subjectIds: selected,
        topicIds: topicFilter,
        count: questions.length,
        difficulty,
        timed,
        durationMinutes: timed ? duration : undefined,
        order,
        instantFeedback: !timed && instant,
        title: 'Custom practice',
      },
    });
  }

  if (running) {
    return (
      <QuizEngine
        questions={running.questions}
        config={running.config}
        title={running.config.title ?? 'Practice'}
        examMode={timed}
        durationSeconds={timed ? duration * 60 : null}
        backHref="/practice"
      />
    );
  }

  const maxCount = Math.min(50, availableQuestions.length);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-5">
        {/* Subjects */}
        <Card>
          <CardBody>
            <h2 className="font-bold">1 · Choose subjects</h2>
            <p className="mt-1 text-sm text-muted">Select one or more. Leave none to include all subjects.</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {subjects.map((s) => {
                const on = selected.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleSubject(s.id)}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition',
                      on ? 'border-brand-500 bg-brand-500/10' : 'border-[var(--border)] hover:bg-ink-500/5',
                    )}
                  >
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-muted">{s.marks} marks</span>
                  </button>
                );
              })}
            </div>
          </CardBody>
        </Card>

        {/* Topics */}
        {selected.length > 0 && topicsForSubjects.length > 0 && (
          <Card>
            <CardBody>
              <h2 className="font-bold">2 · Narrow to topics <span className="text-sm font-normal text-muted">(optional)</span></h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {topicsForSubjects.map((t) => {
                  const on = topicFilter.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      onClick={() => toggleTopic(t.id)}
                      className={cn(
                        'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                        on ? 'border-brand-500 bg-brand-500 text-white' : 'border-[var(--border)] hover:bg-ink-500/5',
                      )}
                    >
                      {t.title}
                    </button>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Options */}
        <Card>
          <CardBody>
            <h2 className="font-bold">{selected.length > 0 ? '3' : '2'} · Quiz settings</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Questions: <span className="font-bold text-brand-600">{count}</span></label>
                <input
                  type="range"
                  min={5}
                  max={Math.max(5, maxCount)}
                  value={Math.min(count, Math.max(5, maxCount))}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="mt-2 w-full accent-brand-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Difficulty</label>
                <div className="mt-2 flex gap-2">
                  {(['mixed', 'easy', 'medium', 'hard'] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={cn(
                        'flex-1 rounded-lg border px-2 py-2 text-xs font-semibold capitalize transition',
                        difficulty === d ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-300' : 'border-[var(--border)]',
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Order</label>
                <div className="mt-2 flex gap-2">
                  {(['random', 'sequential'] as const).map((o) => (
                    <button
                      key={o}
                      onClick={() => setOrder(o)}
                      className={cn(
                        'flex-1 rounded-lg border px-2 py-2 text-xs font-semibold capitalize transition',
                        order === o ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-300' : 'border-[var(--border)]',
                      )}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Timing</label>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => setTimed(false)}
                    className={cn('flex-1 rounded-lg border px-2 py-2 text-xs font-semibold transition', !timed ? 'border-brand-500 bg-brand-500/10' : 'border-[var(--border)]')}
                  >
                    Untimed
                  </button>
                  <button
                    onClick={() => setTimed(true)}
                    className={cn('flex-1 rounded-lg border px-2 py-2 text-xs font-semibold transition', timed ? 'border-brand-500 bg-brand-500/10' : 'border-[var(--border)]')}
                  >
                    Timed
                  </button>
                </div>
              </div>
            </div>

            {timed && (
              <div className="mt-5">
                <label className="text-sm font-medium">Duration: <span className="font-bold text-brand-600">{duration} min</span></label>
                <input
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="mt-2 w-full accent-brand-500"
                />
              </div>
            )}

            {!timed && (
              <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm">
                <input type="checkbox" checked={instant} onChange={(e) => setInstant(e.target.checked)} className="size-4 accent-brand-500" />
                Show instant feedback and explanations after each answer
              </label>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Summary */}
      <div>
        <Card className="sticky top-24">
          <CardBody>
            <h2 className="font-bold">Your quiz</h2>
            <div className="mt-4 space-y-3 text-sm">
              <Row icon={<ListChecks className="size-4" />} label="Questions available" value={availableQuestions.length} />
              <Row icon={<Sparkles className="size-4" />} label="Selected" value={selected.length ? selected.map((id) => subjects.find((s) => s.id === id)?.name).join(', ') : 'All subjects'} />
              <Row icon={<Shuffle className="size-4" />} label="Order" value={order} />
              <Row icon={<Clock className="size-4" />} label="Mode" value={timed ? `${duration} min timed` : 'Untimed'} />
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <Pill tone="brand">{count} questions</Pill>
              <Pill tone="neutral">{difficulty}</Pill>
              {timed && <Pill tone="gold">exam mode</Pill>}
            </div>
            <motion.div whileTap={{ scale: 0.98 }} className="mt-6">
              <Button full size="lg" onClick={start} disabled={starting}>
                <Wand2 className="size-4" /> {starting ? 'Loading…' : 'Start practice'}
              </Button>
            </motion.div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="flex items-center gap-2 text-muted">
        {icon} {label}
      </span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
