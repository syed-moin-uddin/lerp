'use client';

import { useEffect } from 'react';
import { useLerpStore } from '@/state/useLerpStore';
import { distance } from '@/utils/geometry';
import { SNAP_RADIUS } from '@/constants/config';

export function useDrawingInteraction(
  canvasRef: React.RefObject<HTMLCanvasElement | null>
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    function getPos(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function onMouseMove(e: MouseEvent) {
      const pos = getPos(e);
      const { setCursor, setSnap, phase, inProgressPoints, sourcePoints } =
        useLerpStore.getState();

      setCursor(pos);

      if (phase !== 'drawing-source' && phase !== 'drawing-target') {
        setSnap(false);
        return;
      }

      if (inProgressPoints.length >= 3) {
        const d = distance(pos, inProgressPoints[0]);
        const countOk =
          phase === 'drawing-source' ||
          inProgressPoints.length === sourcePoints.length;
        setSnap(d < SNAP_RADIUS && countOk);
      } else {
        setSnap(false);
      }
    }

    function onClick(e: MouseEvent) {
      const pos = getPos(e);
      const { phase, snapIndicator, addPoint, closeShape, sourcePoints } =
        useLerpStore.getState();

      if (phase !== 'drawing-source' && phase !== 'drawing-target') return;

      const W = canvas!.width;
      if (phase === 'drawing-source' && pos.x >= W / 2) return;
      if (phase === 'drawing-target' && pos.x < W / 2) return;

      if (snapIndicator) {
        const { inProgressPoints } = useLerpStore.getState();
        if (inProgressPoints.length < 3) return;
        if (
          phase === 'drawing-target' &&
          inProgressPoints.length !== sourcePoints.length
        )
          return;
        closeShape();
        return;
      }

      addPoint(pos);
    }

    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onClick);
    return () => {
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onClick);
    };
  }, [canvasRef]);
}
