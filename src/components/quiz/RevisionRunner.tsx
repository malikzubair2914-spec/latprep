import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import Button from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/primitives';
import { updateProgress, getProgress, subscribe } from '@/lib/progress';
import { apiMode, fetchQuestionsByIds } from '@/lib/api';
import { getQuestionById } from '@/lib/data/questions';
import type { Question } from '@/lib/types';
import { ToastProvider } from '@/components/ui/Toast';
import QuizEngine from './QuizEngine';

export default function RevisionRunner() {
  const [ids, setIds] = useState<string[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    function sync() {
      setIds(getProgress().revisionQueue);
      setReady(true);
    }
    sync();
    const unsub = subscribe(sync);
    return () => {
      unsub();
    };
  }, []);

  // Resolve the queued question ids into questions. Supabase mode fetches the
  // safe projection (no answer key) so instant feedback is server-verified;
  // the local demo uses the bundled bank.
  useEffect(() => {
    let active = true;
    void (async () => {
      if (apiMode === 'supabase') {
        try {
          const qs = await fetchQuestionsByIds(ids);
          if (active) setQuestions(qs);
          return;
        } catch {
          /* fall through to local data */
        }
      }
      if (active) setQuestions(ids.map((id) => getQuestionById(id)).filter((q): q is Question => Boolean(q)));
    })();
    return () => {
      active = false;
    };
  }, [ids]);

  if (!ready) return null;

  if (!questions.length) {
    return (
      <EmptyState
        icon={<RotateCcw className="size-10" />}
        title="Your revision queue is empty"
        description="Questions you answer incorrectly in practice tests are automatically collected here so you can revisit your weak spots."
        action={
          <div className="flex gap-3">
            <Button href="/practice">Practice MCQs</Button>
            <Button href="/mock-exam" variant="outline">
              Take a mock exam
            </Button>
          </div>
        }
      />
    );
  }

  if (started) {
    return (
      <QuizEngine
        questions={questions}
        config={{
          mode: 'revision',
          subjectIds: [],
          count: questions.length,
          difficulty: 'mixed',
          timed: false,
          order: 'random',
          instantFeedback: true,
          title: 'Revision mode',
        }}
        title="Revision mode"
        backHref="/revision"
      />
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h2 className="text-lg font-bold">{questions.length} question(s) to revise</h2>
      <p className="mt-2 text-sm text-muted">
        These are questions you previously answered incorrectly. Work through them with instant feedback. Correct
        answers won't remove them from your queue automatically — clearing happens when you retry successfully.
      </p>
      <div className="mt-5 flex gap-3">
        <Button onClick={() => setStarted(true)}>Start revision</Button>
        <Button
          variant="ghost"
          onClick={() => {
            updateProgress({ revisionQueue: [] });
          }}
        >
          Clear queue
        </Button>
      </div>
    </div>
  );
}
