import { digit, INKS } from './art'
import { festivalsOn, QUIET } from './festivals'
import type { Festival } from './festivals'
import * as own from './pixels'
import { ease, HAND, paint, pick, put, within, worn } from './pixels'

/**
 * What everyone wears. Clawd goes by the clock and the calendar of the computer he is on: a suit in working hours, pyjamas
 * late at night, something of his own choosing in between, and costumes on days that are special. What it is on a given day is
 * partly luck, so that he is never quite the same twice. His helpers each get a hat, and some of them glasses and a snack.
 */

// ---- When he wears what: change these to suit your own hours ----

/** The days he works, from 0 for Sunday to 6 for Saturday, and the hours, from the first up to but not including the last. */
export const WORKING = { days: [1, 2, 3, 4, 5], from: 9, to: 18 } as const
/** The hours he is in his pyjamas, every day of the week. They go on past midnight. */
export const LATE = { from: 22, to: 7 } as const

/** Whether an hour is in a stretch of the day, which may go on past midnight. */
const isWithin = (hour: number, { from, to }: { from: number; to: number }): boolean => (from <= to ? hour >= from && hour < to : hour >= from || hour < to)
export const outfitAt = (now: Date): 'suit' | 'pyjamas' | undefined => {
  const hour = now.getHours()
  if (isWithin(hour, LATE)) return 'pyjamas'

  return (WORKING.days as readonly number[]).includes(now.getDay()) && isWithin(hour, WORKING) ? 'suit' : undefined
}
/** What kind of day it is, and what time of it. While `key` stays the same he has no reason to change. */
export type Day = { key: string; base: 'suit' | 'pyjamas' | undefined; festivals: readonly Festival[]; year: number }
export const dayAt = (now: Date): Day => {
  const base = outfitAt(now)
  const festivals = festivalsOn(now)
  const year = now.getFullYear()

  return { key: [base, year, ...festivals].join(), base, festivals, year }
}

const near = (n: number): number => Math.round(n * 2) / 2
/** A piece of something, with its edges on the nearest half pixels, which keeps it sharp. */
const lay = (x: number, y: number, w: number, h: number, color: string): void => put(near(x), near(y), Math.max(0.5, near(x + w) - near(x)), Math.max(0.5, near(y + h) - near(y)), color)

// ---- Clothes ----

// A shade off those of his own things, so that nothing he wears is ever taken for a part of him or his work.
const [RED, BLUE, GOLD, GREEN, MINT, PALE, PAPER] = ['#c8323d', '#6aabf2', '#f2bd4c', '#2f8561', '#8fd0b2', '#c9d6cf', '#f4f1eb'] as const
const TIE = '#cc3a44'
const BRASS = '#e6b54a'
const SNOW = '#d5e4ee'
const DARK = '#45424a'
/** How far under the top of his head his collar is. His eyes stay clear of it. */
const COLLAR = 10

/**
 * Something to wear: the color of its sleeves and legs, and of its cuffs, and what is drawn on him from his collar down. `x` is
 * his left side, and `at` the same but gone round with his face when he turns his back. `isWhole` covers his head as well.
 */
type Clothes = { sleeve: string; leg?: string; cuff?: string; mitten?: string; isWhole?: true; draw: (x: number, y: number, at: number) => void }
const plain = (x: number, y: number, color: string): void => lay(x, y, 24, 40, color)
const bits = (x: number, y: number, color: string, list: readonly (readonly [number, number, number?, number?])[]): void => list.forEach(([dx, dy, w = 1, h = 1]) => lay(x + dx, y + dy, w, h, color))
/** A long shirt with a high collar, closed at one side, as an ao dai is. */
const tunic = (color: string, trim: string): Clothes => ({
  sleeve: color,
  leg: '#d9d4c6',
  draw: (x, y, at) => {
    plain(x, y, color)
    bits(at, y, trim, [[9, 0, 6, 1], [14, 1], [15, 2], [16, 3], [3, 3, 2, 2], [19, 4, 2, 1], [7, 4, 2, 1]])
  },
})
/** A shirt with a flag's own colors, and what is on it. */
const tee = (color: string, badge: (at: number, y: number) => void): Clothes => ({
  sleeve: color,
  leg: INKS.a ?? PALE,
  draw: (x, y, at) => {
    plain(x, y, color)
    badge(at, y)
  },
})
const star = (x: number, y: number, color: string): void => bits(x, y, color, [[2, 0, 1, 1], [0, 1, 5, 1], [1, 2, 3, 1], [1, 3, 1, 1], [3, 3, 1, 1]])

