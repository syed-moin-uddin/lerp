import { Point } from '@/types';

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpPoint(p1: Point, p2: Point, t: number): Point {
  return { x: lerp(p1.x, p2.x, t), y: lerp(p1.y, p2.y, t) };
}

export function lerpShape(src: Point[], tgt: Point[], t: number): Point[] {
  return src.map((p, i) => lerpPoint(p, tgt[i], t));
}

/** Ease-in-out cubic: 3t² - 2t³ */
export function easeInOut(t: number): number {
  return t * t * (3 - 2 * t);
}
