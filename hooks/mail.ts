import { CLAY, ease, edge, GRAY, hand, HAND, HEIGHT, HELPER_WIDTH, INK, LEFT, LINE, paint, PALE, PAPER, put, r, times, within } from './pixels'
import { glasses, hat } from './wardrobe'
import type { Look } from './pixels'

/**
 * Messages. To an agent of his own: a paper plane that lands on its laptop, or a call on both their screens. Between this
 * conversation and another session: the other Clawd comes up on his screen, and a letter goes through the glass, which
 * stretches like jelly, or he walks up and reaches out for it. When each is played, and what puts it away, is in `post.ts`.
 * All times are in tenths of a second.
 */

const isIn = (t: number, from: number, to: number): boolean => t >= from && t < to
const mix = (from: number, to: number, p: number): number => from + (to - from) * p
const during = (t: number, from: number, to: number, soft: number): number => ease(t, from, from + soft) - ease(t, to - soft, to)
/** Two small nods from `from`. */
const isNodding = (t: number, from: number): boolean => isIn(t, from, from + 1.3) || isIn(t, from + 2.6, from + 3.9)

/** What is on a screen behind the glass, whoever it is. */
const WALL = '#33443c'
/** On the move, things stop halfway between two of his pixels as well. */
const half = (n: number): number => Math.round(n * 2) / 2
type Inks = Readonly<Record<string, string>>
/** A small picture in whole pixels, a row at a time. */
const picture = (x: number, y: number, rows: readonly string[], inks: Inks): void =>
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/([^.])\1*/g)) put(half(x) + run.index, half(y) + j, run[0].length, 1, inks[run[1] ?? ''] ?? INK)
  })

// ---- A paper plane ----

const LEVEL = ['........##', '.....####.', '..#######.', '########..', '..lllllll.', '.....llll.', '........ll'] as const
const CLIMB = ['##........', '.####.....', '.l######..', '..l#######', '..ll####..', '..llll....', '...ll.....', '...ll.....', '....l.....'] as const
const DIVE = ['....#.....', '...##.....', '...##.....', '..####....', '..####ll..', '..##llllll', '.###llll..', '.####.....', '##........'] as const
const plane = (x: number, y: number, rows: readonly string[]): void => {
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/[^.]+/g)) edge(half(x) + run.index, half(y) + j, run[0].length, 1)
  })
  picture(x, y, rows, { '#': PAPER, l: LINE })
}
/**
 * One in the air: whom it is for, how long since he took it out, how long it flies, and where he let go of it. `isDiving`
 * is for an agent that isn't up: it goes down behind the message box. `fallen` is how far it has dropped there if it was
 * cut short, from 0 to 1.
 */
export type Plane = { to: number; t: number; flies: number; from: readonly [number, number]; isDiving: boolean; fallen?: number; place?: number }
/** It comes up beside him and draws back a little, and then it goes. */
const LETS_GO = 4
/** A moment longer for each helper it passes over. */
export const fliesFor = (place: number): number => 7.5 + place * 1.2
export const landsAt = ({ flies }: Plane): number => LETS_GO + flies
/** When it has become a page. */
export const opensAt = (one: Plane): number => landsAt(one) + (one.isDiving ? 2 : 1.5)
/** Where his left stub is at each computer, for it to be let go from. */
const STUBS = [[8, 35], [2, 28], [8, 32], [6, 36], [3, 28]] as const
export const thrownFrom = (computer: number, isRight: boolean): readonly [number, number] => {
  const [x, y] = STUBS[computer] ?? STUBS[0]

  return [x + (isRight ? 8 : 0) - 9, y - 5]
}
/** Draws one, on its way to a helper that stands at `place`. */
export const flying = (one: Plane, place: number, room: number): void => {
  const { t, from, isDiving, fallen = 0 } = one
  const his = room * HELPER_WIDTH + LEFT
  const start = [his + from[0], from[1]] as const
  const its = (room - 1 - place) * HELPER_WIDTH
  const end = isDiving ? ([its + 12, 50] as const) : ([its + 19, 25] as const)
  const down = HEIGHT * fallen ** 2
  if (t < LETS_GO) return plane(start[0] + ease(t, 2.6, 3.4), mix(HEIGHT, start[1], ease(t, 0, 2.6)) + down, LEVEL)
  if (t >= landsAt(one)) return isDiving ? undefined : plane(end[0], end[1] + down, LEVEL)
  const far = start[0] - end[0]
  const bend = Math.min(far / 2, 26)
  // Down steeply where nobody is yet, so it doesn't brush the one before.
  const drop = isDiving ? 24 : bend
  const spot = (p: number): readonly [number, number] => {
    const gone = p * far
    const lift = 15 * ease(gone, 0, bend) * ease(far - gone, 0, drop)

    return [start[0] - gone + (1 - ease(p, 0, 0.1)), start[1] + (end[1] - start[1]) * (far > 60 ? ease(gone, far - drop, far) : p) - lift]
  }
  const s = (t - LETS_GO) / one.flies
  const [x, y] = spot(s)
  const slope = (spot(Math.min(1, s + 0.06))[1] - y) / (0.06 * far)
  plane(x, Math.max(0.5, y) + down, fallen > 0 || slope > 0.7 ? DIVE : slope < -0.7 ? CLIMB : LEVEL)
}