const OUTFITS = {
  suit: {
    sleeve: '#3a4f78',
    draw: (x, y, at) => {
      plain(x, y, '#3a4f78')
      // The shirt narrows down to a button, between two lapels.
      ;([[7, 0, 10, 1.5], [8, 1.5, 8, 1.5], [9.5, 3, 5, 1]] as const).forEach(([dx, dy, w, h]) => {
        lay(at + dx, y + dy, w, h, '#52699a')
        lay(at + dx + 1, y + dy, w - 2, h, PAPER)
      })
      bits(at, y, TIE, [[11, 0, 2, 3], [11.5, 3]])
      lay(at + 11.5, y + 5, 1, 0.5, BRASS)
      lay(at + 18, y + 2, 2, 1, PAPER)
    },
  },
  pyjamas: {
    sleeve: '#a9cdf5',
    draw: (x, y, at) => {
      plain(x, y, '#a9cdf5')
      ;[2, 5, 8, 15, 18, 21].forEach(dx => lay(x + dx, y, 1, 40, '#6ea9e6'))
      bits(at, y, PAPER, [[8, 0, 8, 1], [9.5, 1, 5, 0.5], [11.5, 2.5], [11.5, 4.5]])
    },
  },
  tuxedo: {
    sleeve: DARK,
    draw: (x, y, at) => {
      plain(x, y, DARK)
      bits(at, y, PAPER, [[8, 0, 8, 3], [9.5, 3, 5, 1.5]])
      bits(at, y, TIE, [[8.5, 0, 2.5, 2], [13, 0, 2.5, 2], [11, 0.5, 2, 1]])
      bits(at, y, BRASS, [[11.5, 3], [18, 2, 1.5, 1]])
    },
  },
  hawaii: {
    sleeve: '#2f9e9a',
    leg: INKS.t ?? PALE,
    cuff: '#2f9e9a',
    draw: (x, y, at) => {
      plain(x, y, '#2f9e9a')
      bits(at, y, PAPER, [[9, 0, 6, 1], [10.5, 1, 3, 1]])
      bits(x, y, '#f2bd4c', [[3, 1, 2, 2], [17, 4, 2, 2], [20, 0, 2, 1]])
      bits(x, y, '#ee8fb4', [[7, 3, 2, 2], [19, 1.5, 2, 2], [2, 5, 2, 1]])
    },
  },
  hoodie: {
    sleeve: '#6d58b8',
    leg: '#5a6a80',
    draw: (x, y, at) => {
      plain(x, y, '#6d58b8')
      bits(at, y, '#8b78d0', [[6, 0, 12, 1], [7, 4, 10, 3]])
      bits(at, y, PAPER, [[9, 1, 0.5, 2.5], [14.5, 1, 0.5, 2]])
    },
  },
  sailor: {
    sleeve: PAPER,
    leg: '#34508c',
    cuff: '#cc3a44',
    draw: (x, y) => {
      plain(x, y, PAPER)
      ;[0.5, 2.5, 4.5, 6.5, 8.5].forEach(dy => lay(x, y + dy, 24, 1, '#cc3a44'))
    },
  },
  dungarees: {
    sleeve: '#f2bd4c',
    leg: '#4a6da7',
    draw: (x, y, at) => {
      plain(x, y, '#f2bd4c')
      lay(x, y + 4, 24, 40, '#4a6da7')
      bits(at, y, '#4a6da7', [[6, 0, 2, 4], [16, 0, 2, 4], [6, 2, 12, 2]])
      bits(at, y, PAPER, [[6.5, 2], [16.5, 2]])
    },
  },
  ninja: {
    sleeve: DARK,
    cuff: '#cc3a44',
    isWhole: true,
    draw: (x, y, at) => {
      plain(x, y, DARK)
      lay(at + 1, y + 3, 22, 6, INKS.c ?? HAND)
      lay(x, y + 0.5, 24, 1.5, '#cc3a44')
      bits(x, y, '#cc3a44', [[0, 12, 24, 1.5]])
    },
  },
  tet: tunic('#cc3a44', '#f2bd4c'),
  aodai: tunic('#3f7fc4', '#f2bd4c'),
  tang: {
    sleeve: '#b92f3a',
    cuff: '#f2bd4c',
    draw: (x, y, at) => {
      plain(x, y, '#b92f3a')
      bits(at, y, '#f2bd4c', [[9, 0, 6, 1], [11.5, 1, 1, 9], [9.5, 2, 5, 0.5], [9.5, 4, 5, 0.5], [4, 2.5, 2, 2], [18, 2.5, 2, 2]])
    },
  },
  melayu: {
    // A baju melayu, with a woven sampin round the waist.
    sleeve: '#2b8f7b',
    draw: (x, y, at) => {
      plain(x, y, '#2b8f7b')
      bits(at, y, '#f2bd4c', [[10, 0, 4, 1], [11.5, 1.5, 1, 0.5]])
      lay(x, y + 3, 24, 3, '#7a3550')
      ;[1, 5, 9, 13, 17, 21].forEach((dx, i) => lay(x + dx, y + (i % 2 === 0 ? 3.5 : 4.5), 2, 0.5, '#f2bd4c'))
    },
  },
  kurta: {
    sleeve: '#8a3f9c',
    cuff: '#f2bd4c',
    leg: '#d9d4c6',
    draw: (x, y, at) => {
      plain(x, y, '#8a3f9c')
      bits(at, y, '#f2bd4c', [[9, 0, 6, 1], [11, 1, 2, 4], [2, 4, 1, 1], [5, 2, 1, 1], [18, 2, 1, 1], [21, 4, 1, 1]])
    },
  },
  singapore: tee('#d8343f', (at, y) => {
    lay(at - 30, y + 3, 84, 40, PAPER)
    bits(at, y, PAPER, [[5, 0.5, 1, 2], [6, 0, 1, 0.5], [6, 2.5, 1, 0.5], [8, 0], [10, 0], [9, 1.5]])
  }),
  malaysia: tee(PAPER, (at, y) => {
    ;[0, 2, 4, 6, 8].forEach(dy => lay(at - 30, y + dy, 84, 1, '#cc3a44'))
    lay(at + 2, y, 9, 4, '#34508c')
    bits(at, y, '#f2bd4c', [[4, 0.5, 1, 3], [5, 0.5, 1, 0.5], [5, 3, 1, 0.5], [7, 1, 2, 2]])
  }),
  vietnam: tee('#d22f38', (at, y) => star(at + 9.5, y + 1, '#f7cf3d')),
  china: tee('#d22f38', (at, y) => {
    star(at + 4, y + 1, '#f7cf3d')
    bits(at, y, '#f7cf3d', [[10, 0.5], [12, 1.5], [12, 3], [10, 4.5]])
  }),
  santa: {
    sleeve: '#cc3a44',
    cuff: PAPER,
    mitten: '#2f8561',
    draw: (x, y, at) => {
      plain(x, y, '#cc3a44')
      lay(at + 10.5, y, 3, 40, '#eef2f0')
      lay(x, y + 3.5, 24, 1.5, DARK)
      lay(at + 10, y + 3, 4, 2.5, BRASS)
    },
  },
  jumper: {
    // The kind an aunt knits.
    sleeve: '#2f8561',
    cuff: '#cc3a44',
    leg: '#74492a',
    draw: (x, y) => {
      plain(x, y, '#2f8561')
      lay(x, y, 24, 1, '#cc3a44')
      ;[1, 5, 9, 13, 17, 21].forEach(dx => bits(x + dx, y, PAPER, [[0, 2, 0.5, 0.5], [1, 2.5, 0.5, 0.5], [2, 2, 0.5, 0.5]]))
      ;[2, 8, 14, 20].forEach(dx => bits(x + dx, y, '#cc3a44', [[0.5, 3.5, 1, 1], [0, 4.5, 2, 1]]))
    },
  },
  snowman: {
    sleeve: SNOW,
    cuff: '#74492a',
    mitten: '#74492a',
    isWhole: true,
    draw: (x, y, at) => {
      plain(x, y, SNOW)
      bits(at, y, '#3d3b39', [[11.5, 12.5], [11.5, 14.5]])
      lay(x, y + 9.5, 24, 2, '#cc3a44')
      lay(at + 17, y + 11, 3, 4, '#cc3a44')
      ;[2, 7, 12, 17].forEach(dx => lay(x + dx, y + 9.5, 2, 2, '#2f8561'))
    },
  },
  bones: {
    sleeve: DARK,
    cuff: PAPER,
    draw: (x, y, at) => {
      plain(x, y, DARK)
      bits(at, y, PAPER, [[11.5, 0, 1, 6], [7, 0.5, 10, 1], [8, 2.5, 8, 1], [9, 4.5, 6, 1]])
    },
  },
  pumpkin: {
    sleeve: '#2f8561',
    cuff: '#1f5c43',
    leg: '#2f8561',
    draw: (x, y, at) => {
      plain(x, y, '#ee8a3c')
      ;[3, 8, 15, 20].forEach(dx => lay(x + dx, y, 1, 40, '#c9682a'))
      bits(at, y, '#3d3b39', [[7, 1, 2, 1.5], [15, 1, 2, 1.5], [7, 3.5, 10, 1], [9, 4.5, 2, 0.5], [13, 4.5, 2, 0.5]])
    },
  },
  pirate: {
    sleeve: PAPER,
    leg: DARK,
    cuff: '#cc3a44',
    draw: (x, y, at) => {
      plain(x, y, PAPER)
      ;[1, 3, 5].forEach(dy => lay(x, y + dy, 24, 1, '#34508c'))
      bits(at, y, '#74492a', [[0, 0, 6, 40], [18, 0, 6, 40]])
    },
  },
  worker: {
    sleeve: '#ee8a3c',
    leg: '#34508c',
    draw: (x, y, at) => {
      plain(x, y, '#ee8a3c')
      bits(at, y, '#f7e36b', [[4, 0, 2, 40], [18, 0, 2, 40]])
      lay(x, y + 3, 24, 1.5, '#f7e36b')
      lay(at + 11.5, y, 1, 40, '#c9682a')
    },
  },
} as const satisfies Record<string, Clothes>
export type Outfit = keyof typeof OUTFITS

// ---- Hats ----

