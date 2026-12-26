/** One flat rectangle: x, y, width, height, color, in his own small pixels. */
export type Part = readonly [number, number, number, number, string]

/**
 * How many of those pixels make a column and a row, which sets how big everyone is drawn. These two come out square,
 * and at 150% scaling exactly two screen pixels each, so every edge is sharp.
 */
export const PER_COLUMN = 16 / 3
export const PER_ROW = 12
/** Clawd's own space, and what each helper beside him adds. */
export const WIDTH = 96
export const HELPER_WIDTH = 38
/** The most who stand beside him. Every agent still has its bar on his screen. */
export const MOST_HELPERS = 5
export const HEIGHT = 48
export const COMPUTERS = 5

export const CLAY = '#d97757'
export const HAND = '#bf5f3e'
export const INK = '#1f1e1d'
export const PAPER = '#f4f1ea'
export const LINE = '#9aa8a0'
export const GREEN = '#2f8560'
export const MINT = '#8fd0b1'
export const GOLD = '#f2bd4b'
export const RED = '#c8323c'
export const BLUE = '#6aabf1'
export const PALE = '#c9d6ce'
export const GRAY = '#7f958a'

/** Room to the left of the art, for the sparks when he hops. */
export const LEFT = 12

/** All that shows of what is being drawn, for a page under the edges of its screen. */
type Window = { left: number; top: number; right: number; bottom: number }
/**
 * The drawing under way. `origin` is where the art's own left edge is: Clawd's, or a helper's. `drop` is how far down
 * it has slipped behind the message box, which hides what is below its edge. `isBlinking` shuts eyes that are open.
 * `window` is all that shows of it for now, if not everything. `into` is how much he is still in the middle of
 * passing the time: 1 while he is, falling to 0 as he puts it away. `lean` is how far he leans toward his screen, off his
 * feet, `shrug` how far his arms are up, and `turned` how far his front has gone round with his face.
 */
export const paint: { parts: Part[]; origin: number; drop: number; isBlinking: boolean; window?: Window | undefined; into: number; lean: number; shrug: number; turned: number } = {
  parts: [],
  origin: LEFT,
  drop: 0,
  isBlinking: false,
  into: 1,
  lean: 0,
  shrug: 0,
  turned: 0,
}
/**
 * Set by `wardrobe.ts` before a frame in which he has something on: each lays it over that piece of him, once it is drawn. `face` goes
 * under his eyes, and `mouth` is for what he chews. `hasHat` says whether there is something on his head.
 */
export const worn: { body?: (x: number, y: number, h: number) => void; arm?: (x: number, y: number, isRight: boolean) => void; leg?: (x: number, y: number, h: number) => void; face?: (left: number, y: number, gap: number) => void; mouth?: (x: number, y: number) => void; hasHat?: boolean } = {}
/**
 * Set by `clicks.ts` before a frame in which someone answers a click: each draws a face its own way, his or a helper's, and
 * answers whether it did.
 */
export const clicked: { him?: (left: number, y: number, gap: number) => boolean; mini?: (id: number) => boolean } = {}
/** On the move, art may stop halfway between two of his pixels: still a whole one on a sharp screen. */
const half = (n: number): number => Math.round(n * 2) / 2

/** Draws a rectangle where the art now is, leaving off whatever the message box hides. */
const lay = (x: number, y: number, width: number, h: number, color: string): void => {
  const left = x + half(paint.origin)
  const from = y + half(paint.drop)
  const top = Math.max(0, from)
  const height = Math.min(HEIGHT, from + h) - top

  if (width > 0 && height > 0) paint.parts.push([left, top, width, height, color])
}
export const put = (x: number, y: number, w: number, h: number, color: string): void => {
  const { window } = paint
  if (window === undefined) return lay(x, y, w, h, color)
  const left = Math.max(x, window.left)
  const top = Math.max(y, window.top)
  lay(left, top, Math.min(x + w, window.right) - left, Math.min(y + h, window.bottom) - top, color)
}
/** Draws only what falls inside a window, such as a page scrolling under the edges of its screen. */
export const within = (left: number, top: number, right: number, bottom: number, draw: () => void): void => {
  const { window: outer } = paint
  paint.window =
    outer === undefined
      ? { left, top, right, bottom }
      : { left: Math.max(left, outer.left), top: Math.max(top, outer.top), right: Math.min(right, outer.right), bottom: Math.min(bottom, outer.bottom) }
  if (paint.window.left < paint.window.right && paint.window.top < paint.window.bottom) draw()
  paint.window = outer
}
export const r = (x: number, y: number, w: number, h: number, color: string): void =>
  put(Math.round(x), Math.round(y), Math.round(w), Math.round(h), color)
/** A thin edge around something white, or it is lost on a white background. There is none before the thing itself comes up. */
export const edge = (x: number, y: number, w: number, h: number): void => {
  if (y + half(paint.drop) < HEIGHT) put(x - 0.5, y - 0.5, w + 1, h + 1, LINE)
}
export const times = (n: number, fn: (i: number) => void): void => {
  for (let i = 0; i < n; i++) fn(i)
}
/** How far `t` has got from one moment to the next, eased, from 0 to 1. */
export const ease = (t: number, from: number, to: number): number => {
  const p = Math.max(0, Math.min(1, (t - from) / (to - from)))

  return (1 - Math.cos(p * Math.PI)) / 2
}
export const pick = <T,>(list: readonly [T, ...T[]], i: number): T => list[i % list.length] ?? list[0]

/**
 * A tiny picture spelled out in rows, a letter for each dot's color and `.` for none, drawn a run at a time. Its dots
 * are half the size of his pixels, which is still a whole one on a sharp screen.
 */
export const stamp = (x: number, y: number, rows: readonly string[], inks: Readonly<Record<string, string>>): void =>
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/([^.])\1*/g)) put(x + run.index / 2, y + j / 2, run[0].length / 2, 0.5, inks[run[1] ?? ''] ?? INK)
  })

// ---- Clawd's own pieces ----

export type Look = 'open' | 'shut' | 'happy'
export const body = (x: number, y: number, h = 16): void => {
  r(x + paint.lean, y, 24, h, CLAY)
  worn.body?.(Math.round(x + paint.lean), Math.round(y), Math.round(h))
}
export const stub = (x: number, y: number, isRight = false): void => {
  r(x + paint.lean, y - paint.shrug, 5, 4, CLAY)
  worn.arm?.(Math.round(x + paint.lean), Math.round(y - paint.shrug), isRight)
}
export const leg = (x: number, y: number, h = 5): void => {
  r(x, y, 2, h, CLAY)
  worn.leg?.(Math.round(x), Math.round(y), Math.round(h))
}
export const legs = (x: number, y: number): void => [2, 6, 16, 20].forEach(q => leg(x + q, y - 1))
export const hand = (x: number, y: number): void => r(x, y - paint.shrug, 4, 4, HAND)
export const keys = (x: number, y: number, n: number, gap: number): void => times(n, i => r(x + i * gap, y, gap > 3 ? 2 : 1, 1, GRAY))
export const eyes = (left: number, y: number, look: Look, gap = 12): void => {
  if (clicked.him?.(left, y, gap) === true) return
  worn.face?.(Math.round(left), Math.round(y), gap)
  ;[left, left + gap].forEach(x => {
    if (look === 'open' && !paint.isBlinking) return r(x, y, 2, 4, INK)
    if (look !== 'happy') return r(x - 1, y + 2, 4, 1, INK)
    r(x - 2, y + 2, 2, 2, INK)
    r(x, y, 2, 2, INK)
    r(x + 2, y + 2, 2, 2, INK)
  })
}
