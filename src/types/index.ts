export interface Point {
  x: number;
  y: number;
}

export type AppPhase =
  | 'drawing-source'
  | 'drawing-target'
  | 'ready'
  | 'animating'
  | 'done';