/** A piece of something: from the middle of a head, up from its top, how wide and high, and its color if that isn't the hat's own. */
type Piece = readonly [number, number, number, number, string?]
/** Clawd's own, on a head 24 wide. None is higher than eight, so his thoughts still fit over it. */
export const HIGHEST = 8
const TOPS = {
  santa: [[-10, 5, 19, 3, RED], [-11, 7, 14, 2, RED], [-11, 8, 8, 1, RED], [-13, 6, 3, 4, RED], [-15, 2.5, 4, 4, SNOW], [-12.5, 2, 25, 2.5, SNOW]],
  party: [[-1, 8, 2, 1.5, GOLD], [-1.5, 7, 3, 2, '#a89af0'], [-2.5, 5, 5, 2, '#ee8fb4'], [-3.5, 3, 7, 2, '#a89af0'], [-4.5, 1, 9, 1, '#ee8fb4']],
  topper: [[-6, 8, 12, 7, DARK], [-6, 3, 12, 1.5, RED], [-9, 1.5, 18, 1.5, DARK]],
  bowler: [[-6, 6, 12, 1, '#74492a'], [-7, 5, 14, 4, '#74492a'], [-7, 2.5, 14, 1, GOLD], [-10, 1.5, 20, 1.5, '#74492a']],
  // A khan dong, wound round and round.
  turban: [[-7, 7, 14, 2, '#34508c'], [-10, 5.5, 20, 2, '#4668ad'], [-12, 3.5, 24, 2, '#34508c'], [-12.5, 1.5, 25, 1.5, '#f2bd4c']],
  // A non la.
  conical: [[-1.5, 8, 3, 1.5, '#d8b878'], [-4, 6.5, 8, 1.5, '#ead2a0'], [-7, 5, 14, 1.5, '#d8b878'], [-10.5, 3.5, 21, 1.5, '#ead2a0'], [-14, 2, 28, 2, '#d8b878']],
  songkok: [[-9, 6.5, 18, 1, '#5a5661'], [-10, 5.5, 20, 5.5, DARK]],
  mandarin: [[-1, 8, 2, 2, RED], [-6, 6.5, 12, 1.5, DARK], [-9, 5, 18, 3, DARK], [-10, 2, 20, 2, '#f2bd4c']],
  bunny: [[-9, 8, 4, 8, SNOW], [-8, 7, 2, 6, '#ee8fb4'], [5, 8, 4, 8, SNOW], [6, 7, 2, 6, '#ee8fb4']],
  cat: [[-11, 5, 2, 2, DARK], [-11, 3, 5, 3, DARK], [-9.5, 2.5, 2, 2, '#ee8fb4'], [9, 5, 2, 2, DARK], [6, 3, 5, 3, DARK], [7.5, 2.5, 2, 2, '#ee8fb4']],
  antlers: [[-9, 8, 1.5, 3, '#74492a'], [-6, 8, 1.5, 3, '#74492a'], [-9, 5.5, 4.5, 1.5, '#74492a'], [-7, 4, 1.5, 4, '#74492a'], [7.5, 8, 1.5, 3, '#74492a'], [4.5, 8, 1.5, 3, '#74492a'], [4.5, 5.5, 4.5, 1.5, '#74492a'], [5.5, 4, 1.5, 4, '#74492a']],
  witch: [[2, 8, 4, 1.5, '#6d58b8'], [-1, 7, 5, 2, '#6d58b8'], [-4, 5, 8, 2.5, '#6d58b8'], [-6, 3, 12, 1.5, '#ee8a3c'], [-13, 1.5, 26, 1.5, '#6d58b8']],
  stalk: [[-1, 5, 3, 3, '#74492a'], [-4, 2, 8, 2, '#2f8561'], [4, 4, 4, 1.5, '#2f8561']],
  helmet: [[-1.5, 7, 3, 5, '#f7e36b'], [-8, 6, 16, 4.5, '#f2bd4c'], [-11, 1.5, 22, 1.5, '#d99a2b']],
  mortar: [[-6, 3, 12, 3, DARK], [-11, 5, 22, 2, DARK], [8, 4, 1, 4, GOLD], [7.5, 0.5, 2, 2, GOLD]],
  chef: [[-7, 8, 6, 4, SNOW], [-1, 8, 8, 4, '#c3d3de'], [-8, 6.5, 16, 3, SNOW], [-7, 3.5, 14, 3.5, '#c3d3de']],
  crown: [[-7, 7, 2, 4, GOLD], [-1, 7, 2, 4, GOLD], [5, 7, 2, 4, GOLD], [-7, 4, 14, 4, GOLD], [-4.5, 2.5, 1.5, 1.5, RED], [-0.75, 2.5, 1.5, 1.5, BLUE], [3, 2.5, 1.5, 1.5, GREEN]],
  propeller: [[-6, 8, 12, 1, RED], [-0.5, 7, 1, 2, INKS.k], [-6, 5, 4, 5, BLUE], [-2, 5, 4, 5, GOLD], [2, 5, 4, 5, RED], [-7, 1, 14, 1, GREEN]],
  cowboy: [[-6, 7, 5, 2, '#a8713f'], [1, 7, 5, 2, '#a8713f'], [-6, 5.5, 12, 4, '#a8713f'], [-6, 2.5, 12, 1, '#74492a'], [-14, 3, 3, 1.5, '#a8713f'], [11, 3, 3, 1.5, '#a8713f'], [-13, 1.5, 26, 1.5, '#a8713f']],
  beret: [[-1, 5.5, 2, 1.5, '#9c2833'], [-11, 4, 18, 2, RED], [-12, 2.5, 21, 2, RED]],
  tricorn: [[-8, 6.5, 16, 3, DARK], [-13, 4.5, 26, 3, DARK], [-11, 1.5, 22, 1.5, GOLD], [-1.5, 6, 3, 2, PAPER], [-1, 4, 2, 1, PAPER]],
  duck: [[-1, 8, 4, 3, '#f7cf3d'], [3, 7, 2, 1, '#ee8a3c'], [1, 7.3, 0.7, 0.8, INKS.k], [-5, 5, 8, 4, '#f7cf3d'], [-6, 6, 2, 2, '#f7cf3d'], [-3, 4, 3, 1.5, '#d99a2b']],
  sprout: [[-0.5, 5, 1, 5, GREEN], [-4, 7.5, 3.5, 2.5, MINT], [0.5, 6.5, 3.5, 2.5, GREEN]],
  flower: [[6, 5.5, 2, 5, '#ee8fb4'], [4.5, 4, 5, 2, '#ee8fb4'], [6, 4, 2, 2, GOLD], [3, 1.5, 2, 1.5, GREEN]],
  lily: [[6, 5, 2, 5, SNOW], [4.5, 3.8, 5, 2, SNOW], [6.3, 3.6, 1.4, 1.4, GOLD], [3, 1.5, 2, 1.5, GREEN]],
  lotus: [[-1.5, 6, 3, 5, '#f3b6cd'], [-5, 4.5, 3, 4, '#ee8fb4'], [2, 4.5, 3, 4, '#ee8fb4'], [-3, 3, 6, 3, '#f3b6cd'], [-6, 1, 12, 1, GREEN]],
  rose: [[5, 5, 5, 4, RED], [6, 4.5, 2.5, 1.5, '#ee8fb4'], [3, 2, 2.5, 1.5, GREEN], [9.5, 1.5, 2.5, 1.5, GREEN]],
  band: [[-12, -0.5, 24, 1.5, RED], [-14, 0, 2.5, 3, RED], [-4, -0.5, 8, 1.5, PAPER]],
  lion: [[-9, 8, 4, 3, GOLD], [5, 8, 4, 3, GOLD], [-1.5, 7.5, 3, 2, RED], [-11, 5.5, 22, 3, RED], [-12.5, 3, 25, 3, SNOW], [-8, 5, 3, 1.5, GOLD], [5, 5, 3, 1.5, GOLD]],
  balloon: [[4, 8, 5, 5, '#ee8fb4'], [5, 7.3, 1, 1.5, PAPER], [6, 3, 0.5, 3, INKS.s]],
  pie: [[-6, 4.5, 12, 1.5, '#d8b878'], [-7, 3, 14, 3, '#a8713f'], [-3, 4.3, 1.5, 1, RED], [2, 4.3, 1.5, 1, RED]],
} as const satisfies Record<string, readonly Piece[]>
export type Top = keyof typeof TOPS

