import { expect, test } from 'claude-code/testing'

import type { Doing, Everyone } from '../types'
import { dayAt, dressFor, outfitAt, together } from './auto'
import { greet, step } from './clicks'
import { festivalsOn, isQuiet, MOVING } from './festivals'
import type { Festival } from './festivals'
import { IDLES } from './idles'
import { feel, newMood, nibbles, pastimeFor, picks, snackOf } from './moods'
import type { Mood } from './moods'
import { begin, betweenOf, dropOf, hear, idleOf, move, tick, timeOf } from './motion'
import type { Live } from './motion'
import { CALM, PASTIMES } from './parties'
import { deliver } from './post'
import { frame, HEIGHT, HELPER_WIDTH, MOST_HELPERS, WIDTH } from './scenes'
import type { Part } from './scenes'
import { SIGNS, widthOf } from './signs'
import { everyoneFrom, isSameEveryone, isSameLook, NOBODY } from './wardrobe'

const MANY = { timeoutMs: 60_000 }
const on = (year: number, monthDay: number, hour = 20): Date => new Date(year, Math.floor(monthDay / 100) - 1, monthDay % 100, hour)
/** Luck that is the same every time. */
const luck = (seed: number): (() => number) => {
  let a = seed * 7919
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const isInside = (parts: readonly Part[], width: number): boolean => parts.every(([x, y, w, h]) => x >= 0 && y >= 0 && x + w <= width && y + h <= HEIGHT)
const doing = (act: Doing['act'], more: Partial<Doing> = {}): Doing => ({ act, task: 'reply', computer: 0, helpers: [], born: 9, ...more })
type Actor = { live: Live; mood: Mood; now: Date; parts: () => Part[]; run: (frames: number, see?: (parts: Part[]) => void) => void }
/** Him as his view plays him, by a clock that is set by hand. */
const actor = (from: Doing, now: Date, { picked = NOBODY, room = 0, isAuto = true } = {}): Actor => {
  const live = begin(from, picked)
  const mood = newMood(picked)
  picks(live, mood, picked, isAuto, now)
  live.outfit = live.wants.him
  live.helpers.forEach(helper => void (helper.wears = live.wants.minis[helper.look] ?? {}))
  const parts = (): Part[] => {
    greet(live, false)
    return frame(live.scene, timeOf(live), live.computer, live.shown, { helpers: live.helpers, room }, dropOf(live), idleOf(live), false, { ...betweenOf(live), ...snackOf(mood) })
  }
  const its: Actor = {
    live,
    mood,
    now,
    parts,
    run: (frames, see) => {
      for (let i = 1; i <= frames; i++) {
        if (i % 3 === 0) {
          feel(live, mood, false, () => its.now)
          tick(live)
        }
        deliver(live, room, false)
        move(live, room, false)
        step(live, false)
        nibbles(live, mood, false)
        see?.(parts())
      }
    },
  }
  return its
}
const TEST_DAY = on(2027, 720, 20)

test('he wears a suit in working hours, pyjamas late at night, and what he likes the rest of the time', () => {
  // 21 December 2026 was a Monday.
  const wears = (day: number, hour: number, minute = 0): string | undefined => outfitAt(new Date(2026, 11, day, hour, minute))
  for (const day of [21, 22, 23, 24, 25]) expect([wears(day, 8, 59), wears(day, 9), wears(day, 17, 59), wears(day, 18)]).toEqual([undefined, 'suit', 'suit', undefined])
  for (const day of [26, 27]) expect([wears(day, 9), wears(day, 13), wears(day, 17)]).toEqual([undefined, undefined, undefined])
  for (const day of [21, 26, 27]) expect([wears(day, 21, 59), wears(day, 22), wears(day, 0), wears(day, 6, 59), wears(day, 7)]).toEqual([undefined, 'pyjamas', 'pyjamas', 'pyjamas', undefined])
  for (let i = 0; i < 40; i++) {
    // Now and then they are all out on the road.
    expect(['suit', 'rider']).toContain(dressFor(dayAt(on(2027, 720, 11)), luck(i)).him.clothes)
    expect(dressFor(dayAt(on(2027, 720, 23)), luck(i)).him.clothes).toBe('pyjamas')
  }
})

test('every public holiday of 2027 in Vietnam, Singapore, Malaysia and China is kept on its own day', () => {
  const HOLIDAYS: Readonly<Record<string, readonly (readonly [number, Festival])[]>> = {
    Vietnam: [[101, 'newyear'], [204, 'tet'], [206, 'tet'], [210, 'tet'], [416, 'hung'], [430, 'reunification'], [501, 'labour'], [727, 'martyrs'], [902, 'vnday'], [1124, 'culture']],
    Singapore: [[101, 'newyear'], [206, 'cny'], [207, 'cny'], [310, 'raya'], [326, 'goodfriday'], [501, 'labour'], [517, 'haji'], [520, 'vesak'], [809, 'sgday'], [1028, 'deepavali'], [1225, 'xmas']],
    Malaysia: [[206, 'cny'], [207, 'cny'], [310, 'raya'], [311, 'raya'], [501, 'labour'], [517, 'haji'], [520, 'vesak'], [606, 'muharram'], [607, 'agong'], [815, 'maulid'], [831, 'merdeka'], [916, 'malaysiaday'], [1028, 'deepavali'], [1225, 'xmas']],
    China: [[101, 'newyear'], [205, 'cny'], [213, 'cny'], [405, 'qingming'], [501, 'labour'], [609, 'dragonboat'], [915, 'moon'], [1001, 'cnday'], [1007, 'cnday']],
  }
  for (const [country, days] of Object.entries(HOLIDAYS)) for (const [day, name] of days) expect([country, day, name, festivalsOn(on(2027, day)).includes(name)]).toEqual([country, day, name, true])
  expect([festivalsOn(on(2027, 107)), festivalsOn(on(2027, 108)), festivalsOn(on(2026, 1231))]).toEqual([['newyear'], [], ['eve']])
  expect([festivalsOn(on(2027, 328)), festivalsOn(on(2027, 220)), festivalsOn(on(2030, 131)).includes('cny'), festivalsOn(on(2030, 131)).includes('tet')]).toEqual([['easter'], ['cny', 'lanterns'], false, true])
  // In 2028 the Hung Kings' day is also Qingming, and neither is lost.
  expect(festivalsOn(on(2028, 404))).toEqual(['qingming', 'hung'])
  for (const year of Object.keys(MOVING).map(Number)) expect(isQuiet(festivalsOn(on(year, MOVING[year]?.goodfriday ?? 0)))).toBe(true)
  expect([festivalsOn(on(2040, 1225)), festivalsOn(on(2040, 206))]).toEqual([['xmas'], []])
})

test('whatever they choose there is to wear, on every day of the year, and there is plenty of it', MANY, () => {
  const looks = new Set<string>()
  for (let day = 0; day < 365; day++) {
    for (const hour of [3, 11, 20]) {
      const now = new Date(2027, 0, 1 + day, hour)
      for (let i = 0; i < 4; i++) {
        const everyone = dressFor(dayAt(now), luck(day * 97 + hour + i), 2027)
        if (!isSameEveryone(everyoneFrom(everyone), everyone)) expect([now.toString(), everyone]).toBe('all there is')
        looks.add(JSON.stringify(everyone.him))
      }
    }
  }
  expect(looks.size >= 60).toBe(true)
})

test('all through the first week of the year he has the year on his head, and four minis in a row spell it', () => {
  for (let day = 101; day <= 107; day++) {
    for (const hour of [3, 11, 20]) {
      const { him, minis } = dressFor(dayAt(on(2027, day, hour)), luck(day + hour), 2027)
      expect([him.hat, him.accessory, minis.slice(0, 4).map(({ hat }) => hat)]).toEqual(['year', 'partySpecs', ['number7', 'number2', 'number0', 'number2']])
    }
  }
})

test('whoever was dressed in the wardrobe keeps that on, and only the others choose', () => {
  const picked: Everyone = { him: { hat: 'crown' }, minis: [{}, { hat: 'frog' }, {}, {}, {}] }
  const { live, mood, run } = actor(doing('idle'), on(2027, 1225, 12), { picked })
  run(60)
  expect([live.outfit, live.wants.minis[1]]).toEqual([{ hat: 'crown' }, { hat: 'frog' }])
  expect(live.wants.minis.filter((_, i) => i !== 1).every(look => !isSameLook(look, {}))).toBe(true)
  // Undressed he chooses again, and told not to he wears nothing.
  picks(live, mood, NOBODY, true, on(2027, 1225, 12))
  run(60)
  expect(live.outfit).toEqual(mood.own?.him ?? 'nothing')
  picks(live, mood, NOBODY, false)
  run(60)
  expect([live.outfit, live.wants]).toEqual([{}, NOBODY])
  expect(together(picked, undefined)).toBe(picked)
})

test('as the hour or the day changes he changes, never in sight, and picks up what he was at', MANY, () => {
  for (const act of ['idle', 'command', 'reply', 'compact', 'pause'] as const) {
    const it = actor(doing(act, { helpers: [0, 1] }), new Date(2027, 6, 20, 17, 59), { room: 2 })
    it.run(120)
    const before = it.live.outfit
    it.now = new Date(2027, 6, 20, 22, 0)
    let last = before
    let wasUp = true
    it.run(900, parts => {
      const isUp = parts.some(([x, , w, , color]) => x >= 2 * HELPER_WIDTH && w === 24 && color === '#d97757')
      if (!isSameLook(it.live.outfit, last)) expect([act, isUp && wasUp]).toEqual([act, false])
      last = it.live.outfit
      wasUp = isUp
    })
    expect([act, before.clothes === 'suit' || before.clothes === 'rider', it.live.outfit.clothes, it.live.doing.act]).toEqual([act, true, 'pyjamas', act])
  }
})

test('changing for fun does not keep him from falling asleep after five quiet minutes', MANY, () => {
  for (let n = 0; n < 4; n++) {
    for (const now of [TEST_DAY, on(2027, 1225, 12)]) {
      const { live, run } = actor(doing('idle'), now)
      run(3 * 3300)
      expect([n, live.scene]).toEqual([n, 'sleep'])
    }
  }
})

test('he gets hungry only once the work goes on, his snack comes and goes a little at a time, and a message comes first', () => {
  for (const computer of [0, 1, 2, 3, 4]) {
    const it = actor(doing('command', { computer }), TEST_DAY)
    it.mood.isHungry = true
    it.run(3 * 190)
    expect([computer, it.mood.by]).toEqual([computer, 0])
    let last = 0
    let highest = 0
    const see = (parts: Part[]): void => {
      expect(Math.abs(it.mood.by - last) <= 0.1).toBe(true)
      last = it.mood.by
      highest = Math.max(highest, last)
      expect(isInside(parts, WIDTH)).toBe(true)
    }
    it.run(900, see)
    expect([computer, highest]).toEqual([computer, 1])
    hear(it.live, doing('command', { computer, mail: [{ id: 1, way: 'in' }] }))
    let least = 1
    it.run(60, parts => {
      see(parts)
      least = Math.min(least, last)
    })
    expect([computer, least]).toEqual([computer, 0])
    hear(it.live, doing('idle', { computer }))
    it.run(120, see)
    expect([computer, it.mood.by, it.mood.load]).toEqual([computer, 0, 0])
  }
})

test('days of remembrance are quiet: a flower at most, nothing to eat, and nothing silly to do', MANY, () => {
  for (const day of [326, 405, 727]) {
    for (const hour of [3, 11, 20]) {
      for (let i = 0; i < 20; i++) {
        const { him, minis } = dressFor(dayAt(on(2027, day, hour)), luck(i))
        for (const { hat, clothes, accessory } of [him, ...minis]) expect([[undefined, 'lily'].includes(hat), [undefined, 'suit', 'pyjamas'].includes(clothes), accessory]).toEqual([true, true, undefined])
      }
    }
    const it = actor(doing('command'), on(2027, day, 11))
    it.run(3000)
    expect([day, it.mood.isHungry, it.mood.by, snackOf(it.mood)]).toEqual([day, false, 0, { isPeckish: false }])
    const seen = new Set(Array.from({ length: 400 }, () => PASTIMES[pastimeFor(it.mood, []) ?? -1]?.name ?? ''))
    const allowed = [...CALM, 'Lights a candle', ...(day === 405 ? ['Flies a kite'] : [])]
    expect([day, [...seen].filter(name => !allowed.includes(name)), seen.has('Lights a candle')]).toEqual([day, [], true])
  }
  // What he had on the evening before is gone as it begins.
  const it = actor(doing('idle'), new Date(2027, 6, 26, 23, 59))
  it.run(30)
  it.now = new Date(2027, 6, 27, 0, 0)
  it.run(400)
  expect([it.live.outfit.clothes, [undefined, 'lily'].includes(it.live.outfit.hat), it.live.outfit.accessory]).toEqual(['pyjamas', true, undefined])
})

test('every festival has something to do, on its own days only, and what is calm is there', () => {
  const days = new Map<Festival, Date>()
  for (let day = 0; day < 365; day++) {
    const now = new Date(2027, 0, 1 + day, 12)
    festivalsOn(now).forEach(name => days.set(name, now))
  }
  for (const [name, now] of days) {
    const mood = { ...newMood(NOBODY), day: dayAt(now) }
    const seen = Array.from({ length: 300 }, (_, i) => PASTIMES[pastimeFor(mood, [], luck(i)) ?? -1])
    expect([name, seen.some(one => one?.when?.includes(name) === true), seen.every(one => one?.when === undefined || one.when.some(other => mood.day.festivals.includes(other)))]).toEqual([name, true, true])
  }
  expect(CALM.filter(name => !IDLES.some(one => one.name === name))).toEqual([])
  expect(pastimeFor(newMood(NOBODY), [])).toBe(undefined)
})

const partiesIn = (look: Everyone['him']) => (which: number, t: number, into = 1): Part[] => frame('idle', 0, 0, undefined, undefined, 0, { which, t, into }, false, { outfit: look, cap: 0 })
test('each new pastime starts and ends with him just standing there, puts everything away in time, and never leaps', MANY, () => {
  const bare = partiesIn({})
  const standing = JSON.stringify(frame('idle', 0, 0))
  expect(new Set(PASTIMES.map(({ name }) => name)).size).toBe(PASTIMES.length)
  const inks = new Map<string, number>()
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
    const which = IDLES.length + i
    expect([name, JSON.stringify(bare(which, 0)) === standing, JSON.stringify(bare(which, lasts)) === standing, lasts <= 140]).toEqual([name, true, true, true])
    for (const part of [0.2, 0.5, 0.8]) expect([name, part, JSON.stringify(bare(which, lasts * part, 0)) === standing]).toEqual([name, part, true])
    for (let f = i % 6; f < lasts * 3; f += 6) {
      const [before, now] = [bare(which, f / 3), bare(which, (f + 1) / 3)]
      if (!isInside(now, WIDTH) || now.length >= 220) expect([name, f, now.length]).toBe('inside and small')
      const [a, b] = [gridOf(before), gridOf(now)]
      let jump = 0
      for (let k = 0; k < b.length; k++) if (a[k] !== b[k]) jump += 1
      // Every letter of a sign has edges, so that much changes when it only goes up by one of his pixels.
      if (jump > (name.startsWith('Puts up a sign') ? 420 : 300)) expect([name, f, jump]).toBe('steady')
    }
  })
})

