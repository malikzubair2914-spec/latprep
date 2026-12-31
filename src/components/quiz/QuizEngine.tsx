import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Grid3x3,
  Send,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { Card, CardBody, Pill } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { cn, formatClock, percent } from '@/lib/utils';
import { addToRevisionQueue, getProgress, saveAttempt, toggleBookmarkQuestion } from '@/lib/progress';
import { apiMode, checkAnswer, startAttempt, submitAttempt } from '@/lib/api';
import type { Attempt, AttemptAnswer, Question, QuizConfig } from '@/lib/types';
import { useCountdown } from './useCountdown';
import ResultsView from './ResultsView';

export interface QuizEngineProps {
  questions: Question[];
  config: QuizConfig;
  title: string;
  examMode?: boolean;
  durationSeconds?: number | null;
  backHref?: string;
  /** Server-side attempt id (Supabase exam flow). When omitted in Supabase mode
   *  the engine creates one lazily so answer keys stay withheld until submit. */
  attemptId?: string | null;
}

interface AnsState {
  selectedIndex: number | null;
  flagged: boolean;
  timeSpentSeconds: number;
}

export default function QuizEngine(props: QuizEngineProps) {
  return (
    <ToastProvider>
      <Runner {...props} />
    </ToastProvider>
  );
}