// ---- Faces ----

/** Something round his eyes or on his face, under his eyes. `left` and `right` are where his eyes start, and `y` their top. */
type Mask = (left: number, right: number, y: number, year: number) => void
const lenses = (left: number, right: number, y: number, frame: string, glass: string): void => {
  lay(left + 4, y + 1, right - left - 6, 0.5, frame)
  ;[left, right].forEach(x => {
    lay(x - 2.5, y - 1.5, 7, 7, frame)
    lay(x - 1.5, y - 0.5, 5, 5, glass)
  })
}
const moustache = (left: number, right: number, y: number, color: string): void => {
  const middle = (left + right) / 2 + 1
  bits(middle, y + 5, color, [[-4, 0, 8, 1.5], [-5.5, -0.5, 2, 1], [3.5, -0.5, 2, 1], [-6, -1.5, 1, 1], [5, -1.5, 1, 1]])
}
const FACES = {
  round: (left, right, y) => lenses(left, right, y, '#3d3b39', PAPER),
  reading: (left, right, y) => lenses(left, right, y, '#cc3a44', PAPER),
  monocle: (left, right, y) => {
    bits(right, y, '#f2bd4c', [[-2.5, -1.5, 7, 7], [4, 5, 0.5, 2.5], [3.5, 7, 0.5, 2]])
    lay(right - 1.5, y - 0.5, 5, 5, PAPER)
    moustache(left, right, y, '#74492a')
  },
  professor: (left, right, y) => {
    bits(right, y, '#f2bd4c', [[-2.5, -1.5, 7, 7], [4, 5, 0.5, 2.5]])
    lay(right - 1.5, y - 0.5, 5, 5, PAPER)
  },
  shades: (left, right, y) => {
    lay(left - 4, y - 0.5, right - left + 10, 1, '#3d3b39')
    ;[left, right].forEach(x => bits(x, y, '#5a5661', [[-2.5, -0.5, 7, 4], [-1.5, 3.5, 5, 1]]))
    ;[left, right].forEach(x => bits(x, y, SNOW, [[2.8, 0.3, 1, 1], [2.3, 1.3, 0.7, 0.7]]))
  },
  hearts: (left, right, y) => {
    lay(left + 4, y + 1, right - left - 6, 0.5, '#c25f8b')
    ;[left, right].forEach(x => bits(x, y, '#ee8fb4', [[-3, -1.5, 3.5, 3], [1.5, -1.5, 3.5, 3], [-3, 0, 8, 2.5], [-2, 2.5, 6, 1.5], [-1, 4, 4, 1], [0, 5, 2, 1]]))
  },
  stars: (left, right, y) => {
    lay(left + 4, y + 1, right - left - 6, 0.5, '#d99a2b')
    ;[left, right].forEach(x => bits(x, y, '#f7cf3d', [[0, -3, 2, 2], [-1, -1, 4, 6], [-3.5, 0, 9, 2], [-2, 2, 6, 2], [-3, 4, 2.5, 1.5], [2.5, 4, 2.5, 1.5]]))
  },
  cinema: (left, right, y) => {
    lay(left - 2.5, y - 1.5, right - left + 7, 1, PAPER)
    ;([[left, '#e46a72'], [right, '#63b7d8']] as const).forEach(([x, glass]) => {
      lay(x - 2.5, y - 1.5, 7, 7, PAPER)
      lay(x - 1.5, y - 0.5, 5, 5, glass)
    })
  },
  disguise: (left, right, y) => {
    lenses(left, right, y, '#3d3b39', PAPER)
    bits(left, y, '#3d3b39', [[-1.5, -3, 5, 1]])
    bits(right, y, '#3d3b39', [[-1.5, -3, 5, 1]])
    const middle = (left + right) / 2 + 1
    bits(middle, y, '#ee9d80', [[-1.5, 1, 3, 4]])
    bits(middle, y, '#3d3b39', [[-5, 5, 10, 2]])
  },
  patch: (left, right, y) => {
    lay(left - 4, y - 1.5, right - left + 10, 1, '#3d3b39')
    bits(left, y, '#3d3b39', [[-2, -1, 6, 5.5], [-1, 4.5, 4, 1]])
  },
  beard: (left, right, y) => {
    const middle = (left + right) / 2 + 1
    bits(middle, y, SNOW, [[-9, 4.5, 18, 3], [-8, 7.5, 16, 2], [-6, 9.5, 12, 1.5], [-3, 11, 6, 1]])
    bits(middle, y, '#9c2833', [[-1.5, 6.5, 3, 1]])
    bits(middle, y, PAPER, [[-4.5, 4.5, 4, 1.5], [0.5, 4.5, 4, 1.5]])
  },
  rednose: (left, right, y) => {
    const middle = (left + right) / 2 + 1
    bits(middle, y, '#e0343f', [[-2, 2.5, 4, 3]])
    bits(middle, y, PAPER, [[-1.2, 3, 1, 1]])
  },
  carrot: (left, right, y) => {
    const middle = (left + right) / 2 + 1
    bits(middle, y, '#ee8a3c', [[-1.5, 2.5, 4, 1], [-1.5, 3.5, 6, 1], [-1.5, 4.5, 2, 0.5]])
  },
  whiskers: (left, right, y) => {
    const middle = (left + right) / 2 + 1
    bits(middle, y, '#ee8fb4', [[-1, 3, 2, 1]])
    bits(middle, y, '#3d3b39', [[-9, 4, 4, 0.5], [-9, 5.5, 4, 0.5], [5, 4, 4, 0.5], [5, 5.5, 4, 0.5]])
  },
  blush: (left, right, y) => [left - 2, right + 1].forEach(x => lay(x, y + 4.5, 3, 1.5, '#ee8fa0')),
  moustache: (left, right, y) => moustache(left, right, y, '#3d3b39'),
  /** The glasses everyone wears for a week: the year on top, and an eye through each side. */
  year: (left, right, y, year) => {
    lenses(left, right, y, '#c25f8b', PAPER)
    const from = (left + right) / 2 + 1 - 11.5
    ;[...String(year)].forEach((n, i) => {
      // In relief, so that it can be read on him and over him.
      digit(near(from + i * 6 + 0.5), y - 9, Number(n), '#7a3550', 1.5)
      digit(near(from + i * 6), y - 9.5, Number(n), pick(['#f2bd4c', '#e0525c', '#f2bd4c', '#e0525c'], i), 1.5)
    })
  },
} as const satisfies Record<string, Mask>
export type Face = keyof typeof FACES
/** What stands up over his head as a hat does. */
const isTall = (face: Face | undefined): boolean => face === 'year'

// ---- What to put on ----