// ---- What a helper does with it ----

/** A helper with a message: a page it holds, his face on its laptop, or only a nod, and how far it is with that. */
export type Reading = { how: 'page' | 'face' | 'nod'; age: number; t: number }
/** How long each takes. Its own work waits until then. */
export const READS = { page: 13, face: 14, nod: 6 } as const
/** The moment that says it all, for when nothing may move. */
export const READING_STILL = 5
const PUTS_AWAY = 9.5
export const isHolding = ({ how, t }: Reading): boolean => how === 'page' && isIn(t, 0, 12)
/** Where it looks, up at a plane that comes in and down at its page, and whether it nods. */
export const attends = ({ how, t }: Reading): { ey: number; isNodding: boolean } => ({
  ey: how !== 'page' ? 0 : t < 1 ? -1 : isIn(t, 2, 7) ? 1 : 0,
  isNodding: how === 'page' ? isIn(t, 7, 8.2) || isIn(t, 9.4, 10.6) : isNodding(t, how === 'face' ? 6 : 1),
})
/** How high its hand is then: up to its page, and down again with it. */
export const holdsAt = ({ t }: Reading): number => 41 - 3 * ease(t, 0, 1) * (1 - ease(t, PUTS_AWAY, 12))
/** The plane opens out into a page, which goes down behind its laptop once it is read. Drawn from the helper's own left edge. */
export const heldPage = ({ t }: Reading): void => {
  const open = ease(t, 0, 2)
  const high = Math.round(4 + 7 * open)
  const x = half(19 - 5 * open)
  const y = half(27 + 2 * open + 18 * ease(t, PUTS_AWAY, 12))
  edge(x, y, 10, high)
  put(x, y, 10, high, PAPER)
  if (open > 0.6) times(3, i => put(x + 2, y + 2 + i * 2.5, i === 2 ? 4 : 6, 1, LINE))
}
/** His face on its little screen, 14 by 11, which slides over its work and off again. */
export const hisFace = (x: number, y: number, { t }: Reading): void => {
  const top = y + Math.round(11 * ease(t, 12, READS.face))
  within(x, top, x + 14, y + Math.round(11 * ease(t, 0, 1.5)), () => {
    r(x, y, 14, 11, WALL)
    // He comes in from his own side.
    const slide = Math.round(12 * (1 - ease(t, 0.5, 2.5)))
    r(x + 2 + slide, y + 4, 10, 7, CLAY)
    r(x + 4 + slide, y + 6, 1, 2, INK)
    r(x + 9 + slide, y + 6, 1, 2, INK)
  })
}

// ---- Him, while it plays ----

/** A paper plane, a call on their screens, a letter through glass like jelly, and one that is handed over. */
export type Way = 'plane' | 'call' | 'jelly' | 'walk'
/**
 * What he is at. `age` is how long it has been, and `t` the moment to draw. `over` is how far it has come down over his
 * screen, or, with `isOver`, how much of it his work has still to slide back over. `away` is how far it has been put
 * away if it was cut short. All three go from 0 to 1. In a call `to` is who is on, `was` who was before, and `keys` how
 * far along his hands are while he types.
 */
export type Show = {
  way: Way
  isGetting: boolean
  age: number
  t: number
  over: number
  isOver?: boolean
  away?: number
  to?: number
  was?: number
  isSeen?: boolean
  isSent?: boolean
  keys?: number
}
/** When he may take out the next plane, and when a call has got there, so that he can make the next. */
export const NEXT = { plane: 7, call: 12.5 } as const
export const ARRIVES = 11.5
const TYPED = 9
/** The beats of a letter: it goes in, or comes out, both nod, and the other one leaves. */
const PUSHED = 10.5
const POPS = 17
const NODS = 22
const GOES = 26
const GONE = 28.7
const TUCKS = 26
const DONE = 29.5
/** When someone who gets one has only just sat down, and when the other one begins to arrive. */
export const COMES = 4.2
export const lastsFor = ({ way, isGetting }: Show): number => (way === 'plane' ? 9 : way === 'call' ? 15 : isGetting ? DONE : GONE)
/** The moment to stop at if nothing may move: the letter in his hands, or someone on his screen. */
export const stillAt = ({ way, isGetting }: Show): number => (way === 'plane' ? 0 : way === 'call' ? 8 : isGetting ? 21.8 : way === 'jelly' ? 5.6 : 5.4)
/** How much his own work is put down for it, from 0 to 1. */
export const holdsWork = ({ way, t, isOver, over }: Show): number => (way === 'plane' ? 1 - ease(t, 7, 9) : isOver === true ? over : 1)

