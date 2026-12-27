import { art } from './art'
import { dressed, ease, hand, HAND, paint, pick, put, within } from './pixels'
import type { Festival } from './festivals'

/**
 * What he keeps going with when the work goes on and on. At two of the computers he has a hand free, and holds something in
 * it. At the others he needs both, so he chews gum.
 */

const FOR: { readonly [name in Festival]?: readonly Snack[] } = {
  newyear: ['donut'], kitchen: ['candy'], tet: ['candy', 'melon', 'zongzi'], cny: ['tart', 'candy'], valentine: ['donut', 'candy'], pi: ['tart'], raya: ['ketupat', 'satay', 'tart'], easter: ['cookie'], hung: ['zongzi'], reunification: ['banhmi'], haji: ['ketupat'], children: ['ice'],
  agong: ['satay'], dragonboat: ['zongzi'], sgday: ['ice', 'satay'], merdeka: ['satay', 'durian'], vnday: ['banhmi'], programmers: ['boba'], moon: ['mooncake'], malaysiaday: ['satay'], deepavali: ['candy'], halloween: ['candy'], culture: ['banhmi'], xmas: ['gingerbread', 'candy'],
}
const DAILY = ['ice', 'boba', 'donut', 'cookie', 'banhmi', 'satay', 'durian', 'melon', 'onigiri'] as const
export type Snack = 'ice' | 'boba' | 'donut' | 'cookie' | 'banhmi' | 'satay' | 'mooncake' | 'durian' | 'melon' | 'onigiri' | 'candy' | 'ketupat' | 'gingerbread' | 'zongzi' | 'tart'
export const SNACKS = {
  /** Something to eat on such a day, which is mostly what belongs to it. */
  for: (festivals: readonly Festival[], luck = Math.random): Snack => {
    const special = festivals.flatMap(name => FOR[name] ?? [])
    const list = special.length > 0 && luck() < 0.7 ? special : DAILY

    return list[Math.floor(luck() * list.length)] ?? 'ice'
  },
}

/** Each is seven wide, and stands on his hand. */
const FOOD: Readonly<Record<Snack, readonly string[]>> = {
  ice: ['..ppp..', '.ppppp.', '.wwwww.', '..nnn..', '..tnt..', '...n...'],
  boba: ['....pp.', '....p..', '.wwwww.', '.nnnnn.', '.nnnnn.', '.knknk.', '..kkk..'],
  donut: ['..ppp..', '.pwpyp.', 'pp...pp', 'pb...pp', '.ppwpp.', '..nnn..'],
  cookie: ['..nnn..', '.nnknn.', 'nnnnnkn', 'nknnnnn', '.nnnkn.', '..nnn..'],
  banhmi: ['.....tt', '...tnnn', '..glgrn', '.nwrgn.', 'nnnnn..', '.nnn...'],
  satay: ['...t...', '..nnn..', '..NnN..', '..nnn..', '..NnN..', '...t...', '...t...'],
  mooncake: ['.YyYyY.', 'YnnnnnY', 'yntntny', 'YnnnnnY', 'YYYYYYY'],
  durian: ['...n...', '.gYgYg.', 'gYyyyYg', 'YgyyygY', 'gYgYgYg', '.gYgYg.'],
  melon: ['rrrrrrr', 'rkrrrkr', '.rrkrr.', '.wwwww.', '..ggg..'],
  onigiri: ['...w...', '..www..', '.wwwww.', '.wkkkw.', 'wwkkkww', 'wwkkkww'],
  candy: ['.rrr...', 'rw.wr..', 'r...r..', 'w...w..', '....r..', '....w..', '....r..'],
  ketupat: ['...t...', '..glg..', '.glglg.', 'glglglg', '.lglgl.', '..glg..', '...t...'],
  gingerbread: ['..nnn..', '..knk..', '..nwn..', 'nnnrnnn', '..nrn..', '..n.n..', '.nn.nn.'],
  zongzi: ['...g...', '..ggG..', '..gtG..', '.ggGGG.', '.ttttt.', 'gggGGGG'],
  tart: ['.nnnnn.', 'nyyyyyn', 'nyYyYyn', 'nyyyyyn', '.nnnnn.'],
}

