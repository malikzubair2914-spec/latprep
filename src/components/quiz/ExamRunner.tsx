import { useState, type ReactNode } from 'react';
import { Info, ListChecks, Play, Timer, TriangleAlert } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/primitives';
import { getQuestionsByIds } from '@/lib/data';
import { apiMode, startAttempt } from '@/lib/api';
import type { Question, QuizConfig } from '@/lib/types';
import QuizEngine from './QuizEngine';

export interface ExamRunnerProps {
  title: string;
  questionIds: string[];
  durationMinutes: number;
  backHref: string;
  mode?: QuizConfig['mode'];
  totalMarks?: number;
}

export default function ExamRunner({
  title,
  questionIds,
  durationMinutes,
  backHref,
  mode = 'mock',
  totalMarks,
}: ExamRunnerProps) {
  const [running, setRunning] = useState<{ questions: Question[]; attemptId: string | null } | null>(null);
  const [starting, setStarting] = useState(false);
  const questions = getQuestionsByIds(questionIds);

  const config: QuizConfig = {
    mode,
    subjectIds: [],
    count: questions.length,
    difficulty: 'mixed',
    timed: true,
    durationMinutes,
    order: 'sequential',
    instantFeedback: false,
    title,
  };

  async function start() {
    // Local demo: questions already carry their keys client-side.
    if (apiMode !== 'supabase') {
      setRunning({ questions, attemptId: null });
      return;
    }
    // Supabase: create the server-side attempt first. The payload withholds the
    // answer key until submit_attempt() scores it.
    setStarting(true);
    try {
      const res = await startAttempt({
        mode,
        title,
        config,
        questionIds,
        durationSeconds: durationMinutes * 60,
      });
      if (res) {
        setRunning({ questions: res.questions, attemptId: res.attemptId });
        return;
      }
    } catch {
      /* fall back to the locally-bundled questions below */
    } finally {
      setStarting(false);
    }
    setRunning({ questions, attemptId: null });
  }

  if (running) {
    return (
      <QuizEngine
        questions={running.questions}
        config={config}
        title={title}
        examMode
        durationSeconds={durationMinutes * 60}
        backHref={backHref}
        attemptId={running.attemptId}
      />
    );
  }

  return (
    <Card>
      <CardBody>
        <h2 className="text-lg font-bold">Before you begin</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <InfoTile icon={<ListChecks className="size-4" />} label="Questions" value={questions.length} />
          <InfoTile icon={<Timer className="size-4" />} label="Time limit" value={`${durationMinutes} min`} />
          {totalMarks != null && <InfoTile icon={<Info className="size-4" />} label="Total marks" value={totalMarks} />}
        </div>

        <ul className="mt-5 space-y-2 text-sm text-muted">
          <li className="flex gap-2"><span className="text-brand-500">•</span> The exam auto-submits when the timer reaches zero.</li>
          <li className="flex gap-2"><span className="text-brand-500">•</span> No feedback is shown until you submit — like the real exam.</li>
          <li className="flex gap-2"><span className="text-brand-500">•</span> Use the palette or "mark for review" to flag questions and return to them.</li>
          <li className="flex gap-2"><span className="text-brand-500">•</span> Unanswered questions are marked incorrect (no negative marking).</li>
        </ul>

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <p>Find a quiet place and keep the tab open. Your attempt is saved when you submit.</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" onClick={start} disabled={starting}>
            <Play className="size-4" /> {starting ? 'Preparing…' : 'Start exam'}
          </Button>
          <Button size="lg" variant="ghost" href={backHref}>
            Back
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

function InfoTile({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
      <p className="flex items-center gap-1.5 text-xs text-muted">{icon} {label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}