type Spot = readonly [number, number]
/** What a hand of his is doing: how far below the keys it has gone, or where it is with a letter. */
type Hand = number | Spot
type Place = {
  /** The glass: left, top, width and height. */
  glass: readonly [number, number, number, number]
  /** His middle, and the top of his eyes. */
  middle: number
  eyes: number
  /** Where a letter waits at his side, and where one changes hands in front of the screen. */
  side: Spot
  pass: Spot
  /** Where his hands rest on the keys, the left one first, if they show. */
  hands: readonly [Spot | undefined, Spot | undefined]
}
export const PLACES: readonly [Place, ...Place[]] = [
  { glass: [48, 14, 32, 25], middle: 24, eyes: 31, side: [37, 25], pass: [31, 35], hands: [undefined, [39, 35]] },
  { glass: [46, 8, 34, 28], middle: 18, eyes: 24, side: [33, 21], pass: [29, 29], hands: [undefined, undefined] },
  { glass: [48, 6, 32, 26], middle: 24, eyes: 27, side: [37, 20], pass: [35, 22], hands: [[8, 36], [36, 36]] },
  { glass: [48, 6, 32, 26], middle: 22, eyes: 32, side: [36, 21], pass: [34, 22], hands: [undefined, [36, 37]] },
  { glass: [44, 6, 36, 24], middle: 22, eyes: 24, side: [35, 18], pass: [31, 20], hands: [[2, 41], [38, 41]] },
]
/** On the big keyboard he may be standing on the right-hand key, nearer to the glass. */
const placeAt = (computer: number, isRight: boolean): Place => {
  const place = PLACES[computer] ?? PLACES[0]

  return isRight ? { ...place, middle: place.middle + 8, side: [37, place.side[1]] } : place
}

/** How he sits while it plays, what is on the glass, and what is in front of it all. */
export type Staged = { ex: number; ey: number; isAside: boolean; look?: Look | undefined; lift: number; low: readonly [number, number]; screen?: () => void; front?: () => void }
const OUT_OF_SIGHT = HEIGHT

// ---- A letter ----

const REAL: Inks = { '#': PAPER, '-': LINE, l: CLAY }
/** The same, as a picture behind the glass. */
const SEEN: Inks = { '#': '#a3b8ad', '-': '#5d766a', l: HAND }
/** Nearer and nearer: the first are only ever behind the glass, and the last is as big as his own. */
const LETTERS = [
  ['#########', '#-#####-#', '##-lll-##', '###lll###', '#########', '---------'],
  ['###########', '#-#######-#', '##-#####-##', '###-lll-###', '####lll####', '###########', '-----------'],
  ['#############', '#-#########-#', '##-#######-##', '###-#####-###', '####-lll-####', '#####lll#####', '#############', '-------------'],
  ['###############', '#-###########-#', '##-#########-##', '###--#####--###', '#####-lll-#####', '######lll######', '######lll######', '###############', '---------------'],
] as const
const NOTE = ['##########', '#------###', '##########', '#----##ll#', '#######ll#', '----------'] as const
const letter = (x: number, y: number): void => {
  edge(half(x), half(y), 15, 9)
  picture(x, y, LETTERS[3], REAL)
}
type Glass = Place['glass']
const behind = ([x, y, w, h]: Glass, draw: () => void): void => within(x, y, x + w, y + h, draw)
/** A letter by its middle, from far off (0) to near by (1). What is behind the glass is a picture, and what is this side of it is real. */
const letterAt = (cx: number, cy: number, near: number, [x, y, w, h]: Glass): void => {
  const rows = LETTERS[near < 0.2 ? 0 : near < 0.5 ? 1 : near < 0.8 ? 2 : 3] ?? LETTERS[3]
  const [wide, high] = [rows[0]?.length ?? 0, rows.length]
  const [left, top] = [half(cx - wide / 2), half(cy - high / 2)]
  if (near >= 0.8) return letter(left, top)
  within(-LEFT, 0, x - 2, HEIGHT, () => {
    edge(left, top, wide, high)
    picture(left, top, rows, REAL)
  })
  within(x - 2, 0, x + w, y + h, () => picture(left, top, rows, SEEN))
}
/** Opened out, `wide` by `high`, with its seal at the bottom. */
const page = (x: number, y: number, wide: number, high: number): void => {
  const [left, top, across, tall] = [half(x), half(y), Math.round(wide), Math.round(high)]
  edge(left, top, across, tall)
  put(left, top, across, tall, PAPER)
  put(left, top + tall - 1, across, 1, LINE)
  times(Math.floor((tall - 4) / 3), i => put(left + 2, top + 2 + i * 3, across - (i % 2 === 0 ? 6 : 8), 1, LINE))
  if (tall > 9) put(left + across - 6, top + tall - 5, 3, 3, CLAY)
}

