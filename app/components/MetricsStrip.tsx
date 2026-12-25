'use client';

import { useEffect, useRef, useState } from 'react';

type MetricConfig = {
  target: number;
  suffix: string;
  label: string;
  pad?: number;
};

const METRICS: MetricConfig[] = [
  { target: 10, suffix: '+', label: 'Brands scaled' },
  { target: 100, suffix: '%+', label: 'Growth rate' },
  { target: 95, suffix: '%', label: 'Client retention rate' },
  { target: 8, suffix: '', label: 'Step production system', pad: 2 },
];

function formatMetric(value: number, config: MetricConfig): string {
  const rounded = Math.round(value);
  const numberText = config.pad
    ? String(rounded).padStart(config.pad, '0')
    : String(rounded);
  return `${numberText}${config.suffix}`;
}

let hasCompletedThisLoad = false;

export default function MetricsStrip() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<number[]>(() =>
    hasCompletedThisLoad ? METRICS.map((m) => m.target) : METRICS.map(() => 0)
  );

  useEffect(() => {
    if (hasCompletedThisLoad) {
      setValues(METRICS.map((m) => m.target));
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      hasCompletedThisLoad = true;
      setValues(METRICS.map((m) => m.target));
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const duration = 1350;
    let frameId = 0;
    let started = false;
    let observer: IntersectionObserver | null = null;

    const startAnimation = () => {
      if (started || hasCompletedThisLoad) return;
      started = true;
      observer?.disconnect();

      const startTime = performance.now();
      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic for a confident settle at the final number
        const eased = 1 - Math.pow(1 - progress, 3);

        setValues(METRICS.map((m) => m.target * eased));

        if (progress < 1) {
          frameId = requestAnimationFrame(step);
        } else {
          hasCompletedThisLoad = true;
          setValues(METRICS.map((m) => m.target));
        }
      };

      frameId = requestAnimationFrame(step);
    };

    if (typeof IntersectionObserver === 'undefined') {
      startAnimation();
      return () => cancelAnimationFrame(frameId);
    }

    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          startAnimation();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="mt-14 lg:mt-20 pt-8 border-t border-[#e5e7eb] grid grid-cols-2 lg:grid-cols-4 gap-8"
    >
      {METRICS.map((metric, idx) => (
        <div key={metric.label}>
          <p className="font-mono tabular-nums text-3xl lg:text-4xl font-medium tracking-[-0.03em] text-[#0b0d12]">
            {formatMetric(values[idx] ?? 0, metric)}
          </p>
          <p className="mt-1.5 text-sm text-[#667085]">{metric.label}</p>
        </div>
      ))}
    </div>
  );
}