function Runner({ questions, config, title, examMode = false, durationSeconds = null, backHref = '/practice', attemptId = null }: QuizEngineProps) {
  const { toast } = useToast();
  const [index, setIndex] = useState(0);
  const [state, setState] = useState<Record<string, AnsState>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, { selectedIndex: null, flagged: false, timeSpentSeconds: 0 }])),
  );
  const [submitted, setSubmitted] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  // Answer keys resolved lazily: from check_answer() (practice instant feedback)
  // or submit_attempt() solutions (exams). Never shipped with the questions.
  const [feedback, setFeedback] = useState<Record<string, { correctIndex: number; explanation: string }>>({});
  const [bookmarks, setBookmarks] = useState<string[]>(() => getProgress().bookmarkedQuestionIds);
  const attemptIdRef = useRef(`att-${Date.now().toString(36)}`);
  const serverAttemptRef = useRef<string | null>(attemptId);
  const startRef = useRef(Date.now());
  const lastTickRef = useRef(Date.now());

  const current = questions[index];
  const total = questions.length;

  /** Correct index / explanation for a question, or null if still withheld. */
  function resolved(q: Question): { correctIndex: number; explanation: string } | null {
    const fb = feedback[q.id];
    if (fb) return fb;
    return q.correctIndex >= 0 ? { correctIndex: q.correctIndex, explanation: q.explanation } : null;
  }

  /** Create a server-side attempt on demand (Supabase only, non-exam flows). */
  async function ensureServerAttempt(): Promise<string | null> {
    if (apiMode !== 'supabase') return null;
    if (serverAttemptRef.current) return serverAttemptRef.current;
    const res = await startAttempt({
      mode: config.mode,
      title,
      referenceId: config.referenceId,
      config,
      questionIds: questions.map((q) => q.id),
      durationSeconds: durationSeconds ?? 0,
    });
    serverAttemptRef.current = res?.attemptId ?? null;
    return serverAttemptRef.current;
  }
  const answeredCount = useMemo(
    () => Object.values(state).filter((s) => s.selectedIndex !== null).length,
    [state],
  );

  const { remaining, pause } = useCountdown(durationSeconds, () => {
    toast({ title: 'Time is up', description: 'Your attempt was submitted automatically.', tone: 'warning' });
    handleSubmit(true);
  });

  // elapsed clock
  useEffect(() => {
    if (submitted) return;
    const id = setInterval(() => {
      const now = Date.now();
      const delta = Math.round((now - lastTickRef.current) / 1000);
      lastTickRef.current = now;
      setElapsed((e) => e + delta);
      const cur = questions[index];
      if (cur) setState((prev) => ({ ...prev, [cur.id]: { ...prev[cur.id], timeSpentSeconds: prev[cur.id].timeSpentSeconds + delta } }));
    }, 1000);
    return () => clearInterval(id);
  }, [submitted, index, questions]);

  // warn on unsaved exit
  useEffect(() => {
    function beforeUnload(e: BeforeUnloadEvent) {
      if (!submitted && answeredCount > 0) e.preventDefault();
    }
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [submitted, answeredCount]);

  function select(optionIndex: number) {
    if (submitted) return;
    const qid = current.id;
    setState((prev) => ({ ...prev, [qid]: { ...prev[qid], selectedIndex: optionIndex } }));
    if (!examMode && config.instantFeedback) {
      setRevealed((r) => ({ ...r, [qid]: true }));
      // Supabase: fetch the key for THIS question only (check_answer refuses
      // while an in-progress exam owns the question).
      if (apiMode === 'supabase') {
        void (async () => {
          try {
            await ensureServerAttempt();
            const fb = await checkAnswer(qid, optionIndex);
            if (fb) {
              setFeedback((prev) => ({ ...prev, [qid]: { correctIndex: fb.correctIndex, explanation: fb.explanation } }));
            }
          } catch {
            /* fall back to whatever the payload already carries (local mode) */
          }
        })();
      }
    }
  }

  function toggleFlag() {
    setState((prev) => ({ ...prev, [current.id]: { ...prev[current.id], flagged: !prev[current.id].flagged } }));
  }

  function toggleBookmark() {
    toggleBookmarkQuestion(current.id);
    setBookmarks(getProgress().bookmarkedQuestionIds);
  }

  function buildAttempt(scoreOverride?: number): Attempt {
    const answers: AttemptAnswer[] = Object.entries(state).map(([questionId, v]) => ({
      questionId,
      selectedIndex: v.selectedIndex,
      flagged: v.flagged,
      timeSpentSeconds: v.timeSpentSeconds,
    }));
    const score =
      scoreOverride ??
      questions.filter((q) => {
        const r = resolved(q);
        return r ? state[q.id]?.selectedIndex === r.correctIndex : false;
      }).length;
    const durationSecondsTotal = Math.round((Date.now() - startRef.current) / 1000);
    return {
      id: attemptIdRef.current,
      userId: 'local',
      config,
      startedAt: new Date(startRef.current).toISOString(),
      finishedAt: new Date().toISOString(),
      answers,
      score,
      total,
      durationSeconds: durationSecondsTotal,
      completed: true,
    };
  }

  async function handleSubmit(auto = false) {
    if (submitted) return;
    setConfirmSubmit(false);

    const answers: AttemptAnswer[] = Object.entries(state).map(([questionId, v]) => ({
      questionId,
      selectedIndex: v.selectedIndex,
      flagged: v.flagged,
      timeSpentSeconds: v.timeSpentSeconds,
    }));

    let serverScore: number | undefined;
    let wrong: string[] = [];

    if (apiMode === 'supabase') {
      // Server-side scoring + deferred release of the answer key.
      try {
        const id = await ensureServerAttempt();
        if (id) {
          const result = await submitAttempt(id, answers);
          if (result) {
            serverScore = result.score;
            const fb: Record<string, { correctIndex: number; explanation: string }> = {};
            result.solutions.forEach((s) => {
              fb[s.questionId] = { correctIndex: s.correctIndex, explanation: s.explanation };
            });
            setFeedback((prev) => ({ ...prev, ...fb }));
            wrong = result.solutions
              .filter((s) => {
                const a = answers.find((x) => x.questionId === s.questionId);
                return a != null && a.selectedIndex !== null && a.selectedIndex !== s.correctIndex;
              })
              .map((s) => s.questionId);
          }
        }
      } catch (err) {
        toast({ title: 'Could not save attempt', description: String(err), tone: 'warning' });
      }
    } else {
      wrong = questions
        .filter((q) => {
          const r = resolved(q);
          return r && state[q.id]?.selectedIndex !== null && state[q.id].selectedIndex !== r.correctIndex;
        })
        .map((q) => q.id);
    }

    const attempt = buildAttempt(serverScore);
    saveAttempt(attempt);
    if (wrong.length) addToRevisionQueue(wrong);
    pause();
    setSubmitted(true);
    if (!auto) toast({ title: 'Attempt submitted', description: `You scored ${percent(attempt.score, attempt.total)}%.`, tone: 'success' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ── Results ───────────────────────────────────────────────── */
  if (submitted) {
    const attempt = buildAttempt();
    // Enrich with resolved keys so ResultsView can compute + review correctly
    // even when the payload withheld them (Supabase mode).
    const enriched = questions.map((q) => {
      const r = resolved(q);
      return r ? { ...q, correctIndex: r.correctIndex, explanation: r.explanation } : q;
    });
    return (
      <ResultsView
        questions={enriched}
        answers={attempt.answers}
        title={title}
        durationSeconds={attempt.durationSeconds}
        examMode={examMode}
        onRetry={() => window.location.reload()}
      />
    );
  }

  const ans = state[current.id];
  const currentKey = resolved(current);
  const correctIdx = currentKey?.correctIndex ?? -1;
  const progressPct = percent(answeredCount, total);
  const timeCritical = remaining !== null && remaining <= 60;

  return (
    <div className="space-y-5">
      {/* Top bar */}
      <div className="sticky top-16 z-30 -mx-4 border-b border-[var(--border)] bg-[var(--page-bg)]/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{title}</p>
            <p className="text-xs text-muted">
              Question {index + 1} of {total} · {answeredCount} answered
            </p>
          </div>
          <div className="flex items-center gap-2">
            {remaining !== null && (
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums',
                  timeCritical ? 'bg-red-500/12 text-red-600 dark:text-red-400' : 'bg-ink-500/10',
                )}
              >
                <Clock className="size-4" /> {formatClock(remaining)}
              </span>
            )}
            {!remaining && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-500/10 px-3 py-1.5 text-sm font-semibold tabular-nums">
                <Clock className="size-4" /> {formatClock(elapsed)}
              </span>
            )}
            {examMode && (
              <button
                onClick={() => setShowPalette(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-medium hover:bg-ink-500/8"
              >
                <Grid3x3 className="size-4" /> Palette
              </button>
            )}
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-500/12">
          <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_16rem]">
        {/* Question */}
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
            >
              <Card>
                <CardBody>
                  <div className="mb-3 flex items-center gap-2">
                    <Pill tone="neutral">
                      {index + 1}/{total}
                    </Pill>
                    <Pill tone={current.difficulty === 'easy' ? 'success' : current.difficulty === 'hard' ? 'danger' : 'warning'}>
                      {current.difficulty}
                    </Pill>
                    {ans.flagged && <Pill tone="gold"><Flag className="size-3" /> Review</Pill>}
                  </div>

                  <p className="text-lg font-semibold leading-relaxed">{current.statement}</p>
                  {current.statementUrdu && <p className="urdu mt-2 text-lg">{current.statementUrdu}</p>}

                  <ul className="mt-5 space-y-2.5">
                    {current.options.map((opt, oi) => {
                      const chosen = ans.selectedIndex === oi;
                      const isCorrect = oi === correctIdx;
                      const show = revealed[current.id] && correctIdx >= 0;
                      return (
                        <li key={oi}>
                          <button
                            onClick={() => select(oi)}
                            disabled={submitted}
                            className={cn(
                              'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition',
                              'border-[var(--border)] hover:border-brand-500/60 hover:bg-brand-500/5',
                              chosen && 'border-brand-500 bg-brand-500/10',
                              show && isCorrect && 'border-emerald-500/60 bg-emerald-500/10',
                              show && chosen && !isCorrect && 'border-red-500/60 bg-red-500/10',
                            )}
                          >
                            <span
                              className={cn(
                                'inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-xs font-bold',
                                chosen && 'border-brand-500 bg-brand-500 text-white',
                              )}
                            >
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span className="text-sm sm:text-base">{opt}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {revealed[current.id] && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn(
                        'mt-5 rounded-xl border p-4 text-sm',
                        correctIdx < 0
                          ? 'border-[var(--border)] bg-[var(--surface-muted)]'
                          : ans.selectedIndex === correctIdx
                            ? 'border-emerald-500/30 bg-emerald-500/8'
                            : 'border-red-500/30 bg-red-500/8',
                      )}
                    >
                      <p className="font-semibold">
                        {correctIdx < 0
                          ? 'Checking…'
                          : ans.selectedIndex === correctIdx
                            ? 'Correct'
                            : ans.selectedIndex === null
                              ? 'Answer revealed'
                              : 'Incorrect'}
                      </p>
                      <p className="mt-1 text-muted">
                        {correctIdx < 0 ? 'Verifying your answer securely…' : currentKey?.explanation}
                      </p>
                      {current.lessonSlug && (
                        <a href={`/learn/lesson/${current.lessonSlug}`} className="mt-2 inline-block font-semibold text-brand-600 dark:text-brand-400">
                          Review the lesson →
                        </a>
                      )}
                    </motion.div>
                  )}

                  {/* Actions */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
                        <ChevronLeft className="size-4" /> Previous
                      </Button>
                      {index < total - 1 ? (
                        <Button
                          size="sm"
                          onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
                        >
                          Next <ChevronRight className="size-4" />
                        </Button>
                      ) : (
                        <Button size="sm" onClick={() => (examMode ? setConfirmSubmit(true) : handleSubmit())}>
                          <Send className="size-4" /> Finish
                        </Button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={toggleFlag}>
                        <Flag className={cn('size-4', ans.flagged && 'text-gold-600')} /> {ans.flagged ? 'Unflag' : 'Mark for review'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={toggleBookmark}>
                        {bookmarks.includes(current.id) ? (
                          <BookmarkCheck className="size-4 text-brand-600" />
                        ) : (
                          <Bookmark className="size-4" />
                        )}
                        Bookmark
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          </AnimatePresence>

          {!examMode && (
            <div className="mt-4 flex justify-between">
              <Button variant="ghost" size="sm" onClick={() => setConfirmExit(true)}>
                <X className="size-4" /> Exit
              </Button>
              <Button size="sm" onClick={() => setConfirmSubmit(true)}>
                <Send className="size-4" /> Submit attempt
              </Button>
            </div>
          )}
        </div>

        {/* Navigator */}
        <aside className="hidden lg:block">
          <Card className="sticky top-40">
            <CardBody>
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Question map</p>
              <div className="grid grid-cols-6 gap-1.5">
                {questions.map((q, i) => {
                  const s = state[q.id];
                  const answered = s.selectedIndex !== null;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setIndex(i)}
                      className={cn(
                        'inline-flex size-8 items-center justify-center rounded-lg text-xs font-semibold transition',
                        i === index && 'ring-2 ring-brand-500',
                        answered ? 'bg-brand-500 text-white' : 'bg-ink-500/10 text-muted hover:bg-ink-500/20',
                        s.flagged && 'ring-2 ring-gold-500',
                      )}
                      title={`Question ${i + 1}`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 space-y-1.5 text-xs text-muted">
                <p className="flex items-center gap-2"><span className="size-3 rounded bg-brand-500" /> Answered</p>
                <p className="flex items-center gap-2"><span className="size-3 rounded bg-ink-500/20" /> Unanswered</p>
                <p className="flex items-center gap-2"><span className="size-3 rounded ring-2 ring-gold-500" /> Marked for review</p>
              </div>
              <Button full className="mt-4" onClick={() => setConfirmSubmit(true)}>
                <Send className="size-4" /> Submit
              </Button>
            </CardBody>
          </Card>
        </aside>
      </div>

      {/* Palette modal (mobile) */}
      <Modal open={showPalette} onClose={() => setShowPalette(false)} title="Question palette" size="md">
        <div className="grid grid-cols-6 gap-2">
          {questions.map((q, i) => {
            const s = state[q.id];
            return (
              <button
                key={q.id}
                onClick={() => {
                  setIndex(i);
                  setShowPalette(false);
                }}
                className={cn(
                  'inline-flex size-10 items-center justify-center rounded-lg text-sm font-semibold',
                  s.selectedIndex !== null ? 'bg-brand-500 text-white' : 'bg-ink-500/10',
                  s.flagged && 'ring-2 ring-gold-500',
                )}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <Button full className="mt-5" onClick={() => { setShowPalette(false); setConfirmSubmit(true); }}>
          <Send className="size-4" /> Submit attempt
        </Button>
      </Modal>

      {/* Submit confirm */}
      <Modal
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        title="Submit your attempt?"
        description={`${answeredCount} of ${total} questions answered. Unanswered questions are marked incorrect.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmSubmit(false)}>
              Keep working
            </Button>
            <Button onClick={() => handleSubmit()}>Submit attempt</Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          {total - answeredCount > 0
            ? `You still have ${total - answeredCount} unanswered question(s).`
            : 'You have answered every question.'}
        </p>
      </Modal>

      {/* Exit confirm */}
      <Modal
        open={confirmExit}
        onClose={() => setConfirmExit(false)}
        title="Leave this practice?"
        description="Your progress in this attempt will not be saved."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmExit(false)}>
              Stay
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                window.location.href = backHref;
              }}
            >
              Leave
            </Button>
          </>
        }
      />
    </div>
  );
}
