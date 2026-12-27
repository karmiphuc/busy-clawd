import type { EngineInterface, On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import type { Doing } from '../types'
import { begin, betweenOf, CALM, dropOf, hear, idleOf, move, paceOf, takeDesks, tick, timeOf } from './motion'
import type { Live } from './motion'
import { LAP_WIDTH, WIDTH } from './pixels'
import { deliver } from './post'
import { register } from './register'
import { frame, HELPER_WIDTH } from './scenes'
import type { Part } from './scenes'

// How little he has to do for it, and what still runs in the background.

const at = (act: Doing['act'], more: Partial<Doing> = {}): Doing => ({ act, task: 'command', computer: 0, helpers: [], born: 9, ...more })
const draw = (live: Live, room: number): Part[] =>
  frame(live.scene, timeOf(live), live.computer, live.shown, { helpers: live.helpers, room }, dropOf(live), idleOf(live), false, betweenOf(live))
const play = (live: Live, room: number, tenths: number): void => {
  for (let i = 1; i <= tenths * 3; i++) {
    if (i % 3 === 0) tick(live, false)
    move(live, room, false)
  }
}

test('the app is only woken often while someone is on the move', () => {
  const live = begin(at('command', { helpers: [0, 1] }))
  play(live, 5, 20)
  const pace = (isGreeting = false, isUnseen = false): number => paceOf(live, 5, isGreeting, isUnseen)
  expect(pace()).toBeGreaterThanOrEqual(CALM)
  expect(pace(false, true)).toBeGreaterThan(pace())
  // A click is answered at once.
  expect([pace(true), pace(true, true)]).toEqual([1, 1])
  // So is an agent that comes or goes, or something else to do.
  hear(live, at('command', { helpers: [0, 1, 2] }))
  expect(pace()).toBe(1)
  play(live, 5, 20)
  expect(pace()).toBeGreaterThanOrEqual(CALM)
  hear(live, at('command', { helpers: [0, 2] }))
  expect(pace()).toBe(1)
  play(live, 5, 30)
  hear(live, at('reply', { helpers: [0, 2] }))
  expect(pace()).toBe(1)
  play(live, 5, 40)
  expect(pace()).toBeGreaterThanOrEqual(CALM)
  // One there is no room for keeps nobody busy.
  const alone = begin(at('command'))
  hear(alone, at('command', { helpers: [0] }))
  play(alone, 0, 30)
  expect(paceOf(alone, 0, false, false)).toBeGreaterThanOrEqual(CALM)
})

test('a helper drawn from what was kept looks just as it did when it was drawn anew', () => {
  for (const look of [{}, { hat: 'santa', clothes: 'suit' }, { clothes: 'aodai', hat: 'conical' }, { hat: 'cowboy', accessory: 'wings' }]) {
    for (let age = 0; age < 60; age++) {
      const crew = (wears: object, id = 1) => ({ helpers: [{ id, age, place: 0, wears }], room: 1 })
      const kept = frame('idle', 0, 0, undefined, crew(look))
      // Something new to wear, though it looks the same, has nothing kept for it.
      expect(kept).toEqual(frame('idle', 0, 0, undefined, crew({ ...look })))
      expect(frame('idle', 0, 0, undefined, crew(look))).toEqual(kept)
    }
  }
})

test('a job in the background shows beside him while he works, moves up for a helper, and ends with a tick', () => {
  const screens = (parts: readonly Part[]): number[] => parts.filter(([, , w, , color]) => w === 19 && color === '#0c0c0c').map(([x]) => x)
  const live = begin(at('command', { shell: 'running' }))
  play(live, 3, 20)
  const [first = -1, ...more] = screens(draw(live, 3))
  expect(more).toEqual([])
  expect(first > 2 * HELPER_WIDTH && first < 3 * HELPER_WIDTH).toBe(true)
  hear(live, at('command', { shell: 'running', helpers: [0] }))
  play(live, 3, 30)
  expect(screens(draw(live, 3))).toEqual([first - HELPER_WIDTH])
  // The window has just been made smaller, and nothing sticks out of it.
  expect(draw(live, 1).every(([x]) => x >= 0)).toBe(true)
  // No more room for it.
  hear(live, at('command', { shell: 'running', helpers: [0, 1, 2] }))
  play(live, 3, 30)
  expect(screens(draw(live, 3))).toEqual([])
  hear(live, at('command', { shell: 'running' }))
  play(live, 3, 40)
  expect(screens(draw(live, 3))).toEqual([first])
  // It says how it went, and then it is gone.
  hear(live, at('command', { shell: 'completed' }))
  play(live, 3, 5)
  expect(draw(live, 3).some(([x, , , , color]) => x < 3 * HELPER_WIDTH && color === '#5fd38a')).toBe(true)
  play(live, 3, 20)
  expect(screens(draw(live, 3))).toEqual([])
})

test('in a narrow window nobody has a desk: two helpers fit into his own space, and he moves over for them and back', () => {
  const live = begin(at('command', { computer: 4 }))
  takeDesks(live, 0)
  play(live, 2, 20)
  const bodies = (parts: readonly Part[]): number => parts.filter(([, , w, , color]) => w === 12 && color === '#d97757').length
  const hisLeft = (parts: readonly Part[]): number => Math.min(...parts.filter(([, , w, , color]) => w === 24 && color === '#d97757').map(([x]) => x))
  const alone = hisLeft(draw(live, 2))
  hear(live, at('command', { computer: 4, helpers: [0, 1] }))
  let last = alone
  for (let i = 1; i <= 90; i++) {
    if (i % 3 === 0) tick(live, false)
    move(live, 2, false)
    const now = draw(live, 2)
    expect(now.every(([x, y, w, h]) => x >= 0 && x + w <= WIDTH && y >= 0 && y + h <= 48)).toBe(true)
    // He shuffles, and never leaps.
    expect(Math.abs(hisLeft(now) - last)).toBeLessThanOrEqual(3)
    last = hisLeft(now)
  }
  expect([bodies(draw(live, 2)) >= 2, last > alone + 30]).toEqual([true, true])
  hear(live, at('command', { computer: 4 }))
  play(live, 2, 40)
  expect(hisLeft(draw(live, 2))).toBe(alone)
  // Nothing he does on his feet later is squeezed: he has gone back before it starts.
  hear(live, at('command', { computer: 4, helpers: [2], shell: 'running' }))
  play(live, 2, 30)
  hear(live, at('idle', { computer: 4 }))
  for (let i = 1; i < 900; i++) {
    if (i % 3 === 0) tick(live, true)
    move(live, 2, false)
    if (live.idle !== undefined || live.leftOn !== undefined) expect(live.lap?.shift).toBe(0)
  }
})

test('there a message is a letter on his laptop for a while, and nothing waits for it', () => {
  const live = begin(at('reply', { computer: 4, helpers: [0] }))
  takeDesks(live, LAP_WIDTH)
  const run = (tenths: number): void => {
    for (let i = 1; i <= tenths * 3; i++) {
      if (i % 3 === 0) tick(live, false)
      deliver(live, 3, false)
      move(live, 3, false)
    }
  }
  run(20)
  hear(live, at('reply', { computer: 4, helpers: [0], mail: [{ id: 1, way: 'out', to: 0 }] }))
  run(2)
  expect([live.lettered !== undefined, live.show, live.planes.length, live.helpers[0]?.reads?.how]).toEqual([true, undefined, 0, 'nod'])
  run(40)
  expect([live.lettered, live.helpers[0]?.reads]).toEqual([undefined, undefined])
  // Given his desk back in the middle of one, he takes up what comes next as ever.
  takeDesks(live, undefined)
  hear(live, at('reply', { computer: 4, helpers: [0], mail: [{ id: 1, way: 'out', to: 0 }, { id: 2, way: 'out', to: 0 }] }))
  let hasPlayed = false
  for (let i = 0; i < 40; i++) {
    run(1)
    hasPlayed ||= live.show !== undefined || live.planes.length > 0
  }
  expect([hasPlayed, live.lettered]).toEqual([true, undefined])
})

type Hook = ($: EngineInterface, e: object, next: (e: object) => unknown) => unknown
/** His hooks one by one, with just enough of an engine around them. */
const alone = () => {
  const hooks = new Map<string, Hook>()
  register(((event: string, ...rest: unknown[]) => void hooks.set(event, rest.at(-1) as Hook)) as unknown as On, {} as never)
  const kept = new Map<string, { value: unknown; version: number }>()
  const $ = {
    state: {
      get: async ({ key }: { key: string }) => kept.get(key) ?? { value: undefined, version: 0 },
      set: async ({ key }: { key: string }, value: unknown) => {
        const version = (kept.get(key)?.version ?? 0) + 1
        kept.set(key, { value, version })
        return { isSet: true, version }
      },
    },
    clock: { now: async () => 1_000_000, after: () => ({ cancel: () => undefined }) },
    agent: { list: async () => [] },
    store: { get: async () => undefined, set: async () => undefined },
  } as unknown as EngineInterface
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 300; i++) await Promise.resolve()
  }

  return {
    crew: () => kept.get('crew')?.value as Doing | undefined,
    writes: () => kept.get('crew')?.version ?? 0,
    call: async (event: string, e: object, answer: object = {}): Promise<unknown> => {
      const done = await hooks.get(event)?.($, e, async () => answer)
      await settle()
      return done
    },
    steps: async (e: object, pieces: readonly object[]): Promise<object[]> => {
      const seen: object[] = []
      const beneath = async function* () {
        yield* pieces
      }
      for await (const piece of hooks.get('turn.step')?.($, e, beneath) as AsyncIterable<object>) {
        seen.push(piece)
        await settle()
      }
      return seen
    },
  }
}

