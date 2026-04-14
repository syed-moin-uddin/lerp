'use client';

import { create } from 'zustand';
import { Point, AppPhase } from '@/types';

interface LerpStore {
  // State
  phase: AppPhase;
  sourcePoints: Point[];
  targetPoints: Point[];
  inProgressPoints: Point[];
  cursorPos: Point;
  snapIndicator: boolean;
  animProgress: number;
  animSpeed: number; // multiplier: 0.25–4

  // Derived getters
  statusText: () => string;
  canStart: () => boolean;
  canReset: () => boolean;
  canRewatch: () => boolean;

  // Actions
  addPoint: (p: Point) => void;
  closeShape: () => void;
  setCursor: (p: Point) => void;
  setSnap: (v: boolean) => void;
  startAnimation: () => void;
  setAnimProgress: (t: number) => void;
  finishAnimation: () => void;
  rewatch: () => void;
  increaseSpeed: () => void;
  decreaseSpeed: () => void;
  reset: () => void;
}

const SPEED_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

const initialState = {
  phase: 'drawing-source' as AppPhase,
  sourcePoints: [] as Point[],
  targetPoints: [] as Point[],
  inProgressPoints: [] as Point[],
  cursorPos: { x: 0, y: 0 } as Point,
  snapIndicator: false,
  animProgress: 0,
};

export const useLerpStore = create<LerpStore>((set, get) => ({
  ...initialState,
  animSpeed: 1,

  statusText: () => {
    const { phase, sourcePoints } = get();
    switch (phase) {
      case 'drawing-source': return 'Draw source shape — click to add points, click first point to close';
      case 'drawing-target': {
        const remaining = sourcePoints.length - get().inProgressPoints.length;
        return remaining > 0
          ? `Draw target shape — ${remaining} point${remaining === 1 ? '' : 's'} remaining`
          : 'Close the shape by clicking the first point';
      }
      case 'ready': return 'Ready — press Start to animate';
      case 'animating': return 'Animating...';
      case 'done': return 'Done! Press Reset to start over';
    }
  },

  canStart: () => get().phase === 'ready',
  canRewatch: () => get().phase === 'done',

  canReset: () => {
    const { phase, inProgressPoints, sourcePoints } = get();
    return phase !== 'drawing-source' || inProgressPoints.length > 0 || sourcePoints.length > 0;
  },

  addPoint: (p: Point) => {
    const { phase, inProgressPoints, sourcePoints } = get();
    if (phase !== 'drawing-source' && phase !== 'drawing-target') return;
    if (phase === 'drawing-target' && inProgressPoints.length >= sourcePoints.length) return;
    set({ inProgressPoints: [...inProgressPoints, p] });
  },

  closeShape: () => {
    const { phase, inProgressPoints, sourcePoints } = get();
    if (inProgressPoints.length < 3) return;
    if (phase === 'drawing-source') {
      set({
        sourcePoints: inProgressPoints,
        inProgressPoints: [],
        snapIndicator: false,
        phase: 'drawing-target',
      });
    } else if (phase === 'drawing-target') {
      if (inProgressPoints.length !== sourcePoints.length) return;
      set({
        targetPoints: inProgressPoints,
        inProgressPoints: [],
        snapIndicator: false,
        phase: 'ready',
      });
    }
  },

  setCursor: (p: Point) => set({ cursorPos: p }),

  setSnap: (v: boolean) => set({ snapIndicator: v }),

  startAnimation: () => {
    if (get().phase !== 'ready') return;
    set({ phase: 'animating', animProgress: 0 });
  },

  setAnimProgress: (t: number) => set({ animProgress: Math.min(1, Math.max(0, t)) }),

  finishAnimation: () => set({ phase: 'done', animProgress: 1 }),

  rewatch: () => {
    if (get().phase !== 'done') return;
    set({ phase: 'animating', animProgress: 0 });
  },

  increaseSpeed: () => {
    const { animSpeed } = get();
    const idx = SPEED_STEPS.indexOf(animSpeed);
    const next = SPEED_STEPS[Math.min(idx + 1, SPEED_STEPS.length - 1)];
    set({ animSpeed: next ?? animSpeed });
  },

  decreaseSpeed: () => {
    const { animSpeed } = get();
    const idx = SPEED_STEPS.indexOf(animSpeed);
    const prev = SPEED_STEPS[Math.max(idx - 1, 0)];
    set({ animSpeed: prev ?? animSpeed });
  },

  reset: () => set({ ...initialState }),
}));
