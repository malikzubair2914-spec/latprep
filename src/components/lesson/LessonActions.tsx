import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, Circle, Download, Timer } from 'lucide-react';
import Button from '@/components/ui/Button';
import { cn, formatDuration } from '@/lib/utils';
import { getProgress, setLastLesson, subscribe, toggleBookmarkLesson, toggleLessonComplete } from '@/lib/progress';

export interface LessonActionsProps {
  lessonId: string;
  lessonSlug: string;
  estMinutes: number;
  pdfUrl?: string;
}

export default function LessonActions({ lessonId, lessonSlug, estMinutes, pdfUrl }: LessonActionsProps) {
  const [completed, setCompleted] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    function sync() {
      const p = getProgress();
      setCompleted(p.completedLessonIds.includes(lessonId));
      setBookmarked(p.bookmarkedLessonIds.includes(lessonId));
    }
    sync();
    setLastLesson(lessonSlug);
    const unsub = subscribe(sync);
    return () => {
      unsub();
    };
  }, [lessonId, lessonSlug]);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <Button
        variant={completed ? 'outline' : 'primary'}
        size="sm"
        onClick={() => setCompleted(toggleLessonComplete(lessonId).completedLessonIds.includes(lessonId))}
      >
        {completed ? <CheckCircle2 className="size-4 text-emerald-500" /> : <Circle className="size-4" />}
        {completed ? 'Completed' : 'Mark as complete'}
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => setBookmarked(toggleBookmarkLesson(lessonId).bookmarkedLessonIds.includes(lessonId))}
      >
        {bookmarked ? <BookmarkCheck className="size-4 text-brand-600" /> : <Bookmark className="size-4" />}
        {bookmarked ? 'Bookmarked' : 'Bookmark'}
      </Button>

      {pdfUrl && (
        <a
          href={pdfUrl}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] px-3 text-sm font-semibold hover:bg-ink-500/8"
        >
          <Download className="size-4" /> PDF notes
        </a>
      )}

      <span className={cn('ml-auto inline-flex items-center gap-1.5 text-xs text-muted')}>
        <Timer className="size-4" /> {formatDuration(seconds)} · ~{estMinutes} min read
      </span>
    </div>
  );
}