/** The note that says how a job in the background ended. */
const over = (call: ReturnType<typeof alone>['call'], id: string, status = 'completed'): Promise<unknown> =>
  call('prompt.submit', { text: `<task-notification>\n<task-id>${id}</task-id>\n<status>${status}</status>\n</task-notification>`, origin: { kind: 'task-notification' } })

test('an agent that was at work before he could see it start has its mini, and so does one no list has', async () => {
  const { call, steps, crew } = alone()
  await call('session.load', { door: 'clear' })
  await call('turn.start', { turnId: 't1', text: '' })
  const before = crew()?.helpers.length ?? 0
  const pieces = [{ kind: 'text', index: 0, text: 'a' }, { kind: 'text', index: 0, text: 'b' }]
  // What it writes is passed on as it was.
  expect(await steps({ turnId: 'w1', index: 0, agentId: 'w1' }, pieces)).toEqual(pieces)
  await call('tool.call', { tool: 'Bash', tool_use_id: 'u1', agentId: 'w2' }, { result: {} })
  expect(crew()?.helpers.length).toBe(before + 2)
  for (const id of ['w1', 'w2']) await call('turn.complete', { turnId: id, agentId: id, reason: 'answer', answer: '' })
  // One whose end nobody reports is gone once the list has only commands left.
  await call('tool.call', { tool: 'Bash', tool_use_id: 'u3', agentId: 'w3' }, { result: {} })
  expect(crew()?.helpers.length).toBe(before + 1)
  await call('classic.Stop', { background_tasks: [{ id: 'w', type: 'workflow', status: 'running' }] })
  expect(crew()?.helpers.length).toBe(before + 1)
  await call('classic.Stop', { background_tasks: [{ id: 'b', type: 'shell', status: 'running' }] })
  expect(crew()?.helpers.length).toBe(before)
  await over(call, 'w')
  await over(call, 'b')
  // Anything late from one that is done doesn't bring it back.
  await call('tool.call', { tool: 'Bash', tool_use_id: 'u2', agentId: 'w2' }, { result: {} })
  expect(crew()?.helpers.length).toBe(before)
})

