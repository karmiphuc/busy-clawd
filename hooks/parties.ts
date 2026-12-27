import { art, digit, small } from './art'
import type { Festival } from './festivals'
import { during, him, IDLES, isIn, thing, wave } from './idles'
import type { Pastime } from './idles'
import { BAG, KOPI, PARCEL, PHONE, SCOOTERS, TRAFFIC_LIGHT } from './riders'
import { POSTS } from './signs'
import { ease, hand, paint, pick, put, times, within } from './pixels'

/**
 * More ways to pass the time: a few for any day, and those that belong to a festival. Whatever comes to see him stands to his
 * right, comes up from behind the message box and goes back down there, so nothing is ever left lying about.
 */

type Days = readonly Festival[]
const half = (n: number): number => Math.round(n * 2) / 2
/** How far something is down, `tall` high, that is up from the first moments to the last. */
const rising = (t: number, lasts: number, tall: number): number => half(48 - tall + (tall + 2) * (1 - during(t, 1, lasts - 1, 8)))
/** A little picture that comes up beside him, with something of its own to do once it is there. */
const visits = (name: string, when: Days, picture: readonly string[], more: { x?: number; lasts?: number; pose?: (t: number) => Parameters<typeof him>[0]; then?: (x: number, y: number, t: number) => void; before?: (x: number, y: number, t: number) => void } = {}): Pastime => {
  const { x = 52, lasts = 90, pose, then, before } = more

  return {
    name,
    lasts,
    when,
    draw: t => {
      him(isIn(t, 2, lasts - 2) ? { ex: isIn(t, 4, lasts - 6) ? 2 : 0, look: isIn(t, lasts * 0.45, lasts * 0.75) ? 'happy' : 'open', ...pose?.(t) } : {})
      const y = rising(t, lasts, picture.length)
      thing(() => {
        before?.(x, y, t)
        art(x, y, picture)
        then?.(x, y, t)
      }, 30)
    },
  }
}
/** Something he takes out, lifts up to his face a few times, and puts away. */
const has = (name: string, when: Days, picture: readonly string[], look: 'happy' | 'shut' = 'shut'): Pastime => ({
  name,
  lasts: 84,
  when,
  draw: t => {
    const out = during(t, 0, 82, 6)
    const up = during(t, 18, 34, 6) + during(t, 48, 64, 6)
    him({ look: up > 0.7 ? look : 'open', right: up - out, ey: isIn(t, 8, 16) ? 1 : 0, ex: isIn(t, 8, 16) ? 2 : 0 })
    thing(() => {
      const x = half(38 - up * 11)
      const taller = Math.max(0, picture.length - 5)
      const y = half(50 - out * 12 - up + taller * (1 - out))
      art(x, y - taller, picture)
      hand(x + 5, y + 1)
    })
  },
})
/** Little things that come down all around him: from the top, each at its own pace, and gone before the end. */
const falling = (t: number, lasts: number, n: number, colors: readonly [string, ...string[]], size = 1, sways = 3): void =>
  times(Math.round(n * paint.into), i => {
    const every = 26 + ((i * 7) % 11)
    const from = (i * 13) % every
    const u = t - from
    const p = (u % every) / every
    // The last ones are down before it is over.
    if (u <= 0 || from + u - (u % every) + every > lasts) return
    const y = half(p * 50 - 2)
    put(half(((i * 37) % 84) - 4 + sways * Math.sin((u + i * 5) / 6)), y, size, size, pick(colors, i))
  })
/** Three rockets, each going up and bursting. */
const fireworks = (t: number, colors: readonly [string, ...string[]]): void =>
  ([[4, 54, 13], [22, 74, 10], [38, 62, 17], [56, 50, 11], [68, 72, 15]] as const).forEach(([from, x, top], i) => {
    const u = t - from
    if (u <= 0 || u >= 24 || paint.into < 0.6) return
    if (u < 8) return void put(x, half(46 - (46 - top) * ease(u, 0, 8)), 1, 3, '#f2bd4c')
    const p = (u - 8) / 16
    const far = 9 * (1 - (1 - p) ** 2)
    const size = p > 0.65 ? 0.5 : 1
    times(10, j => {
      const a = (j / 10) * Math.PI * 2
      put(half(x + Math.cos(a) * far), half(top + Math.sin(a) * far * 0.9 + p * p * 4), size, size, pick(colors, i + (j % 2)))
      if (p > 0.15 && p < 0.8) put(half(x + Math.cos(a) * far * 0.5), half(top + Math.sin(a) * far * 0.45 + p * p * 3), 0.5, 0.5, '#f7e8b0')
    })
  })
const cheers = (t: number): Parameters<typeof him>[0] => ({ ey: isIn(t, 5, 86) ? -2 : 0, ex: isIn(t, 5, 86) ? 2 : 0, look: isIn(t, 14, 20) || isIn(t, 32, 40) || isIn(t, 50, 84) ? 'happy' : 'open', left: 6 * during(t, 50, 84, 5), right: 6 * during(t, 50, 84, 5) })
const bursts = (name: string, when: Days, colors: readonly [string, ...string[]]): Pastime => ({
  name,
  lasts: 94,
  when,
  draw: t => {
    him(cheers(t))
    fireworks(t, colors)
  },
})
const rains = (name: string, when: Days, colors: readonly [string, ...string[]], size = 1, n = 16): Pastime => ({
  name,
  lasts: 100,
  when,
  draw: t => {
    falling(t, 98, n, colors, size)
    him({ ey: isIn(t, 5, 60) ? -2 : 0, ex: isIn(t, 5, 60) ? Math.round(2 * wave(t, 30)) : 0, look: isIn(t, 62, 90) ? 'happy' : 'open', left: 2 * during(t, 62, 90), right: 2 * during(t, 62, 90) })
  },
})

// ---- Flags, seven high at half size, on a pole he waves ----

