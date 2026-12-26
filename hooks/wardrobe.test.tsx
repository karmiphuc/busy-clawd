import { expect, test } from 'claude-code/testing'

import type { Doing } from '../types'
import { greet, press, step } from './clicks'
import { festivalsOn, MOVING, QUIET } from './festivals'
import type { Festival } from './festivals'
import { IDLES } from './idles'
import { begin, betweenOf, dress, dropOf, hear, idleOf, move, tick, timeOf } from './motion'
import type { Live } from './motion'
import { PASTIMES } from './parties'
import { COMPUTERS, frame, HEIGHT, HELPER_WIDTH, MOST_HELPERS, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import type { Part } from './scenes'
import { dayAt, dressFor, hatOf, outfitAt, SNACKS } from './wardrobe'
import type { Look } from './wardrobe'

const MANY = { timeoutMs: 60_000 }
const [CLAY, GUM] = ['#d97757', '#ee8fb5'] as const
const isInside = (parts: readonly Part[], width: number): boolean => parts.every(([x, y, w, h]) => x >= 0 && y >= 0 && x + w <= width && y + h <= HEIGHT)
const isSharp = (parts: readonly Part[]): boolean => parts.every(([x, y, w, h]) => [x, y, w, h].every(n => Math.abs(n * 2 - Math.round(n * 2)) < 1e-9))
const at = (act: Doing['act'], helpers: number[] = [], computer = 2): Doing => ({ act, task: 'reply', computer, helpers, born: 9 })
const draw = (live: Live, room = 0): Part[] => {
  greet(live, false)
  return frame(live.scene, timeOf(live), live.computer, live.shown, { helpers: live.helpers, room }, dropOf(live), idleOf(live), false, betweenOf(live))
}
const play = (live: Live, frames: number, see?: (parts: Part[]) => void, isWatched = false, room = 0): void => {
  for (let i = 1; i <= frames; i++) {
    if (i % 3 === 0) tick(live, isWatched)
    move(live, room, false)
    step(live, false)
    see?.(draw(live, room))
  }
}
/** Luck that is the same every time. */
const luck = (seed: number): (() => number) => {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const on = (year: number, monthDay: number, hour = 20): Date => new Date(year, Math.floor(monthDay / 100) - 1, monthDay % 100, hour)
/** Every look there is, more or less: many draws for every day of a year, at three times of the day. */
let every: Look[] | undefined
const looks = (): Look[] => (every ??= draws())
const draws = (): Look[] => {
  const all = new Map<string, Look>()
  for (let day = 0; day < 365; day++) {
    for (const hour of [3, 11, 20]) {
      const next = luck(day * 24 + hour)
      for (let i = 0; i < 12; i++) {
        const look = dressFor(dayAt(new Date(2027, 0, 1 + day, hour)), next)
        all.set([look.outfit, look.top, look.face].join(), look)
      }
    }
  }
  return [...all.values()]
}

test('he wears a suit in working hours, pyjamas late at night, and what he likes the rest of the time', () => {
  // 21 December 2026 was a Monday.
  const wears = (day: number, hour: number, minute = 0): string | undefined => outfitAt(new Date(2026, 11, day, hour, minute))
  for (const day of [21, 22, 23, 24, 25]) expect([wears(day, 8, 59), wears(day, 9), wears(day, 17, 59), wears(day, 18)]).toEqual([undefined, 'suit', 'suit', undefined])
  for (const day of [26, 27]) expect([wears(day, 9), wears(day, 13), wears(day, 17)]).toEqual([undefined, undefined, undefined])
  for (const day of [21, 26, 27]) expect([wears(day, 21, 59), wears(day, 22), wears(day, 0), wears(day, 6, 59), wears(day, 7)]).toEqual([undefined, 'pyjamas', 'pyjamas', 'pyjamas', undefined])
})

test('every public holiday of 2027 in Vietnam, Singapore, Malaysia and China is kept on its own day', () => {
  const HOLIDAYS: Readonly<Record<string, readonly (readonly [number, Festival])[]>> = {
    Vietnam: [[101, 'newyear'], [204, 'tet'], [206, 'tet'], [210, 'tet'], [416, 'hung'], [430, 'reunification'], [501, 'labour'], [727, 'martyrs'], [902, 'vnday'], [1124, 'culture']],
    Singapore: [[101, 'newyear'], [206, 'cny'], [207, 'cny'], [310, 'raya'], [326, 'goodfriday'], [501, 'labour'], [517, 'haji'], [520, 'vesak'], [809, 'sgday'], [1028, 'deepavali'], [1225, 'xmas']],
    Malaysia: [[206, 'cny'], [207, 'cny'], [310, 'raya'], [311, 'raya'], [501, 'labour'], [517, 'haji'], [520, 'vesak'], [606, 'muharram'], [607, 'agong'], [815, 'maulid'], [831, 'merdeka'], [916, 'malaysiaday'], [1028, 'deepavali'], [1225, 'xmas']],
    China: [[101, 'newyear'], [205, 'cny'], [213, 'cny'], [405, 'qingming'], [501, 'labour'], [609, 'dragonboat'], [915, 'moon'], [1001, 'cnday'], [1007, 'cnday']],
  }
  for (const [country, days] of Object.entries(HOLIDAYS)) for (const [day, name] of days) expect([country, day, name, festivalsOn(on(2027, day)).includes(name)]).toEqual([country, day, name, true])
  // The new year's glasses are for the first week only.
  expect([festivalsOn(on(2027, 107)), festivalsOn(on(2027, 108)), festivalsOn(on(2026, 1231))]).toEqual([['newyear'], [], ['eve']])
  expect([festivalsOn(on(2027, 328)), festivalsOn(on(2027, 220)), festivalsOn(on(2030, 131)).includes('cny'), festivalsOn(on(2030, 131)).includes('tet')]).toEqual([['easter'], ['cny', 'lanterns'], false, true])
  // On a quiet day there is nothing else, and past the last year in the list the fixed ones are still kept.
  for (const year of Object.keys(MOVING).map(Number)) expect(festivalsOn(on(year, MOVING[year]?.goodfriday ?? 0)).every(name => QUIET.includes(name))).toBe(true)
  expect([festivalsOn(on(2040, 1225)), festivalsOn(on(2040, 206))]).toEqual([['xmas'], []])
})

test('the whole first week of the year someone has the year on his glasses, and four helpers spell it', () => {
  for (const year of [2027, 2031]) {
    for (let day = 101; day <= 107; day++) for (const hour of [3, 11, 20]) for (let i = 0; i < 20; i++) expect(dressFor(dayAt(on(year, day, hour)), luck(i))).toMatchObject({ face: 'year', year })
  }
})

test('no two days need be the same: there is plenty to wear, and festivals bring their own', MANY, () => {
  const all = looks()
  expect(all.length >= 90).toBe(true)
  const of = (day: number): Set<string> => new Set(Array.from({ length: 300 }, (_, i) => dressFor(dayAt(on(2027, day)), luck(i))).map(({ outfit, top, face }) => [outfit, top, face].join()))
  expect([of(1225).size >= 6, of(206).size >= 8, of(1031).size >= 5, of(720).size >= 15]).toEqual([true, true, true, true])
})

test('his clothes fit him whatever he does, stay sharp, and only add to what he was', MANY, () => {
  const all = looks()
  const idles = IDLES.flatMap(({ lasts }, which) => Array.from({ length: Math.ceil(lasts / 4) }, (_, i) => ({ which, t: i * 4 })))
  all.forEach((look, n) => {
    const check = (scene: Parameters<typeof frame>[0], t: number, computer: number, idle?: { which: number; t: number }): void => {
      const shown = scene === 'command' ? ({ act: 'command', t } as const) : undefined
      const bare = frame(scene, t, computer, shown, undefined, 0, idle)
      const dressed = frame(scene, t, computer, shown, undefined, 0, idle, false, { look })
      if (!isInside(dressed, WIDTH) || dressed.length >= 220) expect([look, scene, t, dressed.length]).toBe('inside and small')
      // Half pixels at most, where he stands still himself.
      if (scene === 'command' && !isSharp(dressed)) expect([look, isSharp(bare)]).toEqual([look, false])
      const own = (parts: readonly Part[]): string => JSON.stringify(parts.filter(([, , w, , color]) => w === 24 && color === CLAY))
      if (own(dressed) !== own(bare)) expect([look, scene, t]).toBe('the same underneath')
    }
    for (let computer = 0; computer < COMPUTERS; computer++) for (let t = n % 12; t < 60; t += 12) check('command', t, computer)
    for (const scene of ['ponder', 'done', 'sleep', 'spent', 'compact'] as const) for (let t = n % 8; t < 48; t += 8) check(scene, t, 0)
    idles.filter((_, i) => i % 40 === n % 40).forEach(idle => check('idle', 0, 0, idle))
  })
})

test('his glasses stay on his face when he looks aside', () => {
  const which = IDLES.findIndex(({ name }) => name === 'Looks around')
  for (let t = 0; t < 36; t++) {
    const parts = frame('idle', 0, 0, undefined, undefined, 0, { which, t }, false, { look: { face: 'round', snack: 'ice', minis: ['cap'], salt: 0, year: 2027 } })
    const [body = 0] = parts.find(([, , w, , color]) => w === 24 && color === CLAY) ?? []
    const rims = parts.filter(([, , w, h, color]) => w === 7 && h === 7 && color === '#3d3b39')
    expect([t, rims.length, rims.every(([x]) => x >= body && x + 7 <= body + 24)]).toEqual([t, 2, true])
  }
})

test('he only changes out of sight, and soon if he has nothing to do', () => {
  for (const act of ['idle', 'command'] as const) {
    const live = begin(at(act))
    live.day = dayAt(on(2027, 1225))
    dress(live)
    play(live, 90)
    const first = live.look
    live.day = dayAt(on(2027, 1231))
    let last = live.look
    let wasUp = true
    const see = (parts: Part[]): void => {
      const isUp = parts.some(([, , w, , color]) => w === 24 && color === CLAY)
      if (live.look !== last) expect(isUp && wasUp).toBe(false)
      last = live.look
      wasUp = isUp
    }
    play(live, 60, see)
    expect(live.look === first).toBe(act === 'command')
    // At work he waits until he leaves his desk.
    if (act === 'command') {
      hear(live, at('done'))
      play(live, 120, see)
    }
    expect([live.dressedFor, live.look === first]).toEqual([live.day.key, false])
  }
})

test('asleep he changes too, and sleeps on, and his helpers keep their hats all along', () => {
  const live = begin(at('idle'))
  live.scene = live.wanted = 'sleep'
  live.day = dayAt(on(2027, 720, 21))
  dress(live)
  play(live, 60)
  live.day = dayAt(on(2027, 720, 22))
  play(live, 60)
  expect([live.scene, live.look?.outfit, live.swap]).toEqual(['sleep', 'pyjamas', undefined])
  const busy = begin(at('command', [0, 1]))
  busy.day = dayAt(on(2027, 1225))
  dress(busy)
  const { minis, salt } = busy.look ?? {}
  busy.day = dayAt(on(2027, 1231))
  for (let i = 0; i < 20; i++) dress(busy, true)
  expect([busy.look?.minis, busy.look?.salt]).toEqual([minis, salt])
})

test('his sleeve goes up with his arm when he waves at a click', () => {
  const live = begin(at('idle'))
  live.look = { outfit: 'suit', snack: 'ice', minis: ['cap'], salt: 0, year: 2027 }
  const body = draw(live).find(([, , w, , color]) => w === 24 && color === CLAY) ?? [0, 0, 0, 0, '']
  press(live, 0, { type: 'down', button: 'left', x: 0, y: 0, fine: { x: (body[0] + 5) / PER_COLUMN, y: (body[1] + 2) / PER_ROW } } as never, () => draw(live))
  let highest = HEIGHT
  play(live, 60, now => {
    const arm = now.findLast(([, , w, h, color]) => w === 5 && h === 4 && color === CLAY)
    const sleeve = now.findLast(([, , w, h, color]) => w === 3 && h === 4 && color === '#3a4f78')
    expect(sleeve?.[1]).toBe(arm?.[1])
    highest = Math.min(highest, arm?.[1] ?? HEIGHT)
  })
  expect(highest).toBeLessThan(32)
})

test('he gets hungry only once the work goes on, has a free hand for it or chews gum, and it is all gone afterwards', MANY, () => {
  const look: Look = { snack: 'satay', minis: ['cap'], salt: 0, year: 2027 }
  for (let computer = 0; computer < COMPUTERS; computer++) {
    const live = begin(at('command', [], computer))
    live.look = look
    live.day = dayAt(on(2027, 720))
    live.dressedFor = live.day.key
    const eats = (parts: readonly Part[]): boolean => parts.some(([x, , , , color]) => x < 54 && (color === GUM || color === '#a8713f' || color === '#74492a'))
    let isEarly = false
    play(live, 300, parts => void (isEarly ||= eats(parts)))
    let isLate = false
    play(live, 900, parts => {
      isLate ||= eats(parts)
      expect(isInside(parts, WIDTH)).toBe(true)
    })
    expect([computer, isEarly, isLate]).toEqual([computer, false, true])
    hear(live, at('idle', [], computer))
    play(live, 90)
    live.look = look
    expect([computer, eats(draw(live)), live.load]).toEqual([computer, false, 0])
  }
  for (const snack of SNACKS) for (const computer of [0, 3]) for (let t = 0; t < 58; t++) expect([snack, isInside(frame('command', 20, computer, { act: 'command', t: 20 }, undefined, 0, undefined, false, { look: { ...look, snack }, snack: { by: 1, t } }), WIDTH)]).toEqual([snack, true])
})

test('each pastime for a festival starts and ends with him just standing there, and leaves nothing behind', MANY, () => {
  const standing = JSON.stringify(frame('idle', 0, 0))
  expect([new Set(PASTIMES.map(({ name }) => name)).size, PASTIMES.length >= 80]).toEqual([PASTIMES.length, true])
  PASTIMES.slice(IDLES.length).forEach(({ name, lasts }, i) => {
    const which = IDLES.length + i
    const passing = (t: number, into = 1): Part[] => frame('idle', 0, 0, undefined, undefined, 0, { which, t, into })
    expect([name, JSON.stringify(passing(0)) === standing, JSON.stringify(passing(lasts)) === standing, lasts <= 140]).toEqual([name, true, true, true])
    const seen = new Set<string>()
    for (let f = 0; f <= lasts * 3; f++) {
      const parts = passing(f / 3)
      if (seen.size <= 20) seen.add(JSON.stringify(parts))
      if (!isInside(parts, WIDTH) || parts.length >= 220) expect([name, f, parts.length]).toBe('inside and small')
    }
    expect([name, seen.size > 20]).toEqual([name, true])
    // Called away in the middle of it, he has put everything away in time.
    for (const part of [0.2, 0.5, 0.8]) expect([name, part, JSON.stringify(passing(lasts * part, 0)) === standing]).toEqual([name, part, true])
  })
})

test('every festival has something to do and something to wear, and only on its own days', MANY, () => {
  const days = new Set<Festival>()
  for (let day = 0; day < 365; day++) festivalsOn(new Date(2027, 0, 1 + day, 12)).forEach(name => days.add(name))
  for (const name of days) expect([name, PASTIMES.some(({ when }) => when?.includes(name) === true)]).toEqual([name, true])
  const seenOn = (monthDay: number): string[] => {
    const live = begin(at('idle'))
    live.day = dayAt(on(2027, monthDay, 12))
    dress(live)
    const seen = new Set<string>()
    for (let i = 0; i < 9000; i++) {
      live.since = 0
      tick(live)
      for (let j = 0; j < 3; j++) move(live, 0, false)
      if (live.idle !== undefined) seen.add(PASTIMES[live.idle.which]?.name ?? '')
    }
    return [...seen]
  }
  expect(seenOn(1224).includes('Decorates a Christmas tree')).toBe(true)
  expect(seenOn(720).some(name => PASTIMES.some(({ name: other, when }) => other === name && when !== undefined))).toBe(false)
  // On a day of remembrance nobody juggles.
  expect(seenOn(727).some(name => PASTIMES.some(({ name: other, isNew }) => other === name && isNew === true))).toBe(false)
})

test('each helper has a hat, and none is too big for its place or shows once it is down', MANY, () => {
  for (let id = 0; id < 56; id++) {
    const parts = frame('team', 60, 2, undefined, { helpers: [{ id, age: 60, place: 0 }], room: 1 })
    expect(parts.some(([x, y, , , color]) => x < HELPER_WIDTH && y < 37 && color === hatOf(id))).toBe(true)
  }
  const minis = [...new Set(looks().flatMap(look => look.minis))]
  expect(minis.length >= 38).toBe(true)
  minis.forEach(mini => {
    for (let salt = 0; salt < 13; salt++) {
      for (const [age, id] of [[60, 0], [141, 1], [300, 2], [301, 3], [340, 4]] as const) {
        const look: Look = { snack: 'ice', minis: [mini], salt, year: 2027 }
        const parts = frame('idle', 0, 0, undefined, { helpers: [{ id, age, place: 0 }], room: 1 }, 0, undefined, false, { look })
        expect([mini, isInside(parts, WIDTH + HELPER_WIDTH), isSharp(parts)]).toEqual([mini, true, true])
        const down = frame('idle', 0, 0, undefined, { helpers: [{ id, age, place: 0, drop: 19 }], room: 1 }, 0, undefined, false, { look })
        expect([mini, down.filter(([x]) => x < HELPER_WIDTH)]).toEqual([mini, []])
      }
    }
  })
})

test('a full house in full dress stays light enough to draw', MANY, () => {
  looks().forEach((look, n) => {
    const helpers = Array.from({ length: MOST_HELPERS }, (_, i) => ({ id: n + i, age: 160 + i * 31, place: i }))
    const parts = frame('team', 24, n % COMPUTERS, undefined, { helpers, room: MOST_HELPERS }, 0, undefined, false, { look, snack: { by: 1, t: 40 } })
    expect([look.outfit, parts.length < 600, JSON.stringify(parts).length < 40000]).toEqual([look.outfit, true, true])
  })
  PASTIMES.forEach(({ lasts, name }, which) => {
    const helpers = Array.from({ length: MOST_HELPERS }, (_, i) => ({ id: i, age: 160 + i * 31, place: i }))
    const look: Look = { outfit: 'snowman', top: 'santa', face: 'year', snack: 'ice', minis: ['antlers', 'lion', 'santa'], salt: 1, year: 2027 }
    for (const part of [0.3, 0.5, 0.7]) expect([name, frame('idle', 0, 0, undefined, { helpers, room: MOST_HELPERS }, 0, { which, t: lasts * part }, false, { look }).length < 600]).toEqual([name, true])
  })
})

test('no pastime ever jumps: from one frame to the next only a little moves', MANY, () => {
  const inks = new Map<string, number>()
  // In whole pixels, and a pair of frames out of every six.
  const gridOf = (parts: readonly Part[]): Uint8Array => {
    const grid = new Uint8Array(WIDTH * HEIGHT)
    for (const [x, y, w, h, color] of parts) {
      const ink = inks.get(color) ?? inks.size + 1
      inks.set(color, ink)
      for (let j = Math.round(y); j < Math.min(HEIGHT, Math.round(y + h)); j++) grid.fill(ink, j * WIDTH + Math.round(x), j * WIDTH + Math.round(x + w))
    }
    return grid
  }
  PASTIMES.slice(IDLES.length).forEach(({ name, lasts }, i) => {
    const at = (f: number): Uint8Array => gridOf(frame('idle', 0, 0, undefined, undefined, 0, { which: IDLES.length + i, t: f / 3 }))
    for (let f = i % 6; f < lasts * 3; f += 6) {
      const [before, now] = [at(f), at(f + 1)]
      let jump = 0
      for (let k = 0; k < now.length; k++) if (now[k] !== before[k]) jump += 1
      if (jump > 300) expect([name, f, jump]).toBe('steady')
    }
  })
})