// ---- The other Clawd, on the screen ----

/** Two thirds of him, and he stays that small: how wide and high his body is, and how high with his legs. */
const SMALL = { wide: 16, body: 11, high: 14 } as const
type Other = { x: number; down?: number; ex?: number; ey?: number; look?: Look; step?: number; wave?: number; busy?: number }
/**
 * A little way off, and standing on the bottom of the screen: `x` from its left, `down` still below its edge, `step`
 * which feet are up, `wave` how high his right stub is, and `busy` how many stubs are holding something.
 */
const other = ([gx, gy, , gh]: Glass, { x, down = 0, ex = 0, ey = 0, look = 'open', step = -1, wave = 0, busy = 0 }: Other): void => {
  const left = Math.round(gx + x)
  const give = look === 'shut' ? 1 : 0
  const top = Math.round(gy + gh - SMALL.high + down) + give
  ;[1, 4, 10, 13].forEach((q, i) => r(left + q, top + SMALL.body - give, 2, 3 - (step === i % 2 ? 1 : 0), CLAY))
  if (busy < 1) r(left - 3, top + 5, 3, 3, CLAY)
  if (busy < 2) r(left + SMALL.wide, top + 5 - wave, 3, 3, CLAY)
  r(left, top, SMALL.wide, SMALL.body - give, CLAY)
  ;[3, 12].forEach(q => {
    const at = left + q + ex
    if (look === 'open') return r(at, top + 3 + ey, 1, 3, INK)
    if (look === 'shut') return r(at - 1, top + 4, 3, 1, INK)
    r(at - 1, top + 4, 1, 1, INK)
    r(at, top + 3, 1, 1, INK)
    r(at + 1, top + 4, 1, 1, INK)
  })
}
const stepping = (u: number, ...walks: Spot[]): number => (walks.some(([from, to]) => isIn(u, from, to)) ? Math.floor(u / 1.2) % 2 : -1)
/** What he reads, small, under his eyes and between his stubs. */
const reads = ([gx, gy, , gh]: Glass, x: number, down: number): void => {
  const top = gy + gh - 7 + down
  picture(Math.round(gx + x) + 3, top, NOTE, SEEN)
  ;[1, 13].forEach(q => r(gx + x + q, top + 1, 2, 2, HAND))
}
/** Where he stands: back in the middle, or over to the right, out of the way. */
const middleOf = ([, , w]: Glass): number => Math.round((w - SMALL.wide) / 2) + 1
const asideOf = ([, , w]: Glass): number => w - SMALL.wide - 5
/** Where the middle of a letter is that he holds at his left stub. */
const heldBy = ([gx, gy, , gh]: Glass, x: number, down: number): Spot => [gx + x - 4, gy + gh - 7 + down]

/** Where one of his hands is, on its way from the keys to `to` or back. One that doesn't show there comes up from below. */
const towards = (rest: Spot | undefined, [x, y]: Spot, p: number): Hand => {
  const from = rest ?? [x, OUT_OF_SIGHT]

  return p <= 0 ? (rest === undefined ? OUT_OF_SIGHT : 0) : [mix(from[0], x, p), mix(from[1], y, p)]
}
const lowOf = (one: Hand): number => (typeof one === 'number' ? one : OUT_OF_SIGHT)

/** The state of a show partway through being put away: whatever is in front drops, and the other one is off. */
const goesAway = (away: number): { drops: number; leaves: number; slackens: number; returns: number } => ({
  drops: OUT_OF_SIGHT * Math.min(1, away / 0.55) ** 2,
  leaves: ease(away, 0, 0.6),
  slackens: 1 - ease(away, 0, 0.45),
  returns: ease(away, 0.5, 1),
})
/** A hand that lets go: down with what it held, and back up onto the keys. */
const letsGo = (one: Hand, away: number): Hand => {
  const { drops, returns } = goesAway(away)
  if (away === 0) return one
  if (typeof one === 'number') return one * (1 - returns)

  return drops < OUT_OF_SIGHT ? [one[0], one[1] + drops] : OUT_OF_SIGHT * (1 - returns)
}

