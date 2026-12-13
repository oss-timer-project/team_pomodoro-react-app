//export default function useStudyTimes(){studyTime,}

import { useCallback, useRef, useState } from 'react';

const STORAGE_KEY = 'pomodoro.studyTimes';

function readStudyTimes() {
  const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return new Map();

  return new Map(Object.entries(stored).filter(([subject, seconds]) =>
    subject && Number.isSafeInteger(seconds) && seconds > 0
  ));
}

export default function useStudyTimes({ demo = false } = {}) {
  const [studyTimes, setStudyTimes] = useState(() => {
    if (demo) return new Map();
    try {
      return readStudyTimes();
    } catch {
      return new Map();
    }
  });
  const latestTimes = useRef(studyTimes);
  const useStoredTimes = useRef(!demo);

  const recordStudySecond = useCallback((subject) => {
    let nextTimes = new Map(latestTimes.current);
    if (useStoredTimes.current) {
      try {
        nextTimes = readStudyTimes();
      } catch {
        // A new record can replace unreadable data if storage is available.
      }
    }

    nextTimes.set(subject, (nextTimes.get(subject) ?? 0) + 1);
    latestTimes.current = nextTimes;
    setStudyTimes(nextTimes);

    if (useStoredTimes.current) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(nextTimes)));
      } catch {
        useStoredTimes.current = false;
      }
    }
  }, []);

  const adjustDemoStudyTime = (delta, minimum) => {
    if (!demo) return;
    const nextTimes = new Map(latestTimes.current);
    if (delta > 0) {
      nextTimes.set('국어', (nextTimes.get('국어') ?? 0) + delta);
    } else {
      const total = [...nextTimes.values()].reduce((sum, value) => sum + value, 0);
      let remaining = Math.min(-delta, Math.max(0, total - minimum));
      for (const [subject, seconds] of nextTimes) {
        if (remaining === 0) break;
        const removed = Math.min(seconds, remaining);
        if (removed === seconds) nextTimes.delete(subject);
        else nextTimes.set(subject, seconds - removed);
        remaining -= removed;
      }
    }
    latestTimes.current = nextTimes;
    setStudyTimes(nextTimes);
  };

  return { studyTimes, recordStudySecond, adjustDemoStudyTime };
}