/** From one bite to the next, and when he takes it, in tenths of a second. */
const ROUND = 58
const BITE = [34, 40, 46, 52] as const
export const munch = {
  /** Whether he has a hand free there. */
  isAt: (computer: number): boolean => computer === 0 || computer === 3,
  draw: (computer: number, what: Snack, t: number, by: number): void => {
    const p = t % ROUND
    const up = ease(p, BITE[0], BITE[1]) - ease(p, BITE[2], BITE[3])
    const { drop } = paint
    const food = FOOD[what]
    // Up from behind the message box at first, and down there again.
    const x = Math.round((5 + 11 * up) * 2) / 2 - (computer === 3 ? 2 : 0)
    const base = Math.round((42 - 1.5 * up + 16 * (1 - ease(by, 0, 1))) * 2) / 2
    art(x, base - food.length, food)
    hand(x + 1.5, base - 1)
    // A few crumbs.
    if (up > 0.8 && by === 1) [0, 1, 2].forEach(i => put(x + 7 + i * 1.5, base - 3 + ((t * 2 + i * 3) % 7), 0.5, 0.5, i === 1 ? HAND : '#c9d6cf'))
    paint.drop = drop
  },
}

/** Gum, blown into a bubble now and then, at a mouth under eyes that start at `y` + 4. */
const POPS = 52
const GUM = '#ee8fb5'
export const chew = (t: number, by: number, computer = 0): void => {
  const p = t % 90
  if (by < 1 || p < 12 || dressed.isCovered === true) return
  const [x, y] = paint.head
  const [middle, mouth] = [x + 13, y + (dressed.mouth === undefined ? 10 : Math.min(10, dressed.mouth))]
  // Not over the lid of a laptop he sits behind.
  within(-12, -48, 84, computer === 4 ? 32 : 48, () => {
    if (p < POPS) {
      const size = Math.round((1 + 6 * ease(p, 14, POPS - 4)) * 2) / 2
      put(middle - size / 2, mouth - size / 2, size, size, GUM)
      if (size > 4) put(middle - size / 2 + 1, mouth - size / 2 + 1, 1, 1, '#f4f1eb')
    } else if (p < POPS + 5) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a = 0, b = 0]) => put(middle + a * (p - POPS + 3), mouth + b * (p - POPS + 2) * 0.5, 1, 1, GUM))
  })
}

/** From the middle of a hand, up from it, how wide and high, and its color. */
type Bit = readonly [number, number, number, number, string]
const near = (n: number): number => Math.round(n * 2) / 2
/** What some of them nibble on once their work has gone on for a while, with the hand they don't type with. */
const NIBBLES: readonly [readonly Bit[], ...(readonly Bit[])[]] = [
  // An ice cream, a lolly, a bubble tea, a skewer, a slice of melon and a doughnut, from the middle of a hand up.
  [[-0.5, 1.5, 1, 2, '#d8b878'], [-1.5, 3, 3, 1.5, '#ee8fb4'], [-1, 4, 2, 1, '#f4f1eb']],
  [[-0.25, 1.5, 0.5, 2.5, '#f4f1eb'], [-1.5, 4, 3, 2.5, '#c8323d'], [-0.5, 3.3, 1, 1, '#f4f1eb']],
  [[0.5, 4.5, 0.5, 1.5, '#ee8fb4'], [-1.5, 3, 3, 3, '#d8b08c'], [-1.5, 1, 3, 1, '#3d3b39']],
  [[-0.25, 4.5, 0.5, 5, '#ead2a0'], [-1, 4, 2, 1, '#74492a'], [-1, 2.7, 2, 1, '#a8713f'], [-1, 1.4, 2, 1, '#74492a']],
  [[-2, 3, 4, 2, '#c8323d'], [-2, 1, 4, 0.7, '#2f8561'], [-1, 2.5, 0.5, 0.5, '#3d3b39'], [0.7, 2, 0.5, 0.5, '#3d3b39']],
  [[-1.5, 3.5, 3, 3, '#ee8fb4'], [-0.5, 2.5, 1, 1, '#74492a']],
]
/** How long its work has to go on first, how long from one bite to the next, and how long each takes, in tenths of a second. */
const HUNGRY = 100
const BITES = [46, 12] as const
export const nibble = (id: number, age: number, top: number): void => {
  if ((id * 3) % 5 > 2) return
  const since = age - HUNGRY - (id % 4) * 20
  if (since < 0) return
  const p = since % BITES[0]
  const from = BITES[0] - BITES[1]
  const up = ease(p, from, from + 4) - ease(p, from + 8, from + 12)
  // It comes up from behind the message box.
  const x = 2 + 4 * up
  const y = top + 8 - 2 * up + 12 * (1 - ease(since, 0, 6))
  pick(NIBBLES, id).forEach(([dx, high, w, h, color]) => put(near(x + dx), near(y - high), near(x + dx + w) - near(x + dx), Math.max(0.5, near(y - high + h) - near(y - high)), color))
  put(near(x - 1), near(y - 0.5), 2, 2, HAND)
}