// ---- Through glass like jelly ----

/** How far along a curve each row of something round is, `tall` rows high. */
const rounded = (i: number, tall: number): number => Math.sqrt(Math.max(0, 1 - ((i + 0.5) / (tall / 2) - 1) ** 2))
const TALL = 17
/** The frame's side gives way outward around `y`, by `far`. */
const bulge = ([x]: Glass, y: number, far: number): void =>
  times(TALL, i => {
    const e = Math.round(far * rounded(i, TALL))
    if (e < 1) return
    r(x - 2 - e, y - TALL / 2 + i, 2, 1, GRAY)
    r(x - e, y - TALL / 2 + i, e, 1, WALL)
  })
/** Or inward, around whatever is being pushed in. The dent is as light as glass that stretches, not a hole. */
const GIVES = '#50685c'
const SHINES = '#a9beb3'
const pocket = ([x]: Glass, y: number, far: number): void =>
  times(TALL, i => {
    const e = Math.round(far * rounded(i, TALL))
    if (e < 1) return
    const top = y - TALL / 2 + i
    r(x - 2, top, e + 1, 1, GIVES)
    r(x - 1 + e, top, 2, 1, GRAY)
    // The light catches its upper edge.
    if (i < TALL / 2 && e > 2) r(x - 2 + e, top, 1, 1, SHINES)
  })
/** A little wobble once something is through. */
const wobble = (since: number): number => (since < 0 || since > 5 ? 0 : 4 * Math.abs(Math.cos(since * 1.5)) * (1 - since / 5))
/** How far down the other one is, who pops up at `from` with a small bounce, and ducks when it is over. */
const popping = (u: number, from: number): number => {
  const p = Math.max(0, Math.min(1, (u - from) / 3)) - 1

  return 16 * (u >= GOES ? ease(u, GOES, GONE) : -(2.4 * p ** 3 + 1.4 * p ** 2))
}

const pushesIn = (u: number, away: number, { glass, side, hands }: Place): Staged => {
  const [gx, gy, gw, gh] = glass
  const { drops, leaves, slackens } = goesAway(away)
  const nods = isNodding(u, NODS)
  const push = ease(u, 6, PUSHED)
  const down = popping(u, 0.2) + 16 * leaves
  const x = asideOf(glass)
  const cy = side[1] + 4.5
  const rises = (HEIGHT - side[1]) * (1 - ease(u, 3.2, 5.6))
  const cx = mix(side[0], gx - 6, push) + 7.5
  // His hand goes down for it. It stays by him in the end, and the letter goes the rest of the way by itself.
  const holding: Spot = [Math.min(side[0] - 1, cx - 9.5), side[1] + 3 + rises]
  const right = u < 3.2 ? OUT_OF_SIGHT * ease(u, 1.4, 3.2) : u < PUSHED - 1 ? holding : towards(hands[1], holding, 1 - ease(u, PUSHED - 1, PUSHED + 1.5))

  return {
    ex: isIn(u, 5, GOES) ? 2 : 0,
    ey: nods ? 1 : 0,
    isAside: false,
    look: nods ? 'shut' : u > NODS + 3.9 ? 'happy' : undefined,
    lift: 0,
    low: [0, lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL)
      other(glass, { x, down, ex: u < PUSHED + 3.5 ? -1 : 0, ey: isIn(u, PUSHED + 4, NODS) ? 1 : 0, look: nods || isIn(u, 17, 18.5) ? 'shut' : isIn(u, 2.6, 5.6) || u > NODS + 3.9 ? 'happy' : 'open', busy: u > PUSHED + 4 ? 2 : u > PUSHED + 2 ? 1 : 0 })
      if (u >= PUSHED + 4) reads(glass, x, down)
    },
    front: () => {
      if (isIn(u, 3.2, PUSHED)) {
        pocket(glass, cy, Math.max(0, cx + 9.5 - gx) * ease(u, 5.5, 8) * slackens)
        letterAt(cx, cy + rises + drops, 1, glass)
      } else if (u >= PUSHED) {
        // Through, it gets smaller as it goes over to him.
        bulge(glass, cy, wobble(u - PUSHED) * slackens)
        const takes = ease(u, PUSHED + 0.5, PUSHED + 3)
        const [hx, hy] = heldBy(glass, x, down)
        if (u < PUSHED + 4) behind(glass, () => letterAt(mix(gx + 5, hx, takes), mix(cy, hy, takes) + 30 * leaves, 0.75 * (1 - takes), glass))
      }
      holds(letsGo(right, away))
    },
  }
}
/** Draws a hand that is off the keys. */
const holds = (one: Hand): void => {
  if (typeof one !== 'number') hand(one[0], one[1])
}
/** His own letter out of its envelope, at his side or in his lap, and away behind the message box once it is read. */
const tucked = (u: number): number => (HEIGHT + 4) * ease(u, TUCKS, DONE)

