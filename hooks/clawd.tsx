import type { ClientModule } from 'claude-code'

import type { Doing, Everyone } from '../types'
import { greet, isGreeting, press, step, typing } from './clicks'
import { begin, betweenOf, dropOf, FRAME_MS, FRAMES_PER_TICK, CALM, hear, idleOf, move, paceOf, putsOffArriving, stillOf, takeDesks, tick, timekeeper, timeOf } from './motion'
import type { Live } from './motion'
import { deliver } from './post'
import { frame, HEIGHT, HELPER_WIDTH, JUMP, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import type { Part } from './scenes'
import { feel, newMood, nibbles, picks, snackOf } from './moods'
import type { Mood } from './moods'
import { everyoneFrom } from './wardrobe'

/** `lap` is how much wider the drawing is than he is when nobody has a desk. */
type Props = Doing & { room: number; lap?: number; everyone?: Everyone; arrives?: number; isAuto?: boolean }

const draw = (live: Live, mood: Mood, room: number, isStill: boolean): Part[] => {
  const shown = isStill && live.shown !== undefined ? { act: live.shown.act, t: 18 } : live.shown
  const helpers = isStill ? live.helpers.map(helper => ({ ...helper, age: 60, isBlinking: false, ...(helper.leaving !== undefined && { leaving: helper.cut === undefined ? JUMP : 3 }) })) : typing(live)
  greet(live, isStill)
  const between = { ...(isStill ? stillOf(live) : betweenOf(live)), ...snackOf(mood) }

  return frame(live.scene, isStill ? 18 : timeOf(live), live.computer, shown, { helpers, room }, dropOf(live), isStill ? undefined : idleOf(live), !isStill && live.lids.shut > 0, between)
}

/** Which of the five computers is a laptop he sits behind. */
const LAPTOP = 4
/** Each drawn Clawd's own progress, kept beside its surface because a surface's state is read-only. */
type Mine = { live: Live; mood: Mood; room: number; width: number; pace: () => void }
const lives = new WeakMap<object, Mine>()
/** How long nobody has to be looking, in milliseconds, before he is drawn less often: he may well be in sight beside another window. */
const UNSEEN_AFTER = 60_000

/** Whether nothing was drawn differently. Most pieces of a crew are the very same as before, and most changes come early. */
const isSame = (one: readonly Part[], other: readonly Part[] | undefined): boolean =>
  other !== undefined && one.length === other.length && one.every((part, i) => part === other[i] || part.every((value, j) => value === other[i]?.[j]))
/** Whether he only stands there by himself, so that nothing but a blink or other clothes could make any difference. */
const isStanding = ({ scene, idle, swap, arriving, helpers, leftOn, cap, show, planes, aloft }: Live): boolean =>
  scene === 'idle' && idle === undefined && swap === undefined && arriving === undefined && helpers.length === 0 && leftOn === undefined && cap === 0 && show === undefined && planes.length === 0 && aloft === 0

/** What was last drawn, and for how many helpers there was room then. */
type Drawn = { parts: Part[]; width: number; room: number }

const Clawd: ClientModule<Props, Drawn> = ({ room, lap, everyone: kept, arrives, isAuto = false, ...said }, surface) => {
  // On his lap it is always the same laptop.
  const doing = lap === undefined ? said : { ...said, computer: LAPTOP }
  const width = WIDTH + (lap ?? room * HELPER_WIDTH)
  const { Box } = surface.elements
  const everyone = everyoneFrom(kept)
  let mine = lives.get(surface)

  if (mine === undefined) {
    const fresh: Mine = { live: begin(doing, everyone, arrives), mood: newMood(everyone), room, width, pace: () => undefined }
    const { live, mood } = fresh
    takeDesks(live, lap)
    picks(live, mood, everyone, isAuto)
    // The first time he is simply dressed already, and so are his minis.
    live.outfit = live.wants.him
    live.helpers.forEach(helper => { helper.wears = live.wants.minis[helper.look] ?? helper.wears })
    mine = fresh
    lives.set(surface, fresh)
    let drawn: Part[] | undefined
    /** How he was last seen just standing there: what he had on, and whether his eyes were shut. */
    let stood: { outfit: Live['outfit']; isShut: boolean } | undefined
    let frames = 0
    let many = 0
    let seenAt = performance.now()
    let stop = (): void => undefined
    const isOnTime = timekeeper(seenAt)
    /** Whether someone answers a click, or his snack is on its way in or out. */
    const isBusy = (): boolean => isGreeting(live) || (mood.by > 0 && mood.by < 1)
    const isLively = (): boolean => paceOf(live, fresh.room, isBusy(), false) === 1
    const oneFrame = (isStill: boolean): void => {
      frames = (frames + 1) % FRAMES_PER_TICK
      // Between two ticks nothing goes on but moving about.
      if (frames !== 0 && many >= CALM) return
      if (frames === 0) {
        // He only passes the time while there is someone to see it, and motion is welcome.
        feel(live, mood, isStill)
        tick(live, surface.isWindowFocused && !isStill)
      }
      deliver(live, fresh.room, isStill)
      move(live, fresh.room, isStill)
      step(live, isStill)
      nibbles(live, mood, isStill)
    }
    const wake = (): void => {
      const now = performance.now()
      if (surface.isWindowFocused) seenAt = now
      const isLate = !isOnTime(now, many * FRAME_MS)
      if (isLate && putsOffArriving(live)) return
      const isStill = surface.isMotionReduced
      oneFrame(isStill)
      // As soon as something gets going, the rest of it is for the next drawings.
      for (let i = 1; i < many && !isLively(); i++) oneFrame(isStill)
      fresh.pace()
      if (isLate) return
      const isShut = !isStill && live.lids.shut > 0
      const stands = isStanding(live) && !isGreeting(live) && mood.by === 0
      if (stands && stood?.outfit === live.outfit && stood.isShut === isShut) return
      stood = stands ? { outfit: live.outfit, isShut } : undefined
      const parts = draw(live, mood, fresh.room, isStill)
      if (isSame(parts, drawn)) return
      drawn = parts
      surface.setState({ parts, room: fresh.room, width: fresh.width })
    }
    fresh.pace = () => {
      const next = paceOf(live, fresh.room, isBusy(), performance.now() - seenAt > UNSEEN_AFTER)
      if (next === many) return
      stop()
      many = next
      stop = surface.every(next * FRAME_MS, wake)
    }
    fresh.pace()
    surface.onPointer(event => {
      press(live, fresh.room, event, () => draw(live, mood, fresh.room, surface.isMotionReduced), () => surface.post({ wardrobe: true }))
      fresh.pace()
    })
  } else {
    picks(mine.live, mine.mood, everyone, isAuto)
    hear(mine.live, doing)
    mine.room = room
    mine.width = width
    takeDesks(mine.live, lap)
    mine.pace()
  }

  // A resize moves his own left edge, so what was drawn for the old width is no use.
  const parts = surface.state?.room === room && surface.state.width === width ? surface.state.parts : draw(mine.live, mine.mood, room, surface.isMotionReduced)

  return (
    <Box width={width / PER_COLUMN} height={HEIGHT / PER_ROW}>
      {parts.map(([x, y, across, down, color]) => (
        <Box
          position="absolute"
          left={x / PER_COLUMN}
          top={y / PER_ROW}
          width={across / PER_COLUMN}
          height={down / PER_ROW}
          backgroundColor={color}
        />
      ))}
    </Box>
  )
}

export default Clawd
