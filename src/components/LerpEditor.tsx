'use client';

import { useLerpStore } from '@/state/useLerpStore';
import { LerpCanvas } from './LerpCanvas';

export function LerpEditor() {
  const statusText = useLerpStore(s => s.statusText());
  const canStart = useLerpStore(s => s.canStart());
  const canReset = useLerpStore(s => s.canReset());
  const canRewatch = useLerpStore(s => s.canRewatch());
  const animSpeed = useLerpStore(s => s.animSpeed);
  const startAnimation = useLerpStore(s => s.startAnimation);
  const rewatch = useLerpStore(s => s.rewatch);
  const increaseSpeed = useLerpStore(s => s.increaseSpeed);
  const decreaseSpeed = useLerpStore(s => s.decreaseSpeed);
  const reset = useLerpStore(s => s.reset);

  const speedLabel = `${animSpeed}x`;

  return (
    <div className="flex w-screen h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>

      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside
        className="flex flex-col shrink-0 w-52 h-full overflow-hidden"
        style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)' }}
      >
        {/* Branding */}
        <div className="px-5 pt-6 pb-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <div
            className="text-xs font-semibold tracking-[0.18em] uppercase mb-1"
            style={{ color: 'var(--text-2)' }}
          >
            Tool
          </div>
          <h1
            className="text-lg font-bold tracking-tight leading-tight"
            style={{ color: 'var(--text-1)' }}
          >
            LERP
          </h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-2)' }}>
            Shape Interpolation
          </p>
        </div>

        {/* Status */}
        <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <div
            className="text-xs font-semibold tracking-[0.14em] uppercase mb-2"
            style={{ color: 'var(--text-2)' }}
          >
            Status
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-1)' }}>
            {statusText}
          </p>
        </div>

        {/* Speed */}
        <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <div
            className="text-xs font-semibold tracking-[0.14em] uppercase mb-3"
            style={{ color: 'var(--text-2)' }}
          >
            Speed
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={decreaseSpeed}
              disabled={animSpeed <= 0.25}
              className="w-7 h-7 flex items-center justify-center rounded font-bold text-base
                         transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
              style={{
                background: 'var(--border)',
                color: 'var(--text-1)',
              }}
              aria-label="Decrease speed"
            >
              −
            </button>
            <span
              className="flex-1 text-center text-sm font-semibold tabular-nums"
              style={{ color: 'var(--text-1)' }}
            >
              {speedLabel}
            </span>
            <button
              onClick={increaseSpeed}
              disabled={animSpeed >= 4}
              className="w-7 h-7 flex items-center justify-center rounded font-bold text-base
                         transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
              style={{
                background: 'var(--border)',
                color: 'var(--text-1)',
              }}
              aria-label="Increase speed"
            >
              +
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 flex flex-col gap-2">
          <button
            onClick={startAnimation}
            disabled={!canStart}
            className="w-full py-2 rounded text-sm font-semibold tracking-wide
                       transition-opacity disabled:opacity-25 disabled:cursor-not-allowed"
            style={{
              background: 'var(--accent-b)',
              color: '#0C0C14',
            }}
          >
            Start
          </button>

          {canRewatch && (
            <button
              onClick={rewatch}
              className="w-full py-2 rounded text-sm font-semibold tracking-wide transition-opacity"
              style={{
                background: 'rgba(34,211,238,0.12)',
                color: 'var(--accent-b)',
                border: '1px solid rgba(34,211,238,0.25)',
              }}
            >
              Rewatch
            </button>
          )}

          <button
            onClick={reset}
            disabled={!canReset}
            className="w-full py-2 rounded text-sm font-semibold tracking-wide
                       transition-opacity disabled:opacity-25 disabled:cursor-not-allowed"
            style={{
              background: 'transparent',
              color: 'var(--text-2)',
              border: '1px solid var(--border)',
            }}
          >
            Reset
          </button>
        </div>

        {/* Legend */}
        <div className="mt-auto px-5 pb-6 flex flex-col gap-2">
          <div
            className="text-xs font-semibold tracking-[0.14em] uppercase mb-1"
            style={{ color: 'var(--text-2)' }}
          >
            Legend
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-sm shrink-0"
              style={{ background: 'var(--accent-a)' }}
            />
            <span className="text-xs" style={{ color: 'var(--text-2)' }}>Source shape</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-sm shrink-0"
              style={{ background: 'var(--accent-b)' }}
            />
            <span className="text-xs" style={{ color: 'var(--text-2)' }}>Target shape</span>
          </div>
        </div>
      </aside>

      {/* ── Canvas area ─────────────────────────────────────── */}
      <main className="relative flex-1 h-full overflow-hidden">
        <LerpCanvas />
      </main>
    </div>
  );
}
