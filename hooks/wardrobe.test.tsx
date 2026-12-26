import { expect, test } from 'claude-code/testing'

import type { Doing } from '../types'
import { greet, press, step } from './clicks'
import { IDLES } from './idles'
import { begin, betweenOf, dropOf, hear, idleOf, move, tick, timeOf } from './motion'
import type { Live } from './motion'
import { COMPUTERS, frame, HEIGHT, HELPER_WIDTH, MOST_HELPERS, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import type { Part } from './scenes'
import { hatOf, outfitAt } from './wardrobe'
import type { Outfit } from './wardrobe'

const [CLAY, NAVY, SKY] = ['#d97757', '#3a4f78', '#a9cdf5'] as const
const MANY = { timeoutMs: 30_000 }
const OUTFITS = ['suit', 'pyjamas'] as const
const wears = (parts: readonly Part[]): Outfit | undefined => (parts.some(([, , , , color]) => color === NAVY) ? 'suit' : parts.some(([, , , , color]) => color === SKY) ? 'pyjamas' : undefined)
const isInside = (parts: readonly Part[], width: number): boolean => parts.every(([x, y, w, h]) => x >= 0 && y >= 0 && x + w <= width && y + h <= HEIGHT)
const at = (act: Doing['act'], helpers: number[] = []): Doing => ({ act, task: 'reply', computer: 2, helpers, born: 9 })
const draw = (live: Live, room = 0): Part[] => {
  greet(live, false)
  return frame(live.scene, timeOf(live), live.computer, live.shown, { helpers: live.helpers, room }, dropOf(live), idleOf(live), false, betweenOf(live))
}
const play = (live: Live, frames: number, see?: (parts: Part[]) => void): void => {
  for (let i = 1; i <= frames; i++) {
    if (i % 3 === 0) tick(live, false)
    move(live, 0, false)
    step(live, false)
    see?.(draw(live))
  }
}

test('he wears a suit in working hours, pyjamas late at night, and nothing the rest of the time', () => {
  // 21 December 2026 was a Monday.
  const on = (day: number, hour: number, minute = 0): Outfit | undefined => outfitAt(new Date(2026, 11, day, hour, minute))
  for (const day of [21, 22, 23, 24, 25]) {
    expect([on(day, 8, 59), on(day, 9), on(day, 17, 59), on(day, 18)]).toEqual([undefined, 'suit', 'suit', undefined])
  }
  for (const day of [26, 27]) expect([on(day, 9), on(day, 13), on(day, 17)]).toEqual([undefined, undefined, undefined])
  for (const day of [21, 26, 27]) expect([on(day, 21, 59), on(day, 22), on(day, 0), on(day, 6, 59), on(day, 7)]).toEqual([undefined, 'pyjamas', 'pyjamas', 'pyjamas', undefined])
})

test('his clothes fit him whatever he does, and only add to what he was', MANY, () => {
  for (const outfit of OUTFITS) {
    const check = (...[scene, t, computer, shown, idle]: [Doing['act'] | 'sleep', number, number, Parameters<typeof frame>[3], Parameters<typeof frame>[6]]): void => {
      const bare = frame(scene, t, computer, shown, undefined, 0, idle)
      const dressed = frame(scene, t, computer, shown, undefined, 0, idle, false, { outfit })
      expect(isInside(dressed, WIDTH)).toBe(true)
      const left = dressed.map(part => JSON.stringify(part))
      let from = 0
      for (const part of bare) {
        const i = left.indexOf(JSON.stringify(part), from)
        expect(i).toBeGreaterThanOrEqual(from)
        from = i + 1
      }
    }
    for (let computer = 0; computer < COMPUTERS; computer++) for (let t = 0; t < 60; t++) check('command', t, computer, { act: 'command', t }, undefined)
    for (const scene of ['ponder', 'done', 'sleep', 'spent', 'compact'] as const) for (let t = 0; t < 60; t++) check(scene, t, 0, undefined, undefined)
    IDLES.forEach(({ lasts }, which) => {
      for (let t = 0; t < lasts; t++) check('idle', 0, 0, undefined, { which, t })
    })
  }
})

test('he only changes out of sight, and soon if he has nothing to do', () => {
  for (const act of ['idle', 'command'] as const) {
    const live = begin(at(act))
    live.outfit = live.due = 'suit'
    play(live, 90)
    live.due = 'pyjamas'
    let last = wears(draw(live))
    let changes = 0
    const see = (parts: Part[]): void => {
      // There is nothing to see of him in the frame he changes in, so what he had on is as good as what he has.
      const now = parts.some(([, , w, , color]) => w === 24 && color === CLAY) ? wears(parts) : undefined
      if (last !== undefined && now !== undefined && now !== last) changes += 1
      last = now
    }
    play(live, 60, see)
    expect(live.outfit).toBe(act === 'idle' ? 'pyjamas' : 'suit')
    // At work he waits until he leaves his desk.
    if (act === 'command') {
      hear(live, at('done'))
      play(live, 120, see)
    }
    expect([changes, live.outfit]).toEqual([0, 'pyjamas'])
  }
})

test('asleep he changes too, and sleeps on', () => {
  const live = begin(at('idle'))
  live.scene = live.wanted = 'sleep'
  live.outfit = live.due = undefined
  play(live, 60)
  live.due = 'pyjamas'
  play(live, 60)
  expect([live.scene, live.outfit, live.swap]).toEqual(['sleep', 'pyjamas', undefined])
})

test('his sleeve goes up with his arm when he waves at a click', () => {
  const live = begin(at('idle'))
  live.outfit = live.due = 'suit'
  const parts = draw(live)
  const body = parts.find(([, , w, , color]) => w === 24 && color === CLAY) ?? [0, 0, 0, 0, '']
  press(live, 0, { type: 'down', button: 'left', x: 0, y: 0, fine: { x: (body[0] + 5) / PER_COLUMN, y: (body[1] + 2) / PER_ROW } } as never, () => draw(live))
  let highest = HEIGHT
  play(live, 60, now => {
    const arm = now.findLast(([, , w, h, color]) => w === 5 && h === 4 && color === CLAY)
    const sleeve = now.findLast(([, , w, h, color]) => w === 3 && h === 4 && color === NAVY)
    expect(sleeve?.[1]).toBe(arm?.[1])
    highest = Math.min(highest, arm?.[1] ?? HEIGHT)
  })
  expect(highest).toBeLessThan(32)
})

test('each helper has a hat in the color of its bar, and none is too big for its place', () => {
  for (let id = 0; id < 56; id++) {
    const parts = frame('team', 60, 2, undefined, { helpers: [{ id, age: 60, place: 0 }], room: 1 })
    expect(isInside(parts, WIDTH + HELPER_WIDTH)).toBe(true)
    expect(parts.some(([x, y, , , color]) => x < HELPER_WIDTH && y < 37 && color === hatOf(id))).toBe(true)
  }
  // Nothing of one shows once it is down.
  for (let id = 0; id < 7; id++) {
    const down = frame('idle', 0, 0, undefined, { helpers: [{ id, age: 60, place: 0, drop: 19 }], room: 1 })
    expect(down.filter(([x]) => x < HELPER_WIDTH)).toEqual([])
  }
})

test('a full house in full dress stays light enough to draw', MANY, () => {
  for (const outfit of OUTFITS) {
    for (let first = 0; first < 56; first++) {
      const helpers = Array.from({ length: MOST_HELPERS }, (_, i) => ({ id: first + i, age: 60, place: i }))
      const parts = frame('team', 24, 4, undefined, { helpers, room: MOST_HELPERS }, 0, undefined, false, { outfit })
      expect([parts.length < 600, JSON.stringify(parts).length < 40000]).toEqual([true, true])
    }
  }
})