/** What he keeps going with when the work goes on and on: in his free hand if he has one, or else he chews gum. */
export const SNACKS = ['ice', 'boba', 'donut', 'cookie', 'banhmi', 'satay', 'mooncake', 'durian', 'melon', 'onigiri', 'candy', 'ketupat', 'gingerbread', 'zongzi', 'tart'] as const
export type Snack = (typeof SNACKS)[number]
const DAILY: readonly Snack[] = ['ice', 'boba', 'donut', 'cookie', 'banhmi', 'satay', 'durian', 'melon', 'onigiri']

export type Look = {
  outfit?: Outfit | undefined
  top?: Top | undefined
  face?: Face | undefined
  snack: Snack
  /** The hats his helpers may get, and what turns the hats round among them. */
  minis: readonly MiniHat[]
  salt: number
  year: number
}
type Choice = { outfit?: Outfit; top?: Top; face?: Face }
/** What there is to choose from: whole costumes, a hat or a face for over his usual clothes, hats for his helpers, and a snack. */
type Wardrobe = { costumes?: readonly Choice[]; extras?: readonly Choice[]; minis?: readonly MiniHat[]; snacks?: readonly Snack[] }

const FLOWERS: Wardrobe = { extras: [{ top: 'flower' }, { top: 'rose' }, { top: 'flower', face: 'blush' }], minis: ['flower', 'bow'] }
const WARDROBES: Readonly<Record<Festival, Wardrobe>> = {
  newyear: { costumes: [{ outfit: 'tuxedo', face: 'year' }, { outfit: 'hawaii', face: 'year' }, { face: 'year' }], extras: [{ face: 'year' }], minis: ['digit'], snacks: ['donut'] },
  eve: { costumes: [{ outfit: 'tuxedo', top: 'party' }, { outfit: 'tuxedo', top: 'topper', face: 'monocle' }, { outfit: 'tuxedo', top: 'party', face: 'stars' }], extras: [{ top: 'party' }], minis: ['party', 'topper'] },
  thaipusam: { costumes: [{ outfit: 'kurta', top: 'flower' }], extras: [{ top: 'flower' }], minis: ['flower'] },
  kitchen: { costumes: [{ outfit: 'aodai', top: 'turban' }], minis: ['turban', 'carp'], snacks: ['candy'] },
  tet: { costumes: [{ outfit: 'tet', top: 'turban' }, { outfit: 'tet', top: 'conical' }, { outfit: 'aodai', top: 'turban' }, { outfit: 'tet', top: 'flower', face: 'blush' }], extras: [{ top: 'turban' }, { top: 'conical' }], minis: ['turban', 'conical', 'flower'], snacks: ['candy', 'melon'] },
  cny: { costumes: [{ outfit: 'tang', top: 'mandarin' }, { outfit: 'tang', top: 'lion' }, { outfit: 'tang', top: 'mandarin', face: 'moustache' }], extras: [{ top: 'mandarin' }, { top: 'lion' }], minis: ['mandarin', 'lion', 'flower'], snacks: ['tart', 'candy'] },
  lanterns: { costumes: [{ outfit: 'tang', top: 'lion' }], minis: ['mandarin', 'lion'] },
  valentine: { extras: [{ face: 'hearts' }, { face: 'hearts', top: 'rose' }, { top: 'rose', face: 'blush' }], minis: ['heart', 'bow'], snacks: ['donut', 'candy'] },
  women: FLOWERS,
  pi: { extras: [{ top: 'pie' }, { top: 'pie', face: 'round' }], minis: ['pi'] },
  raya: { costumes: [{ outfit: 'melayu', top: 'songkok' }, { outfit: 'melayu', top: 'songkok', face: 'round' }], extras: [{ top: 'songkok' }], minis: ['songkok', 'flower'], snacks: ['ketupat', 'satay', 'tart'] },
  fools: { extras: [{ face: 'disguise' }, { face: 'disguise', top: 'propeller' }, { top: 'duck', face: 'rednose' }], minis: ['propeller', 'duck', 'party'] },
  goodfriday: { extras: [{ top: 'lily' }, {}], minis: ['lily'] },
  easter: { extras: [{ top: 'bunny' }, { top: 'bunny', face: 'whiskers' }], minis: ['bunny'], snacks: ['cookie'] },
  qingming: { extras: [{ top: 'lily' }, {}], minis: ['lily'] },
  hung: { costumes: [{ outfit: 'aodai', top: 'turban' }, { outfit: 'tet', top: 'turban' }], minis: ['turban', 'conical'], snacks: ['zongzi'] },
  reunification: { costumes: [{ outfit: 'vietnam', top: 'conical' }, { outfit: 'vietnam', top: 'band' }], minis: ['conical', 'flag'], snacks: ['banhmi'] },
  labour: { costumes: [{ outfit: 'worker', top: 'helmet' }], extras: [{ top: 'helmet' }], minis: ['helmet'] },
  vesak: { extras: [{ top: 'lotus' }], minis: ['lotus'] },
  haji: { costumes: [{ outfit: 'melayu', top: 'songkok' }], extras: [{ top: 'songkok' }], minis: ['songkok'], snacks: ['ketupat'] },
  children: { extras: [{ top: 'propeller' }, { top: 'balloon', face: 'blush' }, { top: 'duck' }], minis: ['propeller', 'duck', 'bow'], snacks: ['ice'] },
  muharram: { costumes: [{ outfit: 'melayu', top: 'songkok' }], minis: ['songkok'] },
  agong: { costumes: [{ outfit: 'melayu', top: 'songkok' }, { outfit: 'malaysia', top: 'crown' }], minis: ['crown', 'songkok'], snacks: ['satay'] },
  dragonboat: { costumes: [{ outfit: 'sailor', top: 'band' }], extras: [{ top: 'band' }], minis: ['band'], snacks: ['zongzi'] },
  martyrs: { extras: [{ top: 'lily' }, {}], minis: ['lily'] },
  cats: { extras: [{ top: 'cat', face: 'whiskers' }], minis: ['cat'] },
  qixi: { extras: [{ face: 'hearts' }, { top: 'rose', face: 'blush' }], minis: ['heart'] },
  sgday: { costumes: [{ outfit: 'singapore', top: 'party' }, { outfit: 'singapore', face: 'shades' }, { outfit: 'singapore', face: 'stars' }], minis: ['flag', 'party'], snacks: ['ice', 'satay'] },
  maulid: { costumes: [{ outfit: 'melayu', top: 'songkok' }], minis: ['songkok'] },
  vulan: { extras: [{ top: 'rose' }], minis: ['flower'] },
  merdeka: { costumes: [{ outfit: 'malaysia', top: 'songkok' }, { outfit: 'malaysia', face: 'stars' }], minis: ['flag', 'songkok'], snacks: ['satay', 'durian'] },
  vnday: { costumes: [{ outfit: 'vietnam', top: 'conical' }, { outfit: 'vietnam', face: 'stars' }], minis: ['flag', 'conical'], snacks: ['banhmi'] },
  teachers: { extras: [{ top: 'mortar', face: 'reading' }, { top: 'mortar', face: 'monocle' }], minis: ['mortar'] },
  programmers: { extras: [{ face: 'round', top: 'propeller' }, { face: 'cinema' }], minis: ['propeller', 'phones'], snacks: ['boba'] },
  moon: { extras: [{ top: 'bunny' }, { top: 'bunny', face: 'whiskers' }], costumes: [{ outfit: 'tang', top: 'bunny' }], minis: ['bunny', 'moon'], snacks: ['mooncake'] },
  malaysiaday: { costumes: [{ outfit: 'malaysia', top: 'songkok' }, { outfit: 'malaysia', face: 'shades' }], minis: ['flag', 'songkok'], snacks: ['satay'] },
  pirates: { costumes: [{ outfit: 'pirate', top: 'tricorn', face: 'patch' }], minis: ['tricorn'] },
  cnday: { costumes: [{ outfit: 'china', top: 'mandarin' }, { outfit: 'china', face: 'stars' }], minis: ['flag', 'mandarin'] },
  deepavali: { costumes: [{ outfit: 'kurta' }, { outfit: 'kurta', top: 'flower' }], extras: [{ top: 'flower' }], minis: ['flower', 'flame'], snacks: ['candy'] },
  halloween: { costumes: [{ outfit: 'pumpkin', top: 'stalk' }, { outfit: 'bones', top: 'witch' }, { outfit: 'ninja' }, { outfit: 'pirate', top: 'tricorn', face: 'patch' }], extras: [{ top: 'witch' }, { top: 'cat', face: 'whiskers' }], minis: ['witch', 'pumpkin', 'cat'], snacks: ['candy'] },
  culture: { costumes: [{ outfit: 'aodai', top: 'conical' }, { outfit: 'aodai', top: 'turban' }], minis: ['conical', 'turban'], snacks: ['banhmi'] },
  solstice: { extras: [{ top: 'beret' }], minis: ['bobble'], snacks: ['candy'] },
  xmas: {
    costumes: [{ outfit: 'santa', top: 'santa', face: 'beard' }, { outfit: 'snowman', top: 'topper', face: 'carrot' }, { outfit: 'jumper', top: 'antlers', face: 'rednose' }, { outfit: 'santa', top: 'santa' }, { outfit: 'jumper', top: 'santa', face: 'round' }],
    extras: [{ top: 'santa' }, { top: 'antlers', face: 'rednose' }],
    minis: ['santa', 'antlers', 'snowman', 'tree'],
    snacks: ['gingerbread', 'candy'],
  },
}
/** What he fancies on an ordinary day off, and now and then over his suit or his pyjamas. */
const CASUAL: readonly Choice[] = [
  {}, {}, { outfit: 'hawaii', face: 'shades' }, { outfit: 'hoodie' }, { outfit: 'hoodie', face: 'round' }, { outfit: 'sailor', top: 'beret' }, { outfit: 'sailor', top: 'beret', face: 'moustache' },
  { outfit: 'dungarees' }, { outfit: 'dungarees', top: 'propeller' }, { top: 'cowboy' }, { top: 'chef', face: 'moustache' }, { top: 'duck' }, { top: 'sprout' }, { top: 'crown' }, { face: 'cinema' }, { top: 'cat', face: 'whiskers' },
  { face: 'stars' }, { top: 'flower' }, { outfit: 'hawaii', top: 'duck', face: 'shades' }, { outfit: 'ninja' }, { outfit: 'tuxedo', top: 'topper', face: 'monocle' },
]
const OFFICE: readonly Choice[] = [{}, {}, { face: 'monocle' }, { face: 'round' }, { face: 'reading' }, { top: 'bowler' }, { top: 'bowler', face: 'monocle' }, { top: 'topper', face: 'professor' }, { face: 'moustache' }, { face: 'shades' }]
const BEDTIME: readonly Choice[] = [{}, {}, {}, { face: 'round' }, { top: 'sprout' }, { face: 'reading' }, { top: 'duck' }]