const FLAGS = {
  singapore: ['rrrrrrrrrrrrrrrrrrrr', 'rrrwwrrrrwrrrrrrrrrr', 'rrwwrrrrrrrrrrrrrrrr', 'rrwwrrrwrrrwrrrrrrrr', 'rrwwrrrrrrrrrrrrrrrr', 'rrrwwrrrwrwrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'wwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwwwww'],
  // All fourteen stripes, half a pixel each.
  malaysia: ['BBBBBBBBBBrrrrrrrrrr', 'BBBBBBBBBBwwwwwwwwww', 'BByyBBBBBBrrrrrrrrrr', 'ByyBByByBBwwwwwwwwww', 'ByyBByyyyBrrrrrrrrrr', 'ByyBByByBBwwwwwwwwww', 'BByyBBBBBBrrrrrrrrrr', 'BBBBBBBBBBwwwwwwwwww', 'rrrrrrrrrrrrrrrrrrrr', 'wwwwwwwwwwwwwwwwwwww', 'rrrrrrrrrrrrrrrrrrrr', 'wwwwwwwwwwwwwwwwwwww', 'rrrrrrrrrrrrrrrrrrrr', 'wwwwwwwwwwwwwwwwwwww'],
  vietnam: ['rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrryyrrrrrrrrr', 'rrrrrrrrryyrrrrrrrrr', 'rrrrrrrryyyyrrrrrrrr', 'rrrrryyyyyyyyyyrrrrr', 'rrrrrryyyyyyyyrrrrrr', 'rrrrrrryyyyyyrrrrrrr', 'rrrrrrryyyyyyrrrrrrr', 'rrrrrryyyrryyyrrrrrr', 'rrrrrryrrrrrryrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr'],
  china: ['rrrrrrrrrrrrrrrrrrrr', 'rrrryrrryrrrrrrrrrrr', 'rrrryrrrrryrrrrrrrrr', 'rryyyyyrrrrrrrrrrrrr', 'rrryyyrrrryrrrrrrrrr', 'rrryryrryrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr', 'rrrrrrrrrrrrrrrrrrrr'],
} as const
const waves = (name: string, when: Days, flag: keyof typeof FLAGS): Pastime => ({
  name,
  lasts: 84,
  when,
  draw: t => {
    const out = during(t, 0, 82, 8)
    const sway = isIn(t, 12, 72) ? wave(t - 12, 12) : 0
    him({ look: isIn(t, 14, 70) ? 'happy' : 'open', right: out * (3 + sway), lean: sway * 0.6 })
    thing(() => {
      const x = half(40 + sway)
      const y = half(50 - 28 * out)
      put(x, y, 1, 24, '#7f958b')
      put(x - 0.5, y - 1, 2, 1.5, '#f2bd4c')
      put(x + 0.5, y + 0.5, 11, 8, '#9aa8a1')
      small(x + 1, y + 1, FLAGS[flag])
      hand(x - 2, y + 14)
    }, 32)
  },
})

// ---- Pictures ----

const TREE = ['.......yy.......', '......yyyy......', '.......gg.......', '......gggg......', '.....gggggg.....', '....gggggggg....', '......GGGG......', '.....gggggg.....', '....gggggggg....', '...gggggggggg...', '..gggggggggggg..', '.....GGGGGG.....', '....gggggggg....', '...gggggggggg...', '..gggggggggggg..', '.gggggggggggggg.', 'gggggggggggggggg', '......nnnn......', '......nnnn......', '....rrrrrrrr....', '....rrrrrrrr....']
const BARE_TREE = TREE.map((row, j) => (j < 2 ? '................' : row))
/** Where each bauble goes, and its color. */
const BAUBLES = [[5, 16, 'r'], [11, 15, 'y'], [8, 13, 'b'], [4, 10, 'y'], [10, 9, 'r'], [7, 7, 'p'], [8, 4, 'b'], [2, 15, 'p'], [13, 16, 'b']] as const
const LION = ['..y......y..', '.yyr.rr.ryy.', '.rrrrrrrrrr.', 'rwwwrrrrwwwr', 'rwkwryyrwkwr', 'rwwwryyrwwwr', 'yrrrrrrrrrry', 'wrwwwwwwwwrw', 'w.rrrrrrrr.w', 'wwwwwwwwwwww']
const BOAT = ['r.....................', 'yy..c..c..c..c......y.', 'rgg.r..b..y..r..n..rr.', 'yrggrrrbbbyyyrrrnnyyrr', '.ggyggyggyggyggyggyyr.', '..gggggggggggggggggg..']
const LANTERN = ['....n....', '..yyyyy..', '.rrRrRrr.', 'rrRrrrRrr', 'rrRrrrRrr', 'rrRrrrRrr', '.rrRrRrr.', '..yyyyy..', '....y....', '...yyy...', '....r....', '....r....']
const POT = ['...nnnnn...', '...nnnnn...', '..rrrrrrr..', '..rrrrrrr..', '...rrrrr...']
const CAKE = ['.rrrrrrrrrrr.', 'gggggggggggggg'.slice(0, 13), 'gyggggrggggyg', 'gygggrrrgggyg', 'gyggggrggggyg', 'ggggggggggggg', 'gyyyyyyyyyyyg', 'ggggggggggggg']
const PUMPKIN = ['.....gg.....', '..oooggooo..', '.ooOooooOoo.', 'ookkooookkoo', 'ookkkookkkoo', 'oooooooooooo', 'ookokkkkokoo', 'oookkkkkkooo', '.ooOooooOoo.']
const GHOST = ['...wwww...', '..wwwwww..', '.wwwwwwww.', '.wkkwwkkw.', '.wkkwwkkw.', '.wwwwwwww.', '.wwwkkwww.', '.wwwwwwww.', '.wwwwwwww.', '.w.ww.ww..']
const DIYA = ['..........', 'n........n', 'nnnnnnnnnn', '.noynyonn.', '..nnnnnn..']
const CHICK = ['...yyyy...', '..yyyyyy..', '..ykyyky..', '..yyooyy..', '.wyyyyyyw.', 'wpwyywypww', 'wwwwwwwwww', 'wbbwbbwbbw', '.wwwwwwww.']
const EGG = ['...wwww...', '..wwwwww..', '.wwwwwwww.', '.wppwppww.', 'wwwwwwwwww', 'wpwwpwwpww', 'wwwwwwwwww', 'wbbwbbwbbw', '.wwwwwwww.']
const SNOWMAN = ['....kkkk....', '....kkkk....', '....rrrr....', '...kkkkkk...', '...iiiiii...', '..iikiikii..', '..iiiooiii..', '...iiiiii...', '..rrrrrrrr..', '.iiiiirriii.', 'niiikiiriiin', '.iiiiiiiiii.', '.iiikiiiiii.', '..iiiiiiii..', '.iiiiiiiiii.', 'iiiiikiiiiii', 'iiiiiiiiiiii', '.iiiiiiiiii.']
const BOUQUET = ['..pp.rr.yy..', '.pppprrryyy.', '.prprrryyry.', '..rrpprrpp..', '..grrppggg..', '...gggggg...', '...wwwwww...', '....wwww....', '....rrrr....', '...ww.ww....']
const LOTUS = ['.....pp.....', '..p.pppp.p..', '.pppppppppp.', 'ppPppppppPpp', '.pPPppppPPp.', '..gggggggg..', 'gggggggggggg']
const CANDLE = ['...y...', '..yoy..', '..yoy..', '...k...', '..www..', '..www..', '..www..', '..www..', '..www..', '..www..', '.aaaaa.']
const GATE = ['.....y.....', '....yyy....', '...yyyyy...', '..yyyyyyy..', '.wwwwwwwww.', '.wllwwwllw.', '.wllwwwllw.', '.wwwwnwwww.', '.wwwnnnwww.', '.wwwnnnwww.']
const PELITA = ['...y...', '..yoy..', '...o...', '..nnn..', '...t...', '...t...', '...t...', '...t...', '...t...', '...t...', '...t...', '.ttttt.']
const KITE = ['.....r.....', '....rrr....', '...rryrr...', '..rryyyrr..', '...rryrr...', '....rrr....', '.....r.....']
const BOWL = ['..w.pp.ww..', 'BBwwppwwppBB'.slice(0, 11), 'bwbwbwbwbwb', '.wwwwwwwww.', '..bbbbbbb..', '...wwwww...']
const CARP = ['.....rr......', '..rrrrrr...rr', '.rorooror.rrr', 'rkrrorrorrrr.', '.rrrrrrrr.rrr', '..rrrr.....rr']
const ENVELOPE = ['rrrrrrr', 'rrrrrrr', 'rryyyrr', 'rryryrr', 'rryyyrr', 'rrrrrrr', 'rrrrrrr', 'rrrrrrr']
const RABBIT = ['.ww..ww.', '.wp..wp.', '.wp..wp.', '.wwwwww.', 'wwkwwkww', 'wwwppwww', '.wwwwww.', '.wwwwww.', 'wwwwwwww']
const BOOKS = ['..rrrrrrrrr.', '..rwwwwwwww.', '..rrrrrrrrr.', '.bbbbbbbbb..', '.bwwwwwwww..', '.bbbbbbbbb..', '..yyyyyyyyy.', '..ywwwwwwww.', '..yyyyyyyyy.']
const APPLE = ['...n..', '...ng.', '.rrrr.', 'rrwrrr', 'rrrrrr', '.rrrr.']
const CAT = ['k....k..', 'kk..kk..', 'kkkkkk..', 'kykkyk..', 'kkppkk.k', '.kkkkk.k', '.kkkkkk.', '.kkkkkk.', '.k.kk.k.']
const PIE = ['..w..w..w..', '.w..w..w...', '...........', '.ttttttttt.', 'tntntntntnt', 'ttttttttttt', '.aaaaaaaaa.', '..aaaaaaa..']
const DUCKLING = ['..yyy....', '.yykyy...', 'ooyyyy...', '..yyy..yy', '.yyyyyyyy', '.yyyYYyy.', '..yyyyyy.']
const UFO = ['....iiii....', '...iilgii...', '...iglgli...', '.aaaaaaaaaa.', 'aayaaryaabaa', '..WWWWWWWW..']

const spark = (x: number, y: number, t: number, color: string): void => {
  if (Math.floor(t / 4) % 2 === 0) put(x, y, 1, 1, color)
}
/** A string of firecrackers that goes off from the bottom up. */
const firecrackers: Pastime = {
  name: 'Lets off firecrackers',
  lasts: 96,
  when: ['cny'],
  draw: t => {
    const n = 9
    const gone = isIn(t, 26, 96) ? Math.min(n, Math.floor((t - 26) / 6)) : 0
    him({ ex: isIn(t, 4, 86) ? 3 : 0, look: isIn(t, 26, 82) ? 'shut' : isIn(t, 82, 92) ? 'happy' : 'open', left: 5 * during(t, 22, 84, 4), right: 5 * during(t, 22, 84, 4), lean: isIn(t, 26, 80) ? -1.5 * during(t, 26, 80) : 0 })
    const y = half(-34 + 38 * during(t, 0, 94, 8) * paint.into)
    put(57, y - 8, 1, 10, '#a8713f')
    times(n - gone, i => {
      put(54 + (i % 2) * 4, y + 2 + i * 3, 3, 2.5, '#cc3a44')
      put(57, y + 2 + i * 3, 1, 3, '#f2bd4c')
    })
    if (gone > 0 && gone < n && paint.into === 1) times(8, i => {
      const a = i * 0.8 + t
      const far = 2 + ((t * 3 + i * 2) % 6)
      put(half(57 + Math.cos(a) * far), half(y + 2 + (n - gone) * 3 + Math.sin(a) * far * 0.8), 1, 1, pick(['#f2bd4c', '#ee8a3c', '#cc3a44'], i))
    })
  },
}
const decorates: Pastime = {
  name: 'Decorates a Christmas tree',
  lasts: 138,
  when: ['xmas'],
  draw: t => {
    const there = 9 * ease(t, 6, 18) * (1 - ease(t, 116, 128))
    const isWalking = isIn(t, 7, 17) || isIn(t, 117, 127)
    const step = isWalking ? Math.floor(t / 2) % 2 : -1
    // One after another, and the star comes last.
    const hung = Math.max(0, Math.min(BAUBLES.length + 1, Math.floor((t - 20) / 7)))
    const reach = isIn(t, 20, 92) ? 3 + 4 * Math.abs(wave(t - 20, 14)) : 0
    const isDone = hung > BAUBLES.length
    him({ dx: there, feet: [step === 0 ? 2 : 0, step === 1 ? 2 : 0, step === 0 ? 2 : 0, step === 1 ? 2 : 0], ex: isIn(t, 5, 116) ? 2 : -0, ey: isIn(t, 20, 92) ? -Math.min(2, Math.floor(hung / 3)) : 0, right: reach, left: isDone ? 5 * during(t, 92, 114) : 0, look: isIn(t, 93, 115) ? 'happy' : 'open' })
    falling(t, 136, 8, ['#cfe3f0', '#b9cfdf'])
    thing(() => {
      const [x, y] = [54, rising(t, 138, TREE.length)]
      art(x, y, isDone ? TREE : BARE_TREE)
      BAUBLES.slice(0, hung).forEach(([a, b, ink], i) => {
        const isOff = isDone && Math.floor(t / 4 + i) % 3 === 0
        art(x + a, y + b, isOff ? ['w'] : [ink + ink, ink + ink])
      })
      if (isDone) spark(x + 4, y - 1, t, '#f7e8b0')
      if (isDone) spark(x + 12, y + 1, t + 4, '#f7e8b0')
    }, 34)
  },
}
const catches: Pastime = {
  name: 'Is given a red packet',
  lasts: 88,
  when: ['tet', 'cny'],
  draw: t => {
    const comes = ease(t, 0, 30)
    const goes = ease(t, 76, 86)
    const isHeld = t >= 30
    him({ ey: isIn(t, 2, 28) ? -2 : isIn(t, 32, 74) ? 1 : 0, ex: isIn(t, 2, 74) ? 2 : 0, right: isHeld ? 1 - goes : 2 * comes, look: isIn(t, 42, 74) ? 'happy' : 'open' })
    thing(() => {
      const x = half(38 + 8 * (1 - comes) * Math.sin(t / 5))
      const y = half(-9 + 42 * comes + 18 * goes)
      art(x, y, ENVELOPE)
      if (isHeld && goes === 0) hand(43, y + 4)
      if (isIn(t, 46, 70)) times(4, i => put(half(x + i * 2), half(y - 1 - ((t + i * 5) % 12) / 2), 1, 1, '#f2bd4c'))
    }, 58)
  },
}
const passes = (name: string, when: Days, picture: readonly string[], lasts: number, floor: number, also?: (x: number, y: number, t: number) => void): Pastime => ({
  name,
  lasts,
  when,
  draw: t => {
    const wide = picture[0]?.length ?? 0
    // In at the right edge, a while beside him, and out the same way.
    const x = half(84 - (wide + 2) * during(t, 0, lasts, 26) - (84 - 44 - wide - 2) * during(t, 12, lasts - 12, 22))
    him({ ex: isIn(t, 2, lasts - 2) ? 3 : 0, look: isIn(t, lasts * 0.4, lasts * 0.7) ? 'happy' : 'open', right: isIn(t, lasts * 0.4, lasts * 0.7) ? 5 + 2 * wave(t, 7) : 0 })
    thing(() => {
      const y = half(floor - picture.length - Math.abs(wave(t, 14)) * 1.5)
      // Whatever is past the edge of his space stays out of sight.
      art(x, y, picture.map(row => row.slice(0, Math.max(0, Math.floor(83.5 - x)))))
      if (x < 76 - wide) also?.(x, y, t)
    }, 44)
  },
})

/** A small one of his own kind on a scooter, seen from the side, with a helmet on. */
const rides = (x: number, y: number, isUp: boolean): void => {
  put(x + 12, y - 2, 12, 10, '#d97758')
  put(x + 11, y - 5, 14, 4, '#1fa35a')
  put(x + 13, y - 6, 10, 1, '#1fa35a')
  put(x + 17, y - 6, 2, 5, '#f4f1eb')
  put(x + 14, y + 1, 1, 2, '#1f1e1e')
  put(x + 20, y + 1, 1, 2, '#1f1e1e')
  art(x, y, SCOOTERS[isUp ? 1 : 0])
  put(x + 10, y + 4, 4, 2, '#bf5f3f')
}
/** One of them pulls up, hands him something, and is off again behind his back. */
const delivers = (name: string, what: readonly string[]): Pastime => ({
  name,
  lasts: 140,
  draw: t => {
    const x = half(86 - 39 * ease(t, 1, 34) - 97 * ease(t, 88, 139))
    const isRiding = t < 33 || t > 89
    thing(() => within(-12, 0, 84, 48, () => {
      if (x > -47 && x < 84) rides(x, 28, isRiding && Math.floor(t / 3) % 2 === 1)
    }), 50)
    const given = ease(t, 42, 54)
    const kept = 1 - ease(t, 96, 106)
    const isGlad = isIn(t, 54, 84)
    him({ ex: isIn(t, 6, 50) ? 3 : isIn(t, 100, 118) ? -3 : 0, look: isGlad ? 'happy' : 'open', right: 5 * during(t, 40, 104, 6), left: isIn(t, 86, 128) ? 5 * during(t, 86, 128, 5) + wave(t, 6) : 0 })
    if (t > 42 && kept > 0) thing(() => {
      const wide = what[0]?.length ?? 0
      const [from, to] = [54, 38]
      const at = half(from + (to - from) * given)
      const y = half(32 - what.length - 7 * Math.sin(given * Math.PI) + 26 * (1 - kept))
      art(at, y, what)
      if (given === 1) hand(at + wide / 2 - 2, y + what.length - 1)
    }, 30)
  },
})

const PARTIES: readonly Pastime[] = [
  // ---- Any day ----
  delivers('Gets a parcel', PARCEL),
  delivers('Gets his dinner', BAG),
  has('Checks for the next order', [], PHONE, 'happy'),
  has('Drinks a takeaway kopi', [], KOPI),
  visits('Waits for the light to change', [], TRAFFIC_LIGHT, {
    x: 58,
    lasts: 104,
    pose: t => (isIn(t, 62, 88) ? { look: 'happy', left: 5 * during(t, 62, 88), right: 5 * during(t, 62, 88) } : { ex: isIn(t, 4, 98) ? 3 : 0, look: 'open', feet: [0, 0, 0, isIn(t, 16, 60) && Math.floor(t / 3) % 2 === 1 ? 2 : 0] }),
    then: (x, y, t) => {
      if (t < 60) return
      ;[[2, 2, 3], [1, 3, 5], [1, 4, 5], [2, 5, 3]].forEach(([dx = 0, dy = 0, w = 0]) => put(x + dx, y + dy, w, 1, '#6b2b31'))
      ;[[2, 11, 3], [1, 12, 5], [2, 13, 3]].forEach(([dx = 0, dy = 0, w = 0]) => put(x + dx, y + dy, w, 1, '#62d27a'))
    },
  }),
  has('Has an ice cream', [], ['..ppp', '.pppp', '.wwww', '..nn.', '..nn.', '...n.'], 'happy'),
  has('Drinks a bubble tea', [], ['...p.', '...p.', 'wwwww', 'nnnnn', 'nnnnn', 'knknk', '.kkk.']),
  {
    name: 'Juggles',
    lasts: 92,
    draw: t => {
      const on = isIn(t, 6, 84)
      him({ ey: on ? -2 : 0, ex: on ? Math.round(2 * wave(t, 12)) : 0, left: on ? 3 + 2 * wave(t, 6) : 0, right: on ? 3 - 2 * wave(t, 6) : 0, look: isIn(t, 60, 82) ? 'happy' : 'open' })
      times(3, i => {
        const p = ((t + i * 6) % 18) / 18
        const out = during(t, 2, 90, 6) * paint.into
        put(half(8 + 32 * p), half(33 - 22 * 4 * p * (1 - p) * out + 18 * (1 - out)), 2.5, 2.5, pick(['#cc3a44', '#6aabf2', '#f2bd4c'], i))
      })
    },
  },
  {
    name: 'Is looked over by a UFO',
    lasts: 104,
    draw: t => {
      const x = half(72 - 54 * ease(t, 2, 34) + 54 * ease(t, 72, 102))
      const y = half(-8 + 10 * during(t, 0, 104, 14) + Math.sin(t / 5))
      const beam = during(t, 36, 70, 5) * paint.into
      if (beam > 0.1) times(4, i => put(20 - i * 1.5, 9 + i * 5, 8 + i * 3, 4 * beam, i % 2 === 0 ? '#d9f2c4' : '#c4e8b0'))
      him({ ey: isIn(t, 6, 98) ? -2 : 0, ex: isIn(t, 6, 30) || isIn(t, 78, 98) ? 3 : 0, left: 4 * beam, right: 4 * beam, squash: -2 * beam, look: isIn(t, 98, 101) ? 'shut' : 'open' })
      thing(() => art(x, y, UFO), -20)
    },
  },
  visits('Is followed by a duckling', [], DUCKLING, { x: 48, then: (x, y, t) => isIn(t, 34, 40) || isIn(t, 60, 66) ? art(x - 3, y + 1, ['w', '.', 'w']) : undefined }),
  {
    name: 'Dances',
    lasts: 80,
    draw: t => {
      const on = during(t, 2, 78, 6)
      const beat = wave(t, 8)
      him({ look: on > 0.5 ? 'happy' : 'open', lean: 2 * on * wave(t, 16), left: on * (4 + 4 * beat), right: on * (4 - 4 * beat), squash: on * Math.max(0, wave(t, 8)), feet: [beat > 0.3 && on > 0.5 ? 2 : 0, 0, 0, beat < -0.3 && on > 0.5 ? 2 : 0] })
      if (paint.into > 0.5) times(6, i => spark(half(42 + i * 7), 14 + ((i * 11) % 20), on > 0.5 ? t + i * 3 : 4, pick(['#ee8fb4', '#6aabf2', '#f2bd4c', '#8fd0b2'], i)))
    },
  },

  // ---- The year, from the first of January ----
  bursts('Sees the new year in', ['newyear', 'eve'], ['#f2bd4c', '#6aabf2', '#ee8fb4', '#8fd0b2']),
  rains('Stands in the confetti', ['newyear', 'eve'], ['#f2bd4c', '#6aabf2', '#ee8fb4', '#8fd0b2', '#cc3a44'], 1.5),
  {
    name: 'Counts down',
    lasts: 90,
    when: ['eve'],
    draw: t => {
      const n = 5 - Math.floor((t - 8) / 12)
      him({ ex: isIn(t, 5, 80) ? 2 : 0, ey: isIn(t, 5, 80) ? -1 : 0, squash: isIn(t, 8, 68) ? Math.max(0, 1.5 * wave(t - 8, 12)) : 0, look: isIn(t, 68, 86) ? 'happy' : 'open', left: 7 * during(t, 68, 88, 4), right: 7 * during(t, 68, 88, 4) })
      if (paint.into < 0.6) return
      if (isIn(t, 8, 68)) digit(56, 16, n, '#f2bd4c', 3)
      else if (isIn(t, 68, 89)) times(12, i => {
        const far = 2 + (t - 68) * 0.8
        put(half(61 + Math.cos(i * 0.52) * far), half(22 + Math.sin(i * 0.52) * far * 0.9), t > 80 ? 0.5 : 1, t > 80 ? 0.5 : 1, pick(['#f2bd4c', '#6aabf2', '#ee8fb4'], i))
      })
    },
  },
  visits('Leaves marigolds and milk', ['thaipusam'], ['...yoyoy...', '..oyoyoyo..', '...wwwww...', '..aaaaaaa..', '.aayaaayaa.', '.aaaaaaaaa.', '..aaaaaaa..', '...YYYYY...']),
  passes('Sees the kitchen gods off on their carp', ['kitchen'], CARP, 96, 34, (x, y, t) => times(3, i => put(half(x + 14 + i * 2), half(y + 3 + 2 * wave(t + i * 4, 10)), 1, 1, '#cfe3f0'))),
  visits('Admires a branch of apricot blossom', ['tet'], ['...y..yy...', '.yyoy.yoy..', '..yn..ny.y.', '.y..nn..yoy', 'yoy..n.ny..', '.y.n.nn....', '....nn..y..', '..y..n.yoy.', '.yoyn...y..', '..y.nn.....', ...POT], { x: 54, then: (x, y, t) => times(3, i => isIn(t, 24, 80) ? put(half(x + 1 + i * 4 + Math.sin(t / 4 + i)), half(y + 4 + ((t + i * 9) % 26) / 2.4), 1, 1, '#f2bd4c') : undefined) }),
  visits('Admires a peach tree', ['tet', 'cny'], ['...p..pp...', '.pprp.prp..', '..pn..np.p.', '.p..nn..prp', 'prp..n.np..', '.p.n.nn....', '....nn..p..', '..p..n.prp.', '.prpn...p..', '..p.nn.....', ...POT], { x: 54 }),
  visits('Unwraps a banh chung', ['tet', 'hung'], CAKE, { then: (x, y, t) => times(2, i => isIn(t, 14, 76) ? put(half(x + 4 + i * 4), half(y - 2 - ((t + i * 6) % 14) / 3), 1, 1.5, '#cfd8d3') : undefined) }),
  catches,
  firecrackers,
  passes('Is danced for by a lion', ['cny', 'lanterns'], LION, 104, 48, (x, y, t) => isIn(t % 8, 0, 4) ? art(x + 3, y + 8, ['kkkkkk']) : undefined),
  bursts('Watches the Tet fireworks', ['tet', 'cny'], ['#cc3a44', '#f2bd4c', '#ee8fb4']),
  visits('Lights a lantern', ['lanterns', 'moon', 'cny'], LANTERN, { x: 56, then: (x, y, t) => isIn(t, 22, 84) ? put(x + 3, y + 3, 3, 3, Math.floor(t / 5) % 2 === 0 ? '#f7e8b0' : '#f2bd4c') : undefined }),
  rains('Is showered with hearts', ['valentine', 'qixi'], ['#ee8fb4', '#cc3a44', '#f3b6cd'], 2, 12),
  {
    ...visits('Sends a heart up', ['valentine', 'qixi'], ['.........']),
    draw: t => {
      him({ look: isIn(t, 10, 80) ? 'happy' : 'open', left: 2 * during(t, 8, 82), right: 2 * during(t, 8, 82) })
      const up = t - 12
      if (up <= 0 || up > 62 || paint.into < 0.6) return
      const y = half(24 - up * 0.32)
      const isBig = Math.floor(up / 5) % 2 === 0
      art(isBig ? 45 : 46, isBig ? y : y + 1, isBig ? ['.rr.rr.', 'rprrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'] : ['.r.r.', 'rprrr', '.rrr.', '..r..'])
    },
  },
  visits('Gives flowers', ['women', 'teachers', 'vulan'], BOUQUET, { x: 46, pose: t => ({ right: 2 * during(t, 8, 84), look: isIn(t, 30, 76) ? 'happy' : 'open', ex: isIn(t, 4, 26) ? 2 : 0 }) }),
  visits('Bakes a pie', ['pi'], PIE),
  visits('Hangs up a ketupat', ['raya', 'haji'], ['....t....', '....t....', '...glg...', '..glglg..', '.glglglg.', 'glglglglg', '.lglglgl.', '..lglgl..', '...lgl...', '....t....', '...t.t...', '..t...t..'], { x: 52, then: (x, y, t) => spark(x - 2, y + 2, t, '#f2bd4c') }),
  visits('Lights the pelita', ['raya', 'haji', 'muharram', 'maulid'], PELITA.map(row => `${row}...${row}`), { x: 50, then: (x, y, t) => [3, 13].forEach((dx, i) => put(x + dx, y - (Math.floor((t + i * 3) / 4) % 2), 1, 1.5, '#f7e8b0')) }),
  visits('Looks at the mosque in the evening', ['raya', 'maulid', 'muharram'], ['...........yy..', '..........yy...', '...........yy..', ...GATE.map(row => `${row}....`)], { x: 52 }),
  visits('Finds a spring under a tin', ['fools'], ['.......', '.......', '.......', '.......', '.rrrrr.', '.ryryr.', '.rrrrr.'], { x: 52, then: (x, y, t) => { const out = isIn(t, 30, 78) ? 1 : 0; if (out > 0) times(6, i => put(x + 2 + (i % 2), half(y + 3 - i * 2 - Math.abs(wave(t, 5))), 2.5, 1.5, i % 2 === 0 ? '#8fd0b2' : '#f2bd4c')) }, pose: t => ({ squash: isIn(t, 30, 35) ? -3 : 0, left: isIn(t, 30, 38) ? 8 * during(t, 30, 38, 2) : 0, right: isIn(t, 30, 38) ? 8 * during(t, 30, 38, 2) : 0, ex: isIn(t, 4, 80) ? 3 : 0, look: isIn(t, 46, 76) ? 'happy' : 'open' }) }),
  visits('Lights a candle', ['goodfriday', 'qingming', 'martyrs'], CANDLE, { x: 50, pose: t => ({ ex: isIn(t, 4, 30) ? 2 : 0, ey: isIn(t, 4, 80) ? 1 : 0, look: isIn(t, 34, 72) ? 'shut' : 'open' }), then: (x, y, t) => put(x + 3, y - 0.5 - (Math.floor(t / 5) % 2) / 2, 1, 1, '#f7e8b0') }),
  { ...visits('Watches an egg hatch', ['easter'], EGG), draw: t => {
    him({ ex: isIn(t, 4, 82) ? 2 : 0, ey: isIn(t, 4, 40) ? 1 : 0, look: isIn(t, 48, 80) ? 'happy' : 'open' })
    const shake = isIn(t, 22, 44) ? Math.round(wave(t, 3)) : 0
    thing(() => art(52 + shake, rising(t, 90, EGG.length), isIn(t, 44, 90) ? CHICK : EGG))
  } },
  {
    name: 'Flies a kite',
    lasts: 108,
    when: ['qingming', 'children'],
    draw: t => {
      const up = during(t, 4, 104, 20)
      const x = half(48 + 18 * up + 4 * wave(t, 34))
      const y = half(52 - 46 * up + 2 * wave(t, 21))
      him({ ey: up > 0.4 ? -2 : 0, ex: isIn(t, 3, 104) ? 3 : 0, right: 4 * up, look: isIn(t, 60, 84) ? 'happy' : 'open' })
      thing(() => {
        const hy = 38 - 4 * up
        if (up > 0.2) times(10, i => put(half(41 + (x + 5 - 41) * (i / 10)), half(hy + (y + 6 - hy) * (i / 10) ** 1.4), 0.5, 0.5, '#9aa8a1'))
        art(x, y, KITE)
        times(3, i => put(half(x + 5 + 1.5 * wave(t + i * 4, 9)), y + 8 + i * 2, 1, 1, pick(['#6aabf2', '#f2bd4c', '#cc3a44'], i)))
      }, 56)
    },
  },
  waves('Waves the flag of Vietnam', ['reunification', 'vnday'], 'vietnam'),
  waves('Waves the flag of Singapore', ['sgday'], 'singapore'),
  waves('Waves the flag of Malaysia', ['merdeka', 'malaysiaday', 'agong'], 'malaysia'),
  waves('Waves the flag of China', ['cnday'], 'china'),
  bursts('Watches the red and white fireworks', ['sgday'], ['#cc3a44', '#f4c6c9']),
  bursts('Watches the red and gold fireworks', ['vnday', 'reunification', 'cnday'], ['#cc3a44', '#f2bd4c']),
  bursts('Watches the Merdeka fireworks', ['merdeka', 'malaysiaday'], ['#cc3a44', '#6aabf2', '#f2bd4c']),
  {
    name: 'Is flown past by jets',
    lasts: 70,
    when: ['sgday', 'merdeka'],
    draw: t => {
      him({ ey: isIn(t, 3, 64) ? -2 : 0, ex: isIn(t, 3, 26) ? -3 : isIn(t, 26, 64) ? 3 : 0, right: 8 * during(t, 26, 62), look: isIn(t, 34, 60) ? 'happy' : 'open' })
      if (paint.into < 0.6) return
      times(3, i => {
        const x = half(-14 + (t - i * 4) * 2.2)
        const y = 6 + i * 5
        if (x < -10 || x > 78) return
        times(6, j => x - 2 - j * 3 > -11 ? put(x - 2 - j * 3, y + 1, 2, 1, i === 1 ? '#cfd8d3' : '#e58a90') : undefined)
        art(x, y, ['k....', 'kkkkk', 'k....'])
      })
    },
  },
  {
    name: 'Drills a hole',
    lasts: 76,
    when: ['labour'],
    draw: t => {
      const on = isIn(t, 14, 60)
      const shake = on ? Math.floor(t) % 2 : 0
      him({ ex: isIn(t, 4, 70) ? 3 : 0, ey: isIn(t, 4, 70) ? 2 : 0, right: shake, look: isIn(t, 62, 72) ? 'happy' : 'open' })
      thing(() => {
        const y = rising(t, 76, 14)
        art(40 + shake * 0.5, y, ['yyyyyyy', '...y...', '..yyy..', '..yky..', '..yyy..', '..yyy..', '...a...', '...a...', '...a...', '...a...', '...a...'])
      })
      if (on && paint.into === 1) times(7, i => put(half(43 + Math.cos(i * 0.9) * ((t * 2 + i * 3) % 9)), half(47 - ((t * 2 + i * 5) % 8)), 1, 1, '#a8713f'))
    },
  },
  visits('Floats a lotus lantern', ['vesak', 'vulan'], ['.....y......', '.....o......', ...LOTUS], { x: 52, then: (x, y, t) => put(x + 5, y - (Math.floor(t / 5) % 2) / 2, 1, 1.5, '#f7e8b0') }),
  visits('Holds on to three balloons', ['children', 'malaysiaday'], ['..rr...bb..', '.rwrr.bwbb.', '.rrrr.bbbb.', '..rr.y.bb..', '..s.ywy.s..', '...syyys...', '...s.y.s...', '....sss....', '.....s.....', '.....s.....', '....s......', '...s.......', '..s........', '.s.........'], { x: 41, pose: t => ({ right: 3 * during(t, 6, 86), look: isIn(t, 20, 78) ? 'happy' : 'open', ey: isIn(t, 5, 20) ? -2 : 0, ex: isIn(t, 5, 20) ? 2 : 0 }) }),
  passes('Cheers on a dragon boat', ['dragonboat'], BOAT, 104, 48, (x, y, t) => times(4, i => put(half(x + 4 + i * 4 + (Math.floor(t / 3) % 2)), y + 5, 0.5, 2, '#a8713f'))),
  has('Has a zongzi', ['dragonboat'], ['..g..', '.ggG.', '.ggG.', 'gttGG', 'ggGGG'], 'happy'),
  visits('Makes friends with a cat', ['cats'], CAT, { x: 48, then: (x, y, t) => (Math.floor(t / 6) % 2 === 0 ? put(x + 7, y + 3, 1, 1, '#3d3b39') : undefined) }),
  visits('Marks some homework', ['teachers'], [...APPLE.map(row => `...${row}...`), ...BOOKS], { x: 52 }),
  {
    name: 'Has zeros and ones rain on him',
    lasts: 90,
    when: ['programmers'],
    draw: t => {
      him({ ey: isIn(t, 5, 80) ? -2 : 0, look: isIn(t, 50, 78) ? 'happy' : 'open' })
      times(Math.round(9 * paint.into), i => {
        const u = t - ((i * 11) % 28)
        const p = (u % 30) / 30
        if (u > 0 && u - (u % 30) + 30 <= 88) digit(44 + i * 4.5, half(p * 46 - 2), (i + Math.floor(u / 30)) % 2, i % 3 === 0 ? '#8fd0b2' : '#2f8561', 0.5)
      })
    },
  },
  visits('Shares the moon with a rabbit', ['moon'], RABBIT, { x: 56, lasts: 104, before: (x, y, t) => { const up = during(t, 2, 100, 16); art(x - 4, half(50 - 44 * up * paint.into), ['....yyyyyyyy....', '..yyyyyyyyyyyy..', '.yyyyYYyyyyyyyy.', '.yyyYYYYyyyyyyy.', 'yyyyyYYyyyyYYyyy', 'yyyyyyyyyyyYYyyy', 'yyyyyyyyyyyyyyyy', '.yyyyyYYyyyyyyy.', '.yyyyyYYyyyyyyy.', '..yyyyyyyyyyyy..', '....yyyyyyyy....']) } }),
  has('Has a mooncake', ['moon'], ['.YyY.', 'YnnnY', 'yntny', 'YnnnY', 'YYYYY'], 'happy'),
  {
    ...visits('Carries a star lantern', ['moon'], ['.....r.....', '....ryr....', '....ryr....', 'rrrryyyrrrr', '.ryyyyyyyr.', '..ryyoyyr..', '..ryyyyyr..', '.ryyrrryyr.', '.rrr...rrr.', '.....t.....', '.....t.....', '.....t.....', '.....t.....'], { x: 41, pose: t => ({ right: 2 * during(t, 6, 86) + 0.8 * wave(t, 16) * during(t, 6, 86), look: isIn(t, 20, 78) ? 'happy' : 'open' }) }),
  },
  visits('Digs up a treasure', ['pirates'], ['.nnnnnnnnnn.', 'nYYnnnnnnYYn', 'nyyyoyyyoyyn', 'nnnnnyynnnnn', 'nYYnnyynnYYn', 'nYYnnnnnnYYn', 'nnnnnnnnnnnn'], { then: (x, y, t) => [2, 6, 9].forEach((dx, i) => isIn(t, 14, 80) ? spark(x + dx, y + 1, t + i * 3, '#fdf3cf') : undefined) }),
  visits('Lights a row of diyas', ['deepavali'], DIYA.map(row => `${row}..${row}`), { x: 48, lasts: 100, then: (x, y, t) => [4, 16].forEach((dx, i) => { if (!isIn(t, 18 + i * 12, 94)) return; const f = Math.floor((t + i * 3) / 4) % 2; put(x + dx, y - 2 - f / 2, 2, 3 + f / 2, '#ee8a3c'); put(x + dx + 0.5, y - 1, 1, 2, '#f7e8b0') }) }),
  {
    name: 'Draws a rangoli',
    lasts: 104,
    when: ['deepavali'],
    draw: t => {
      him({ ex: isIn(t, 4, 96) ? 3 : 0, ey: isIn(t, 4, 60) ? 2 : 0, right: isIn(t, 8, 60) ? wave(t, 6) : 0, look: isIn(t, 64, 92) ? 'happy' : 'open' })
      thing(() => {
        const [x, y] = [63, half(33 + 32 * ease(t, 90, 102))]
        const n = Math.min(4, Math.floor((t - 8) / 12))
        times(Math.max(0, n), ring => times(8 + ring * 4, i => {
          const a = (i / (8 + ring * 4)) * Math.PI * 2 + ring * 0.3
          put(half(x + Math.cos(a) * (3 + ring * 3.4)), half(y + Math.sin(a) * (3 + ring * 3.2)), 1.5, 1.5, pick(['#ee8fb4', '#f2bd4c', '#6aabf2', '#8a3f9c'], ring + (i % 2)))
        }))
        if (n > 0) put(x - 0.5, y - 0.5, 2.5, 2.5, '#ee8a3c')
      }, 40)
    },
  },
  bursts('Watches the Deepavali fireworks', ['deepavali'], ['#f2bd4c', '#ee8a3c', '#a89af0']),
  visits('Carves a pumpkin', ['halloween'], PUMPKIN, { then: (x, y, t) => isIn(t, 34, 84) && Math.floor(t / 5) % 3 > 0 ? [[2, 3], [8, 3]].forEach(([a = 0, b = 0]) => put(x + a, y + b, 2, 1, '#f7e36b')) : undefined }),
  {
    name: 'Is startled by a ghost',
    lasts: 90,
    when: ['halloween'],
    draw: t => {
      const boo = during(t, 24, 44, 3)
      him({ ex: isIn(t, 22, 82) ? 3 : isIn(t, 4, 20) ? -2 : 0, squash: -2.5 * boo, left: 8 * boo, right: 8 * boo, lean: -2 * boo, look: isIn(t, 60, 80) ? 'happy' : 'open' })
      const up = during(t, 14, 86, 8)
      thing(() => art(half(52 + 2 * wave(t, 24)), half(50 - 24 * up + 1.5 * wave(t, 13)), GHOST), 34)
    },
  },
  passes('Has bats fly by', ['halloween'], ['k..k.....k..k', 'kk.kk...kk.kk', 'kkkkk...kkkkk', '..k.......k..'], 90, 18),
  {
    ...visits('Plays the dan bau', ['culture', 'hung'], ['n.............', 'n.............', 'n.............', 'nt............', 'n.ttt.........', 'n....ttttt....', 'n.........tttt', 'NNNNNNNNNNNNNN', 'nynnnnnnnnnynn', 'NNNNNNNNNNNNNN'], { x: 42, pose: t => ({ right: isIn(t, 10, 76) ? 1.5 * wave(t, 9) : 0, look: isIn(t, 14, 74) ? 'shut' : 'open' }), then: (x, _, t) => times(2, i => { const u = (t + i * 14) % 28; if (isIn(t, 16, 72) && u > 1 && u < 20 && paint.into > 0.6) art(half(x + 8 + i * 7 + Math.sin(u / 3)), half(30 - u * 0.7), ['.s', '.s', 'ss']) }) }),
  },
  visits('Has a bowl of tangyuan', ['solstice', 'lanterns'], BOWL, { then: (x, y, t) => times(3, i => isIn(t, 12, 78) ? put(half(x + 2 + i * 3), half(y - 1 - ((t + i * 5) % 14) / 3), 1, 1.5, '#cfd8d3') : undefined) }),
  decorates,
  rains('Is snowed on', ['xmas'], ['#cfe3f0', '#b9cfdf', '#dfeaf2'], 1, 22),
  visits('Builds a snowman', ['xmas'], SNOWMAN, { x: 52, lasts: 100, before: (_x, _y, t) => falling(t, 98, 8, ['#cfe3f0', '#b9cfdf']) }),
  visits('Finds a present', ['xmas'], ['...yy..yy...', '....yyyy....', '.rrrryyrrrr.', '.rrrryyrrrr.', '..rrryyrrr..', '..yyyyyyyy..', '..rrryyrrr..', '..rrryyrrr..'], { then: (x, y, t) => { if (isIn(t, 40, 80)) times(5, i => put(half(x + 5.5 + (i - 2) * ((t - 40) % 14) * 0.35), half(y - ((t - 40) % 14) * 0.7), 1, 1, pick(['#f2bd4c', '#6aabf2', '#ee8fb4'], i))) } }),
  passes('Sees a sleigh go over', ['xmas', 'solstice'], ['.n.n..............', '..nn...n.n....rr..', 'rnnn....nn...rrw..', '..nnnn.nnnn.rrrrr.', '..n..n.n..n.yrrrry', '...........yyyyyy.'], 100, 20),
]

/** What suits a quiet day as well. */
export const CALM: readonly string[] = ['Looks around', 'Looks at the message box', 'Stretches', 'Has a coffee', 'Reads a little book', 'Sits down for a bit', 'Goes for a little stroll', 'Watches a sprout grow', 'Sweeps up']
export const PASTIMES: readonly Pastime[] = [
  ...IDLES,
  ...PARTIES.map((pastime): Pastime => {
    const { when, ...rest } = pastime

    // The first ones are for any day.
    return when === undefined || when.length === 0 ? rest : pastime
  }),
  ...POSTS,
]