test('a workflow counts as running in the background until it is over, and so does what an agent leaves running', async () => {
  const { call, crew } = alone()
  await call('session.load', { door: 'clear' })
  await call('turn.start', { turnId: 't1', text: '' })
  const launched = { result: { status: 'async_launched', taskId: 'w1', runId: 'wf_1' } }
  expect(await call('tool.call', { tool: 'Workflow', tool_use_id: 'u1' }, launched)).toEqual(launched)
  expect(crew()?.shell).toBe('running')
  await over(call, 'w1')
  expect(crew()?.shell).toBe('completed')
  // One he only finds on the list, such as after a reload. Agents there have a mini instead.
  await call('classic.Stop', { background_tasks: [{ id: 'w2', type: 'workflow', status: 'running' }, { id: 'a', type: 'subagent', status: 'running' }] })
  expect(crew()?.shell).toBe('running')
  await over(call, 'w2', 'failed')
  expect(crew()?.shell).toBe('failed')
  await call('tool.call', { tool: 'Bash', tool_use_id: 'u2', agentId: 'b' }, { result: { backgroundTaskId: 'b1' } })
  expect(crew()?.shell).toBe('running')
})

test('a long answer is news to him once, not with every piece of it', async () => {
  const { call, steps, crew, writes } = alone()
  await call('session.load', { door: 'clear' })
  await call('turn.start', { turnId: 't1', text: '' })
  await steps({ turnId: 't1', index: 0 }, [{ kind: 'text', index: 0, text: 'a' }])
  const before = writes()
  await steps({ turnId: 't1', index: 0 }, Array.from({ length: 200 }, () => ({ kind: 'text', index: 0, text: 'a' })))
  expect([crew()?.act, writes() - before <= 2]).toEqual(['reply', true])
})