/** Puts something together for a day. `luck` answers a number from 0 up to 1, and another each time. */
export const dressFor = ({ base, festivals, year }: Day, luck: () => number = Math.random): Look => {
  const any = <T,>(list: readonly T[]): T | undefined => list[Math.floor(luck() * list.length)]
  const today = festivals.map(name => WARDROBES[name])
  const costumes = today.flatMap(({ costumes: list = [] }) => list)
  const extras = today.flatMap(({ extras: list = [] }) => list)
  const usual = base === 'suit' ? OFFICE : base === 'pyjamas' ? BEDTIME : CASUAL
  // On a festival he dresses up two times in three, and otherwise wears something for it over his usual clothes.
  const choice = festivals.length === 0 ? any(usual) : costumes.length > 0 && (extras.length === 0 || luck() < 0.66) ? any(costumes) : any(extras)
  const minis = today.flatMap(({ minis: list = [] }) => list)
  const snacks = today.flatMap(({ snacks: list = [] }) => list)
  // Quiet days have quiet clothes.
  const isQuiet = festivals.some(name => QUIET.includes(name))

  return {
    outfit: choice?.outfit ?? base,
    top: choice?.top,
    face: choice?.face,
    snack: (snacks.length > 0 && luck() < 0.7 ? any(snacks) : any(DAILY)) ?? 'ice',
    // A few come as they like.
    minis: minis.length === 0 ? EVERYDAY : isQuiet ? minis : [...minis, ...minis, ...minis, ...EVERYDAY.slice(0, 2)],
    salt: Math.floor(luck() * 840),
    year,
  }
}
export const hasHat = (look: Look | undefined): boolean => look?.top !== undefined || isTall(look?.face)
/** Whether what he has on would look odd from behind, or with a yawn in it. */
export const hasFace = (look: Look | undefined): boolean => look?.face !== undefined || (look?.outfit !== undefined && (OUTFITS[look.outfit] as Clothes).isWhole === true)

/** Has him wear something from the next piece of him on. `capped` is how far his nightcap has come down, which his hat makes way for. */
export const wear = (look: Look | undefined, capped = 0): void => {
  delete worn.body
  delete worn.arm
  delete worn.leg
  delete worn.face
  delete worn.mouth
  worn.hasHat = hasHat(look) && capped < 1
  theme = look
  if (look === undefined) return
  const { outfit, top, face, year } = look
  const clothes: Clothes | undefined = outfit && OUTFITS[outfit]
  let head = 0
  worn.body = (x, y, h) => {
    head = x
    const at = x + paint.turned
    if (clothes !== undefined) {
      const from = clothes.isWhole === true ? 0 : COLLAR
      within(x, y + from, x + 24, y + h, () => clothes.draw(x, y + from, at))
    }
    // Under a low ceiling it is pushed down a little.
    if (top !== undefined && capped < 1) TOPS[top].forEach(([dx, up, w, tall, color]: Piece) => lay(x + 12 + dx, Math.max(y, Math.min(y + 2, HIGHEST - 3)) - up - 34 * ease(capped, 0, 1), w, tall, color ?? RED))
    worn.mouth?.(x, y)
  }
  if (clothes !== undefined) {
    // Only a hand shows past each cuff, and a foot under each leg.
    worn.arm = (x, y, isRight) => {
      lay(isRight ? x : x + 2, y, 3, 4, clothes.sleeve)
      if (clothes.mitten === undefined) lay(isRight ? x + 3 : x + 1.5, y, 0.5, 4, clothes.cuff ?? PAPER)
      else lay(isRight ? x + 3 : x, y, 2, 4, clothes.mitten)
    }
    worn.leg = (x, y, h) => lay(x, y, 2, h - 1.5, clothes.leg ?? clothes.sleeve)
  }
  // When he looks aside his eyes move behind his glasses, which stay on his face.
  if (face !== undefined) worn.face = (left, y, gap) => {
    const on = Math.max(head + 2.5, Math.min(head + 19.5 - gap, left))
    FACES[face](on, on + gap, y, year)
  }
}
/** How many pieces a sleeve has, which move with the arm in it. */
export const SLEEVE = 2

