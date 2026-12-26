import { art } from './art'
import { ease, hand, HAND, paint, put } from './pixels'
import type { Snack } from './wardrobe'

/**
 * What he keeps going with when the work goes on and on. At two of the computers he has a hand free, and holds something in
 * it. At the others he needs both, so he chews gum.
 */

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
export const chew = (x: number, y: number, t: number, by: number): void => {
  const p = t % 90
  if (by < 1 || p < 12) return
  const [middle, mouth] = [x + 13, y + 10]
  if (p < POPS) {
    const size = Math.round((1 + 6 * ease(p, 14, POPS - 4)) * 2) / 2
    put(middle - size / 2, mouth - size / 2, size, size, GUM)
    if (size > 4) put(middle - size / 2 + 1, mouth - size / 2 + 1, 1, 1, '#f4f1eb')
  } else if (p < POPS + 5) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a = 0, b = 0]) => put(middle + a * (p - POPS + 3), mouth + b * (p - POPS + 2) * 0.7, 1, 1, GUM))
}
