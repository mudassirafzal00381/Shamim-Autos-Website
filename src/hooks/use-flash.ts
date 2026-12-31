import { useCallback, useEffect, useRef, useState } from 'react';

/** True for a moment after each `flash()`: the tick on a button that has done its work. */
export function useFlash(time = 1400) {
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const flash = useCallback(() => {
    clearTimeout(timer.current);
    setOn(true);
    timer.current = setTimeout(() => setOn(false), time);
  }, [time]);
  return [on, flash] as const;
}