test('every sign fits on its board, only says what can be written, and one for bedtime only comes late', () => {
  for (const { pages } of SIGNS) for (const page of pages) for (const line of page ?? []) expect([line, widthOf(line) <= 39, /^[A-Z0-9 !?'.,#+*:&<-]+$/.test(line), (page?.length ?? 0) <= 3]).toEqual([line, true, true, true])
  const seen = (hour: number): (string | undefined)[] => Array.from({ length: 900 }, (_, i) => PASTIMES[pastimeFor({ ...newMood(NOBODY), day: dayAt(new Date(2027, 6, 21, hour)) }, [], luck(i)) ?? -1]?.name)
  const isSign = (name?: string): boolean => name?.startsWith('Puts up a sign') === true
  const [day, night] = [seen(20), seen(23)]
  expect([day.filter(isSign).length > 150, day.filter(isSign).length < 400]).toEqual([true, true])
  expect([day.some(name => name?.includes('GO TO BED')), night.some(name => name?.includes('GO TO BED'))]).toEqual([false, true])
  // On a quiet day there is nothing to joke about.
  expect(Array.from({ length: 300 }, (_, i) => PASTIMES[pastimeFor({ ...newMood(NOBODY), day: dayAt(new Date(2027, 6, 27, 20)) }, [], luck(i)) ?? -1]?.name).some(isSign)).toBe(false)
})

test('a festival in full dress, with a full house, stays inside and light enough to draw', MANY, () => {
  for (let day = 0; day < 365; day += 3) {
    const now = new Date(2027, 0, 1 + day, 20)
    const it = actor(doing('team', { helpers: [0, 1, 2, 3, 4], computer: day % 5 }), now, { room: MOST_HELPERS })
    it.mood.isHungry = true
    it.run(20)
    it.live.helpers.forEach((helper, i) => void (helper.age = 150 + i * 41))
    it.mood.load = 260
    it.mood.by = 1
    const parts = it.parts()
    expect([day, isInside(parts, WIDTH + MOST_HELPERS * HELPER_WIDTH), parts.length < 900, JSON.stringify(parts).length < 40000]).toEqual([day, true, true, true])
  }
})