// ---- What his helpers wear ----

const INKY = '#3d3b39'
/** Wool that shows up on a white background and on a dark one. */
const TRIM = '#b9c4be'
/** The look his helpers go by, set for each frame, and nothing for their everyday hats. */
let theme: Look | undefined
/** Each in the helper's own color, but for the trimmings. */
const HATS = {
  bowler: [[-2, 4, 4, 2], [-4, 2, 8, 2]],
  cap: [[-3, 4, 6, 1], [-4, 3, 8, 3], [-7, 1.5, 3, 1.5]],
  topper: [[-3, 6, 6, 6], [-3, 2.5, 6, 1, TRIM], [-5, 1.5, 10, 1.5]],
  bobble: [[-1, 6, 2, 2, TRIM], [-3, 4, 6, 1], [-4, 3, 8, 2], [-4.5, 1.5, 9, 1.5, TRIM]],
  party: [[-0.5, 7, 1, 1, TRIM], [-1, 6, 2, 2], [-2, 4, 4, 2], [-2, 3.5, 4, 0.5, PAPER], [-3, 2, 6, 2], [-3, 1, 6, 0.5, PAPER]],
  crown: [[-4, 4.5, 2, 2.5], [-1, 4.5, 2, 2.5], [2, 4.5, 2, 2.5], [-4, 2, 8, 2], [-0.5, 1.5, 1, 1, PAPER]],
  mortar: [[-3, 2, 6, 2], [-5, 3.5, 10, 1.5], [4, 2, 0.5, 2, GOLD], [3.5, 0.5, 1.5, 1, GOLD]],
  propeller: [[-3.5, 5.5, 7, 0.5, INKY], [-0.5, 5, 1, 1.5, INKY], [-3, 4, 6, 1], [-4, 3, 8, 3], [-1, 4, 2, 4, TRIM]],
  cowboy: [[-3, 5, 2.5, 1.5], [0.5, 5, 2.5, 1.5], [-3, 4, 6, 2.5], [-3, 2, 6, 0.5, INKY], [-6, 1.5, 12, 1.5]],
  cat: [[-5, 3, 1, 1], [-5, 2, 3, 2], [4, 3, 1, 1], [2, 2, 3, 2]],
  duck: [[-0.5, 6, 3, 2.5], [2.5, 5.2, 1.5, 0.8, '#ee8a3c'], [1, 5.4, 0.5, 0.5, INKY], [-3, 3.5, 5, 3], [-4, 4.2, 1.5, 1.5]],
  sprout: [[-0.25, 3, 0.5, 3, GREEN], [-3, 5, 2.5, 1.5], [0.5, 4.5, 2.5, 1.5]],
  bow: [[-3.5, 3.5, 3, 3], [0.5, 3.5, 3, 3], [-0.75, 2.8, 1.5, 1.6, TRIM]],
  flower: [[1, 4.5, 1.5, 4.5], [-0.5, 3, 4.5, 1.5], [1, 3, 1.5, 1.5, PAPER], [-2, 1, 1.5, 1, GREEN]],
  phones: [[-5, 1, 10, 1], [-6.5, 0.5, 1.5, 4], [5, 0.5, 1.5, 4]],
  chef: [[-3, 6, 3, 2.5, TRIM], [0, 6, 3, 2.5, TRIM], [-3.5, 4.5, 7, 2, TRIM], [-3, 2.5, 6, 2.5]],
  santa: [[-4, 3.5, 8, 2], [-5, 5, 6, 1.5], [-5.5, 4, 1.5, 2], [-6.5, 2, 2, 2, SNOW], [-5, 1.5, 10, 1.5, SNOW]],
  antlers: [[-4.5, 5.5, 1, 2, '#a8713f'], [-2.5, 5.5, 1, 2, '#a8713f'], [-4.5, 3.5, 3, 1, '#a8713f'], [-3.5, 2.5, 1, 2.5, '#a8713f'], [3.5, 5.5, 1, 2, '#a8713f'], [1.5, 5.5, 1, 2, '#a8713f'], [1.5, 3.5, 3, 1, '#a8713f'], [2.5, 2.5, 1, 2.5, '#a8713f'], [-6, 0.5, 12, 1]],
  snowman: [[-1.5, 6.5, 3, 1.5], [-2.5, 5, 5, 0.5], [-1.5, 4.5, 3, 2, SNOW], [-0.5, 4, 0.5, 0.5, INKY], [0.5, 4, 0.5, 0.5, INKY], [-2.5, 2.5, 5, 2.5, SNOW]],
  tree: [[-0.5, 7, 1, 1, GOLD], [-1, 6, 2, 1.5, GREEN], [-2, 4.5, 4, 1.5, GREEN], [-3, 3, 6, 1.5, GREEN], [-4, 1.5, 8, 1.5, GREEN], [0.5, 4, 1, 1], [-2, 2.5, 1, 1], [2, 1.5, 1, 1]],
  turban: [[-3, 4.5, 6, 1.5], [-5, 3.5, 10, 1.5], [-6, 1.5, 12, 1.5], [-5, 2, 10, 0.5, GOLD]],
  conical: [[-0.5, 5, 1, 1, '#d8b878'], [-2, 4, 4, 1, '#ead2a0'], [-4, 3, 8, 1, '#d8b878'], [-6, 2, 12, 1, '#ead2a0'], [-7, 1, 14, 1]],
  mandarin: [[-0.5, 5.5, 1, 1.5, RED], [-3, 4, 6, 1.5, '#5a5661'], [-4.5, 3, 9, 1.5, '#5a5661'], [-5, 1.5, 10, 1.5]],
  lion: [[-5, 5, 2, 2, GOLD], [3, 5, 2, 2, GOLD], [-5, 3.5, 10, 2], [-6, 1.5, 12, 1.5, SNOW], [-3, 3, 1.5, 1, PAPER], [1.5, 3, 1.5, 1, PAPER]],
  songkok: [[-4, 4, 8, 0.5, '#6b6674'], [-4.5, 3.5, 9, 3.5, '#514d58'], [-4.5, 1, 9, 1]],
  carp: [[-4, 4.5, 6, 3.5], [-5, 3.5, 1, 1.5], [2, 5, 2, 1.5], [2, 2.5, 2, 1.5], [-3.5, 3.5, 0.7, 0.7, INKY], [-1.5, 3.5, 2, 0.5, PAPER]],
  bunny: [[-4, 7, 2, 7, TRIM], [-3.5, 6, 1, 5], [2, 7, 2, 7, TRIM], [2.5, 6, 1, 5]],
  heart: [[-3, 6, 2.5, 2], [0.5, 6, 2.5, 2], [-3, 5, 6, 1.5], [-2, 3.5, 4, 1], [-1, 2.5, 2, 1], [-0.25, 1.5, 0.5, 1.5, INKY]],
  lily: [[1, 4.5, 1.5, 4.5, SNOW], [-0.5, 3, 4.5, 1.5, SNOW], [1, 3, 1.5, 1.5, GOLD], [-2, 1, 1.5, 1]],
  pi: [[-3.5, 6, 7, 1.5], [-2.5, 4.5, 1.5, 4], [1, 4.5, 1.5, 3.5], [2, 1.5, 1.5, 1]],
  helmet: [[-1, 4.5, 2, 3, PAPER], [-4, 3.5, 8, 2.5], [-5.5, 1, 11, 1]],
  lotus: [[-1, 4.5, 2, 4.5], [-3, 3.5, 1.5, 3], [1.5, 3.5, 1.5, 3], [-2, 2, 4, 2, '#f3b6cd'], [-4, 0.5, 8, 0.5, GREEN]],
  band: [[-6, 0, 12, 1], [-7, 0.5, 1.5, 2.5]],
  flag: [[0, 7, 0.5, 7, INKY], [0.5, 7, 5, 3.5], [2, 6, 2, 1.5, PAPER]],
  moon: [[-2, 6, 4, 0.5, GOLD], [-3, 5.5, 6, 3.5, GOLD], [-2, 2, 4, 0.5, GOLD], [-1.5, 4.5, 1, 1, '#d99a2b'], [0.5, 3.5, 1, 1, '#d99a2b'], [-4, 1, 8, 1]],
  tricorn: [[-3.5, 4.5, 7, 2, INKY], [-6, 3, 12, 1.5, INKY], [-5, 1.5, 10, 1.5], [-1, 4, 2, 1.5, PAPER]],
  flame: [[-0.5, 6, 1, 1.5, GOLD], [-1, 5, 2, 2, '#ee8a3c'], [-3, 3, 6, 1.5], [-2, 1.5, 4, 1.5]],
  witch: [[1, 6.5, 2, 1], [-0.5, 5.5, 3, 1], [-2, 4.5, 4, 1.5], [-3, 3, 6, 1.5], [-3, 2, 6, 0.7, INKY], [-6, 1.3, 12, 1.3]],
  pumpkin: [[-0.5, 6, 1, 1.5, GREEN], [-3.5, 4.5, 7, 4.5, '#ee8a3c'], [-4.5, 3.5, 9, 2.5, '#ee8a3c'], [-2, 3.5, 1, 1, INKY], [1, 3.5, 1, 1, INKY], [-2, 1.7, 4, 0.7, INKY]],
  /** One digit of the year each, once there are four of them, and a party hat until then. */
  digit: [],
} as const satisfies Record<string, readonly Piece[]>
type MiniHat = keyof typeof HATS
/** Without a look there are seven, in turn. */
const FIRST = ['bowler', 'cap', 'topper', 'bobble', 'party', 'crown', 'mortar'] as const
const EVERYDAY: readonly MiniHat[] = [...FIRST, 'propeller', 'cowboy', 'cat', 'duck', 'sprout', 'bow', 'flower', 'phones', 'chef']
/** How far the tallest of them stands above a head. */
export const TALLEST = 7
const COLORS = [own.GOLD, own.GREEN, own.BLUE, own.RED, '#ee8fb4', own.MINT, '#a89af0', own.PALE] as const

