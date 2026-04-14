'use client';

import { useEffect, useRef } from 'react';
import { useLerpStore } from '@/state/useLerpStore';
import { lerpShape, easeInOut } from '@/utils/lerp';
import { distance } from '@/utils/geometry';
import { Point } from '@/types';
import {
  VERTEX_RADIUS,
  SNAP_RING_RADIUS,
  LINE_WIDTH,
  SOURCE_COLOR,
  SOURCE_FILL,
  TARGET_COLOR,
  TARGET_FILL,
  MORPHED_COLOR,
  MORPHED_FILL,
  VERTEX_COLOR,
  DIVIDER_COLOR,
  SNAP_COLOR,
  GRID_SIZE,
  GRID_DOT_COLOR,
  LABEL_COLOR,
  RUBBER_BAND_COLOR,
  CANVAS_BG,
  CURSOR_LABEL_BG,
  CURSOR_LABEL_FG,
} from '@/constants/config';

function drawGrid(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.strokeStyle = GRID_DOT_COLOR;
  ctx.lineWidth = 0.5;
  ctx.setLineDash([]);
  // Vertical lines
  for (let x = GRID_SIZE; x < W; x += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  // Horizontal lines
  for (let y = GRID_SIZE; y < H; y += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDivider(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  ctx.strokeStyle = DIVIDER_COLOR;
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();

  ctx.fillStyle = LABEL_COLOR;
  ctx.font = '600 11px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.letterSpacing = '0.1em';
  ctx.fillText('SOURCE', W / 4, 22);
  ctx.fillText('TARGET', (3 * W) / 4, 22);
  ctx.letterSpacing = '0em';
  ctx.restore();
}

function drawClosedShape(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  strokeStyle: string,
  fillStyle: string,
  dashed: boolean,
  alpha = 1
) {
  if (points.length < 2) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = strokeStyle;
  ctx.fillStyle = fillStyle;
  ctx.lineWidth = LINE_WIDTH;
  ctx.setLineDash(dashed ? [6, 5] : []);

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawOpenPolyline(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  strokeStyle: string,
  dashed: boolean
) {
  if (points.length < 2) return;
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = LINE_WIDTH;
  ctx.setLineDash(dashed ? [6, 5] : []);
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawRubberBand(ctx: CanvasRenderingContext2D, from: Point, to: Point) {
  ctx.save();
  ctx.strokeStyle = RUBBER_BAND_COLOR;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.restore();
}

function drawVertexDots(ctx: CanvasRenderingContext2D, points: Point[], alpha = 1, color = VERTEX_COLOR) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.setLineDash([]);
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, VERTEX_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSnapIndicator(ctx: CanvasRenderingContext2D, p: Point) {
  const pulse = Math.sin(Date.now() / 250) * 0.25 + 0.75;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = SNAP_COLOR;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(p.x, p.y, SNAP_RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCursorLabel(ctx: CanvasRenderingContext2D, cursor: Point, text: string) {
  const padding = { x: 9, y: 5 };
  ctx.save();
  ctx.font = '600 12px "Space Grotesk", sans-serif';
  const textW = ctx.measureText(text).width;
  const boxW = textW + padding.x * 2;
  const boxH = 22;
  const x = cursor.x - boxW / 2;
  const y = cursor.y - 38;

  ctx.fillStyle = CURSOR_LABEL_BG;
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, 4);
  ctx.fill();

  ctx.fillStyle = CURSOR_LABEL_FG;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cursor.x, y + boxH / 2);
  ctx.restore();
}

function centroid(points: Point[]): Point {
  const cx = points.reduce((s, p) => s + p.x, 0) / points.length;
  const cy = points.reduce((s, p) => s + p.y, 0) / points.length;
  return { x: cx, y: cy };
}

function translateShape(points: Point[], dx: number, dy: number): Point[] {
  return points.map(p => ({ x: p.x + dx, y: p.y + dy }));
}

export function useCanvasRenderer(
  canvasRef: React.RefObject<HTMLCanvasElement | null>
) {
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let running = true;

    function render() {
      if (!running) return;
      rafRef.current = requestAnimationFrame(render);

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const {
        phase,
        sourcePoints,
        targetPoints,
        inProgressPoints,
        cursorPos,
        snapIndicator,
        animProgress,
      } = useLerpStore.getState();

      // Clear
      ctx.fillStyle = CANVAS_BG;
      ctx.fillRect(0, 0, W, H);

      // Grid
      drawGrid(ctx, W, H);

      // Divider + labels
      drawDivider(ctx, W, H);

      if (phase === 'drawing-source' || phase === 'drawing-target') {
        // Draw finalized source shape
        if (sourcePoints.length >= 3) {
          drawClosedShape(ctx, sourcePoints, SOURCE_COLOR, SOURCE_FILL, false);
          drawVertexDots(ctx, sourcePoints, 1, SOURCE_COLOR);
        }

        // Draw finalized target shape (if any, shouldn't happen in drawing-source but guard is harmless)
        if (targetPoints.length >= 3) {
          drawClosedShape(ctx, targetPoints, TARGET_COLOR, TARGET_FILL, true);
          drawVertexDots(ctx, targetPoints, 1, TARGET_COLOR);
        }

        // Draw in-progress polyline
        if (inProgressPoints.length >= 2) {
          const dashed = phase === 'drawing-target';
          const color = phase === 'drawing-target' ? TARGET_COLOR : SOURCE_COLOR;
          drawOpenPolyline(ctx, inProgressPoints, color, dashed);
        }

        // Rubber band from last placed point to cursor
        if (inProgressPoints.length >= 1) {
          drawRubberBand(ctx, inProgressPoints[inProgressPoints.length - 1], cursorPos);
        }

        // Vertex dots for in-progress
        const inProgressColor = phase === 'drawing-target' ? TARGET_COLOR : SOURCE_COLOR;
        drawVertexDots(ctx, inProgressPoints, 1, inProgressColor);

        // Snap indicator on first in-progress point
        if (snapIndicator && inProgressPoints.length >= 3) {
          drawSnapIndicator(ctx, inProgressPoints[0]);
        }

        // Remaining points label above cursor (target phase only)
        if (phase === 'drawing-target') {
          const remaining = sourcePoints.length - inProgressPoints.length;
          if (remaining > 0) {
            drawCursorLabel(ctx, cursorPos, `${remaining} remaining`);
          }
        }

      } else if (phase === 'ready') {
        if (sourcePoints.length >= 3) {
          drawClosedShape(ctx, sourcePoints, SOURCE_COLOR, SOURCE_FILL, false);
          drawVertexDots(ctx, sourcePoints, 1, SOURCE_COLOR);
        }
        if (targetPoints.length >= 3) {
          drawClosedShape(ctx, targetPoints, TARGET_COLOR, TARGET_FILL, true);
          drawVertexDots(ctx, targetPoints, 1, TARGET_COLOR);
        }

      } else if (phase === 'animating' || phase === 'done') {
        // Faded source and target
        if (sourcePoints.length >= 3) {
          drawClosedShape(ctx, sourcePoints, SOURCE_COLOR, SOURCE_FILL, false, 0.25);
          drawVertexDots(ctx, sourcePoints, 0.25, SOURCE_COLOR);
        }
        if (targetPoints.length >= 3) {
          drawClosedShape(ctx, targetPoints, TARGET_COLOR, TARGET_FILL, true, 0.25);
          drawVertexDots(ctx, targetPoints, 0.25, TARGET_COLOR);
        }

        // Morphed shape centered on canvas
        if (sourcePoints.length >= 3 && targetPoints.length >= 3) {
          const easedT = easeInOut(animProgress);
          const morphed = lerpShape(sourcePoints, targetPoints, easedT);
          const c = centroid(morphed);
          const centered = translateShape(morphed, W / 2 - c.x, H / 2 - c.y);
          drawClosedShape(ctx, centered, MORPHED_COLOR, MORPHED_FILL, false);
          drawVertexDots(ctx, centered);
        }
      }
    }

    rafRef.current = requestAnimationFrame(render);
    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [canvasRef]);
}