const comesThrough = (u: number, away: number, { glass, side, hands }: Place): Staged => {
  const [gx, gy, gw, gh] = glass
  const { drops, leaves, slackens } = goesAway(away)
  const nods = isNodding(u, NODS)
  const down = popping(u, 6) + 16 * leaves
  // One small push to try it, then a real one.
  const tries = 4 * during(u, 11.6, 13, 0.7)
  const push = ease(u, 13, POPS)
  const x = mix(asideOf(glass), 11, ease(u, 10.6, 11.8)) - 5 * push + (middleOf(glass) - 4) * ease(u, POPS + 0.5, POPS + 3)
  const cy = side[1] + 4.5
  const [hx, hy] = heldBy(glass, x, down)
  // Out with a small hop, to his side, as big as his own.
  const hop = ease(u, POPS, POPS + 1.8)
  const at = mix(gx - 9, side[0], hop)
  const y = side[1] - 3 * Math.sin(hop * Math.PI) + tucked(u)
  const right = u < DONE ? towards(hands[1], [at - 2, y + 3], ease(u, POPS - 2.5, POPS)) : OUT_OF_SIGHT * (1 - ease(u, DONE, DONE + 2))

  return {
    ex: u > 8.6 && u < DONE ? 2 : 0,
    ey: nods || isIn(u, POPS + 3, TUCKS) ? 1 : 0,
    isAside: false,
    look: nods ? 'shut' : isIn(u, 9.4, 11.2) ? 'happy' : undefined,
    lift: 0,
    low: [0, lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL)
      other(glass, {
        x,
        down,
        ex: -1,
        look: isIn(u, 8.8, 10.8) || u > NODS + 1.3 ? 'happy' : isIn(u, 19.5, 21) ? 'shut' : 'open',
        step: stepping(u, [10.6, 11.8], [13.5, 16.5], [POPS + 0.5, POPS + 3]),
        wave: isIn(u, NODS + 1.3, GOES) ? 3 + Math.sin(u * 1.8) : 0,
      })
    },
    front: () => {
      if (u < POPS) {
        // It is still a picture, however far the glass has stretched, but nearer and nearer.
        const cx = hx - tries * 0.5 - 7 * push
        const mid = mix(hy, cy, ease(u, 10.8, 12))
        const near = 0.75 * push
        const from = cx - (near < 0.2 ? 4.5 : near < 0.5 ? 5.5 : 6.5)
        bulge(glass, cy, Math.max(tries * 0.7, push > 0 ? gx - from + 2 : 0) * slackens)
        within(gx - 40, gy, gx + gw, gy + gh, () => letterAt(cx + (push > 0 ? 24 * leaves : 0), mid + 24 * leaves, near, [gx - 40, gy, gw + 40, gh]))
        behind(glass, () => r(cx + 3 * near + 3, mid + 24 * leaves, 3, 2, HAND))
      } else {
        bulge(glass, cy, wobble(u - POPS) * 1.5 * slackens)
        const open = ease(u, POPS + 2, POPS + 4)
        if (open === 0) letter(at, y + drops)
        else if (u < DONE) page(at, y - 3 * open + drops, 15, 9 + 6 * open)
      }
      holds(letsGo(right, away))
    },
  }
}

// ---- Handed over ----

/** Where he holds a letter in front of himself to read it, under his eyes. */
const lapOf = ({ middle, eyes: high }: Place): Spot => [middle - 8, high + 5]
/** The other one's stub, past the frame, on the corner of what he holds. Only that comes out of the screen. */
const reach = ([gx, , gw]: Glass, x: number, at: number, y: number): void =>
  within(-LEFT, 0, gx + gw, HEIGHT, () => {
    r(at, y, Math.max(0, gx + x - at), 3, CLAY)
    r(at, y, 3, 3, HAND)
  })
/** Where he stands to reach out: right up to the frame, or as near as the letter lets him. */
const frontOf = ({ glass, pass }: Place): number => Math.max(2, pass[0] + 17 - glass[0])
const LEAVES = 25
/** In from the right, on foot, with what he holds out of sight at first as well, and out again the same way. */
const walking = (glass: Glass, u: number, from: number): number => mix(glass[2] + (u < NODS ? 10 : 4), middleOf(glass), ease(u, from, from + 3.4) - ease(u, LEAVES, GONE))

