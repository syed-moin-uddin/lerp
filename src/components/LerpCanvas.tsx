'use client';

import { useRef, useState, useEffect } from 'react';
import { useLerpStore } from '@/state/useLerpStore';
import { useCanvasRenderer } from '@/hooks/useCanvasRenderer';
import { useDrawingInteraction } from '@/hooks/useDrawingInteraction';
import { ANIM_DURATION_MS } from '@/constants/config';

export function LerpCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [, setCanvasSize] = useState({ w: 0, h: 0 });

  const phase = useLerpStore(s => s.phase);
  const animSpeed = useLerpStore(s => s.animSpeed);
  const setAnimProgress = useLerpStore(s => s.setAnimProgress);
  const finishAnimation = useLerpStore(s => s.finishAnimation);

  // Resize observer — keeps canvas pixel dimensions in sync with layout
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setCanvasSize({ w: width, h: height });
        if (canvasRef.current) {
          canvasRef.current.width = width;
          canvasRef.current.height = height;
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Animation RAF loop — runs only while animating
  useEffect(() => {
    if (phase !== 'animating') return;
    let startTime: number | null = null;
    let rafId: number;
    const duration = ANIM_DURATION_MS / animSpeed;

    function tick(now: number) {
      if (startTime === null) startTime = now;
      const rawT = Math.min((now - startTime) / duration, 1);
      setAnimProgress(rawT);
      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finishAnimation();
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, animSpeed, setAnimProgress, finishAnimation]);

  // Hooks
  useCanvasRenderer(canvasRef);
  useDrawingInteraction(canvasRef);

  const isInteractive = phase === 'drawing-source' || phase === 'drawing-target';

  return (
    <div ref={containerRef} className="relative flex-1 w-full h-full overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ cursor: isInteractive ? 'crosshair' : 'default' }}
      />
    </div>
  );
}
