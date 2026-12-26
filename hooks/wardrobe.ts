import { BLUE, GOLD, GREEN, MINT, paint, PALE, PAPER, pick, put, RED, within, worn } from './pixels'

/**
 * What everyone wears. Clawd dresses by the clock of the computer he is on: a suit in working hours, pyjamas late at night,
 * and nothing at all the rest of the time, as he came. His helpers each get a hat, and some of them glasses.
 */

export type Outfit = 'suit' | 'pyjamas'

// ---- When he wears what: change these to suit your own hours ----

/** The days he works, from 0 for Sunday to 6 for Saturday, and the hours, from the first up to but not including the last. */
export const WORKING = { days: [1, 2, 3, 4, 5], from: 9, to: 18 } as const
/** The hours he is in his pyjamas, every day of the week. They go on past midnight. */
export const LATE = { from: 22, to: 7 } as const

/** Whether an hour is in a stretch of the day, which may go on past midnight. */
const isWithin = (hour: number, { from, to }: { from: number; to: number }): boolean => (from <= to ? hour >= from && hour < to : hour >= from || hour < to)
export const outfitAt = (now: Date): Outfit | undefined => {
  const hour = now.getHours()
  if (isWithin(hour, LATE)) return 'pyjamas'

  return (WORKING.days as readonly number[]).includes(now.getDay()) && isWithin(hour, WORKING) ? 'suit' : undefined
}

// ---- His own clothes ----

const NAVY = '#3a4f78'
const LAPEL = '#52699a'
const SKY = '#a9cdf5'
const STRIPE = '#6ea9e6'
const TIE = '#cc3a44'
const BRASS = '#e6b54a'
const COTTON = { suit: NAVY, pyjamas: SKY } as const
/** How far under the top of his head his collar is. His eyes stay clear of it. */
const COLLAR = 10

/** What is on his front goes round out of sight with his face when he turns his back. */
const suit = (x: number, y: number): void => {
  put(x, y, 24, 20, NAVY)
  const at = x + paint.turned
  // The shirt narrows down to a button, between two lapels.
  ;([[7, 0, 10, 1.5], [8, 1.5, 8, 1.5], [9.5, 3, 5, 1]] as const).forEach(([dx, dy, w, h]) => {
    put(at + dx, y + dy, w, h, LAPEL)
    put(at + dx + 1, y + dy, w - 2, h, PAPER)
  })
  put(at + 11, y, 2, 3, TIE)
  put(at + 11.5, y + 3, 1, 1, TIE)
  put(at + 11.5, y + 5, 1, 0.5, BRASS)
  put(at + 18, y + 2, 2, 1, PAPER)
}
const pyjamas = (x: number, y: number): void => {
  put(x, y, 24, 20, SKY)
  ;[2, 5, 8, 15, 18, 21].forEach(dx => put(x + dx, y, 1, 20, STRIPE))
  const at = x + paint.turned
  put(at + 8, y, 8, 1, PAPER)
  put(at + 9.5, y + 1, 5, 0.5, PAPER)
  ;[2.5, 4.5].forEach(dy => put(at + 11.5, y + dy, 1, 1, PAPER))
}

/** Has him wear something from the next piece of him on. */
export const wear = (outfit: Outfit | undefined): void => {
  delete worn.body
  delete worn.arm
  delete worn.leg
  if (outfit === undefined) return
  const cotton = COTTON[outfit]
  worn.body = (x, y, h) => within(x, y + COLLAR, x + 24, y + h, () => (outfit === 'suit' ? suit : pyjamas)(x, y + COLLAR))
  // Only a hand shows past each cuff, and a foot under each leg.
  worn.arm = (x, y, isRight) => {
    put(isRight ? x : x + 2, y, 3, 4, cotton)
    put(isRight ? x + 3 : x + 1.5, y, 0.5, 4, PAPER)
  }
  worn.leg = (x, y, h) => put(x, y, 2, h - 1.5, cotton)
}
/** How many pieces a sleeve has, which move with the arm in it. */
export const SLEEVE = 2

// ---- What his helpers wear ----

/** A piece of a hat: from the middle of a head, up from its top, how wide and high, and its color if that isn't the hat's own. */
type Piece = readonly [number, number, number, number, string?]
const INKY = '#3d3b39'
/** Wool that shows up on a white background and on a dark one. */
const TRIM = '#b9c4be'
const HATS: readonly [readonly Piece[], ...(readonly Piece[])[]] = [
  // A bowler, a cap back to front, a top hat, a bobble hat, a party hat, a crown and a mortarboard.
  [[-2, 4, 4, 2], [-4, 2, 8, 2]],
  [[-3, 4, 6, 1], [-4, 3, 8, 3], [-7, 1.5, 3, 1.5]],
  [[-3, 6, 6, 6], [-3, 2.5, 6, 1, TRIM], [-5, 1.5, 10, 1.5]],
  [[-1, 6, 2, 2, TRIM], [-3, 4, 6, 1], [-4, 3, 8, 2], [-4.5, 1.5, 9, 1.5, TRIM]],
  [[-0.5, 7, 1, 1, TRIM], [-1, 6, 2, 2], [-2, 4, 4, 2], [-2, 3.5, 4, 0.5, PAPER], [-3, 2, 6, 2], [-3, 1, 6, 0.5, PAPER]],
  [[-4, 4.5, 2, 2.5], [-1, 4.5, 2, 2.5], [2, 4.5, 2, 2.5], [-4, 2, 8, 2], [-0.5, 1.5, 1, 1, PAPER]],
  [[-3, 2, 6, 2], [-5, 3.5, 10, 1.5], [4, 2, 0.5, 2, GOLD], [3.5, 0.5, 1.5, 1, GOLD]],
]
/** How far the tallest of them stands above a head. */
export const TALLEST = 7
const COLORS = [GOLD, GREEN, BLUE, RED, '#ee8fb4', MINT, '#a89af0', PALE] as const
/** Every other one or so can see well enough without. */
const FRAMES = [INKY, undefined, RED, undefined, INKY, GOLD, undefined] as const

/** A helper's own color, which its hat and its bar share. */
export const hatOf = (id: number): string => pick(COLORS, id)
/** Its hat, on a head whose top is at `top` around `middle`. There are as many colors as not hats, so it is long before two are the same. */
export const hat = (id: number, middle: number, top: number, color = hatOf(id)): void =>
  pick(HATS, id + 1).forEach(([dx, up, w, h, own]) => put(middle + dx, top - up, w, h, own ?? color))
/** Its glasses, if it has any, around eyes at `left` and `right`. They go under the eyes. */
export const glasses = (id: number, left: number, right: number, top: number): void => {
  const frame = FRAMES[id % FRAMES.length]
  if (frame === undefined) return
  put(left + 2, top + 2, right - left - 3, 0.5, frame)
  ;[left, right].forEach(x => {
    put(x - 1.5, top + 0.5, 4, 4.5, frame)
    put(x - 1, top + 1, 3, 3.5, PAPER)
  })
}
