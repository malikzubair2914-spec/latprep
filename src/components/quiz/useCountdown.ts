import { useEffect, useRef, useState } from 'react';

/**
 * Countdown timer for timed quizzes and mock exams.
 * `onExpire` fires exactly once when the clock reaches zero.
 */
export function useCountdown(seconds: number | null, onExpire?: () => void) {
  const [remaining, setRemaining] = useState<number | null>(seconds);
  const [running, setRunning] = useState(true);
  const expired = useRef(false);
  const cbRef = useRef(onExpire);
  cbRef.current = onExpire;

  useEffect(() => {
    setRemaining(seconds);
    expired.current = false;
    setRunning(true);
  }, [seconds]);

  useEffect(() => {
    if (seconds === null || !running) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev === null) return prev;
        if (prev <= 1) {
          clearInterval(id);
          if (!expired.current) {
            expired.current = true;
            cbRef.current?.();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [seconds, running]);

  return { remaining, pause: () => setRunning(false), resume: () => setRunning(true) };
}