const isTaken = (u: number, away: number, place: Place): Staged => {
  const { glass, pass, hands } = place
  const [gx, gy, gw, gh] = glass
  const { drops, leaves } = goesAway(away)
  const nods = isNodding(u, NODS)
  const near = ease(u, 5.6, 8) - ease(u, PUSHED + 0.5, PUSHED + 4)
  const x = walking(glass, u, 0) + (frontOf(place) - middleOf(glass)) * near + (gw + 12) * leaves
  const isReaching = isIn(u, 7.4, PUSHED + 2.6)
  const [lx, ly] = lapOf(place)
  const offer = ease(u, 5.5, 8)
  const at = mix(lx, pass[0], offer)
  const y = mix(ly, pass[1], offer) + (HEIGHT - ly) * (1 - ease(u, 3.4, 5.4))
  const stub = Math.min(gy + gh - 6, pass[1] + 1)
  // Both hands go down for it; then one offers it, and the other is back on the keys.
  const fetches = OUT_OF_SIGHT * ease(u, 1.6, 3.4)
  const left = u < 3.4 ? fetches : towards(hands[0], [at - 2, y + 3], 1 - ease(u, PUSHED, PUSHED + 2.5))
  const right = u < 3.4 ? fetches : towards(hands[1], [Math.min(at, lx + 2) + 13, y + 3], 1 - ease(u, 6, 8.4))

  return {
    ex: isIn(u, 5.4, GOES) ? 2 : 0,
    ey: nods || isIn(u, 3.6, 5.4) ? 1 : 0,
    isAside: false,
    look: nods ? 'shut' : u > NODS + 3.9 ? 'happy' : undefined,
    lift: 0,
    low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL)
      other(glass, {
        x,
        ex: u < PUSHED + 4 && away === 0 ? -1 : 0,
        ey: isIn(u, PUSHED + 5, NODS) ? 1 : 0,
        look: nods || isIn(u, 17, 18.5) ? 'shut' : isIn(u, 3.4, 5.6) || u > NODS + 3.9 ? 'happy' : 'open',
        step: away > 0 ? Math.floor(away * 6) % 2 : stepping(u, [0, 3.2], [5.6, 8], [PUSHED + 0.5, PUSHED + 4], [LEAVES, GONE]),
        busy: u > PUSHED + 5 ? 2 : isReaching || u > PUSHED + 2 ? 1 : 0,
      })
      if (u >= PUSHED + 5) reads(glass, x, 0)
    },
    front: () => {
      if (isIn(u, 3.4, PUSHED)) letter(at, y + drops)
      if (isIn(u, 7.4, PUSHED)) reach(glass, x, mix(gx + x - 3, pass[0] + 13, ease(u, 7.4, 9) * (1 - leaves)), stub)
      if (isIn(u, PUSHED, PUSHED + 5)) {
        const back = ease(u, PUSHED, PUSHED + 4)
        const [hx, hy] = heldBy(glass, x, 0)
        const cx = mix(pass[0] + 7.5, hx, Math.max(back, leaves))
        letterAt(cx, mix(pass[1] + 4.5, hy, back), 1 - Math.max(back, leaves), glass)
        if (isReaching) reach(glass, x, Math.min(cx + mix(5.5, 2.5, back), gx + x - 3), mix(stub, gy + gh - 9, back))
      }
      holds(letsGo(left, away))
      holds(letsGo(right, away))
    },
  }
}