/** A helper's own color, which its hat and its bar share. */
export const hatOf = (id: number): string => pick(COLORS, id)
/** Its hat, on a head whose top is at `top` around `middle`. `place` is where it stands, out of `crew`. */
export const hat = (id: number, middle: number, top: number, place = 0, crew = 0): void => {
  const list = theme?.minis ?? FIRST
  const kind = list[(id + 1 + (theme?.salt ?? 0)) % list.length] ?? 'cap'
  const color = hatOf(id)
  if (kind === 'digit' && crew >= 4 && Math.round(place) < 4) {
    lay(middle - 3, top - 1, 6, 1, color)
    // The nearest to him has the last digit.
    return digit(near(middle - 1.5), near(top - 6.5), Number(String(theme?.year)[3 - Math.round(place)]), color)
  }
  const pieces: readonly Piece[] = HATS[kind === 'digit' ? 'party' : kind]
  pieces.forEach(([dx, up, w, h, own]) => lay(middle + dx, top - up, w, h, own ?? color))
}

/** What some have on their eyes. Every other one or so can see well enough without. */
type Specs = { frame: string; glass?: string; only?: 'left' | 'right' }
const PLAIN: readonly (Specs | undefined)[] = [{ frame: INKY }, undefined, { frame: RED }, undefined, { frame: INKY }, { frame: GOLD }, undefined]
const FANCY: readonly (Specs | undefined)[] = [...PLAIN, { frame: GOLD, only: 'right' }, undefined, { frame: PAPER, glass: '#63b7d8' }, { frame: '#c25f8b', glass: '#f3b6cd' }, undefined, { frame: INKY, glass: '#7f958b' }]
const specsOf = (id: number): Specs | undefined => (theme === undefined ? PLAIN[id % PLAIN.length] : FANCY[(id * 5 + theme.salt) % FANCY.length])
/** Its glasses, if it has any, around eyes at `left` and `right`. They go under the eyes. */
export const glasses = (id: number, left: number, right: number, top: number): void => {
  const specs = specsOf(id)
  if (specs === undefined) return
  const { frame, glass = PAPER, only } = specs
  if (only === undefined) lay(left + 2, top + 2, right - left - 3, 0.5, frame)
  // A monocle has a chain instead.
  else lay(right + 2, top + 5, 0.5, 2, frame)
  ;(only === undefined ? [left, right] : [right]).forEach(x => {
    lay(x - 1.5, top + 0.5, 4, 4.5, frame)
    lay(x - 1, top + 1, 3, 3.5, glass)
  })
}

/** What some of them nibble on once their work has gone on for a while, with the hand they don't type with. */
const NIBBLES: readonly [readonly Piece[], ...(readonly Piece[])[]] = [
  // An ice cream, a lolly, a bubble tea, a skewer, a slice of melon and a doughnut, from the middle of a hand up.
  [[-0.5, 1.5, 1, 2, '#d8b878'], [-1.5, 3, 3, 1.5, '#ee8fb4'], [-1, 4, 2, 1, PAPER]],
  [[-0.25, 1.5, 0.5, 2.5, PAPER], [-1.5, 4, 3, 2.5, RED], [-0.5, 3.3, 1, 1, PAPER]],
  [[0.5, 4.5, 0.5, 1.5, '#ee8fb4'], [-1.5, 3, 3, 3, '#d8b08c'], [-1.5, 1, 3, 1, INKY]],
  [[-0.25, 4.5, 0.5, 5, '#ead2a0'], [-1, 4, 2, 1, '#74492a'], [-1, 2.7, 2, 1, '#a8713f'], [-1, 1.4, 2, 1, '#74492a']],
  [[-2, 3, 4, 2, RED], [-2, 1, 4, 0.7, GREEN], [-1, 2.5, 0.5, 0.5, INKY], [0.7, 2, 0.5, 0.5, INKY]],
  [[-1.5, 3.5, 3, 3, '#ee8fb4'], [-0.5, 2.5, 1, 1, '#74492a']],
]
/** How long its work has to go on first, how long from one bite to the next, and how long each takes, in tenths of a second. */
const HUNGRY = 100
const BITES = [46, 12] as const
export const nibble = (id: number, age: number, top: number): void => {
  if (theme === undefined || (id * 3 + theme.salt) % 5 > 2) return
  const since = age - HUNGRY - (id % 4) * 20
  if (since < 0) return
  const p = since % BITES[0]
  const from = BITES[0] - BITES[1]
  const up = ease(p, from, from + 4) - ease(p, from + 8, from + 12)
  // It comes up from behind the message box.
  const x = 2 + 4 * up
  const y = top + 8 - 2 * up + 12 * (1 - ease(since, 0, 6))
  pick(NIBBLES, id + theme.salt).forEach(([dx, high, w, h, color]) => lay(x + dx, y - high, w, h, color ?? RED))
  lay(x - 1, y - 0.5, 2, 2, HAND)
}
