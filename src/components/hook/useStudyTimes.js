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

export default function useStudyTimes(demoSeconds = null) {
  const [studyTimes, setStudyTimes] = useState(() => {
    if (demoSeconds !== null) return demoSeconds > 0 ? new Map([['국어', demoSeconds]]) : new Map();
    try {
      return readStudyTimes();
    } catch {
      return new Map();
    }
  });
  const latestTimes = useRef(studyTimes);
  const useStoredTimes = useRef(demoSeconds === null);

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

  return { studyTimes, recordStudySecond };
}
