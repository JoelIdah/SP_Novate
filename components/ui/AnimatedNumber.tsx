"use client";

import { useEffect, useRef, useState } from "react";

const formatter = new Intl.NumberFormat();

export function AnimatedNumber({ value }: { value: number | undefined }) {
  const [display, setDisplay] = useState<number | undefined>(undefined);
  const previous = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (value === undefined) return;

    const startValue = previous.current ?? 0;
    previous.current = value;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || startValue === value) {
      const frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }

    let frame = 0;
    let startTime: number | undefined;
    const duration = 850;
    const tick = (time: number) => {
      startTime ??= time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(startValue + (value - startValue) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  if (value === undefined) return <span>—</span>;
  const decimals = Number.isInteger(value) ? 0 : 2;
  return (
    <span aria-label={formatter.format(value)} role="text" className="tabular-nums">
      <span aria-hidden="true">{formatter.format(Number((display ?? 0).toFixed(decimals)))}</span>
    </span>
  );
}