const leansOut = (u: number, away: number, place: Place): Staged => {
  const { glass, pass, hands } = place
  const [gx, gy, gw, gh] = glass
  const { drops, leaves } = goesAway(away)
  const nods = isNodding(u, NODS)
  const near = ease(u, 11, 13.6) - ease(u, POPS + 1.5, POPS + 4)
  const x = walking(glass, u, 5.4) + (frontOf(place) - middleOf(glass)) * near + (gw + 12) * leaves
  const out = ease(u, 12.6, 15.8)
  const isReaching = isIn(u, 12.6, POPS + 2)
  const [lx, ly] = lapOf(place)
  const open = ease(u, POPS + 2.5, POPS + 4.5)
  const at = mix(pass[0], lx, ease(u, POPS + 0.4, POPS + 2)) - open
  // Down first and then across, clear of his eyes.
  const y = mix(pass[1], ly, ease(u, POPS, POPS + 1)) + tucked(u)
  const wide = 15 + 2 * open
  const takes = ease(u, POPS - 2.5, POPS)
  const comesUp = OUT_OF_SIGHT * (1 - ease(u, DONE, DONE + 2))
  const [left, right] = u >= DONE ? [comesUp, comesUp] : [towards(hands[0], [at - 2, y + 2], takes), towards(hands[1], [at + wide - 2, y + 2], takes)]
  const stub = Math.min(gy + gh - 6, pass[1] + 1)

  return {
    ex: isIn(u, 8, POPS) ? 2 : 0,
    ey: nods || isIn(u, POPS + 1, TUCKS) ? 1 : 0,
    isAside: false,
    look: nods ? 'shut' : isIn(u, 9.4, 11.2) ? 'happy' : undefined,
    lift: 0,
    low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
    screen: () => {
      r(gx, gy, gw, gh, WALL)
      other(glass, {
        x,
        ex: away > 0 ? 0 : -1,
        look: isIn(u, 8.8, 11) || u > NODS + 1.3 ? 'happy' : isIn(u, 20, 21.5) ? 'shut' : 'open',
        step: away > 0 ? Math.floor(away * 6) % 2 : stepping(u, [5.4, 8.6], [11, 13.6], [POPS + 1.5, POPS + 4], [LEAVES, GONE]),
        wave: isIn(u, NODS + 1.3, LEAVES + 1) ? 3 + Math.sin(u * 1.8) : 0,
        busy: isReaching ? 1 : 0,
      })
    },
    front: () => {
      const [hx, hy] = heldBy(glass, x, 0)
      if (u < POPS) {
        const cx = mix(hx, pass[0] + 7.5, out * (1 - leaves))
        letterAt(cx, mix(hy, pass[1] + 4.5, out), out * (1 - leaves), glass)
        if (isReaching) reach(glass, x, Math.min(gx + x - 3, cx + mix(3.5, 5.5, out)), mix(gy + gh - 9, stub, out))
        else behind(glass, () => r(cx + 3, hy, 3, 2, HAND))
      } else {
        const back = Math.max(ease(u, POPS, POPS + 2), leaves)
        if (isReaching) reach(glass, x, mix(pass[0] + 13, gx + x - 3, back), mix(stub, gy + gh - 9, back))
        if (open === 0) letter(at, y + drops)
        else if (u < DONE) page(at, y + drops, wide, 9 + 2 * open)
      }
      holds(letsGo(left, away))
      holds(letsGo(right, away))
    },
  }
}

// ---- A call on their screens ----

/** A helper's picture on a screen, with its hat and its glasses. */
const portrait = (x: number, floor: number, id: number, isShut: boolean): void => {
  hat(id, x, floor - 8)
  r(x - 6, floor - 8, 12, 8, CLAY)
  glasses(id, x - 4, x + 3, floor - 8)
  ;[x - 4, x + 3].forEach(q => r(q, floor - (isShut ? 5 : 6), 1, isShut ? 1 : 2, INK))
}
/** The helper is on, or the one before still on its way out, and what he types to it fills a bubble that then goes off to the left. */
const calls = ({ to = 0, was, isSeen }: Show, u: number, away: number, { glass }: Place): Staged => {
  const { leaves } = goesAway(away)

  return {
    ex: 0,
    ey: 0,
    isAside: isSeen === true && u > TYPED + 1 && away === 0,
    lift: 0,
    low: [0, 0],
    screen: () => {
      const [x, y, w, h] = glass
      r(x, y, w, h, WALL)
      const comes = was === undefined ? ease(u, 0, 2) : ease(u, 1, 2.5)
      if (was !== undefined && comes === 0) portrait(x + 9, y + h - 1 + 17 * ease(u, 0, 1), was, false)
      // With no mini to be seen, it nods here.
      else portrait(x + 9, y + h - 1 + 17 * Math.max(1 - comes, leaves), to, isSeen !== true && isNodding(u, ARRIVES - 0.5))
      const go = Math.max(ease(u, TYPED, ARRIVES), leaves)
      const left = x + 13 - go * 13
      const wide = Math.round((w - 15) * (1 - go) * comes)
      if (wide < 2) return
      r(left + 1, y + 2, wide, 8, PAPER)
      r(left + 1, y + 10, 2, 2, PAPER)
      r(left + 3, y + 4, Math.min(wide - 4, u * 2), 2, CLAY)
      r(left + 3, y + 7, Math.min(wide - 7, Math.max(0, u - 5) * 2.4), 1, LINE)
    },
  }
}

/** Everything of one moment of a show at one of the computers. `isRight` is for the big keyboard, where he may be on either key. */
export const stage = (show: Show, computer: number, isRight: boolean): Staged => {
  const { way, isGetting, t, away = 0 } = show
  const place = placeAt(computer, isRight)
  if (way === 'plane') return { ex: 0, ey: 0, isAside: isIn(t, 1, 9) && away === 0, lift: 5 * during(t, 0.5, 7, 2.5) * (1 - ease(away, 0, 1)), low: [0, 0] }
  if (way === 'call') return calls(show, t, away, place)

  return (way === 'jelly' ? (isGetting ? comesThrough : pushesIn) : isGetting ? leansOut : isTaken)(t, away, place)
}
