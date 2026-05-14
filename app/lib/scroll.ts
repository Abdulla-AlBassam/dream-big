export const scroll = {
  progress: 0,
  velocity: 0,
};

export function setScroll(progress: number, velocity: number) {
  scroll.progress = progress;
  scroll.velocity = velocity;
}

export const audio = {
  muted: false,
};

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function clamp(x: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, x));
}

export function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
