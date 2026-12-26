import type { ClientModule } from 'claude-code'

import type { Doing } from '../types'
import { greet, isGreeting, press, step, typing } from './clicks'
import { begin, betweenOf, dress, dropOf, FRAME_MS, FRAMES_PER_TICK, hear, idleOf, isMoving, move, stillOf, tick, timekeeper, timeOf } from './motion'
import type { Live } from './motion'
import { deliver } from './post'
import { frame, HEIGHT, HELPER_WIDTH, JUMP, PER_COLUMN, PER_ROW, WIDTH } from './scenes'
import type { Part } from './scenes'
import { dayAt } from './wardrobe'

type Props = Doing & { room: number }

const draw = (live: Live, room: number, isStill: boolean): Part[] => {
  const shown = isStill && live.shown !== undefined ? { act: live.shown.act, t: 18 } : live.shown
  const helpers = isStill ? live.helpers.map(helper => ({ ...helper, age: 60, isBlinking: false, ...(helper.leaving !== undefined && { leaving: helper.cut === undefined ? JUMP : 3 }) })) : typing(live)
  greet(live, isStill)
  const between = isStill ? stillOf(live) : betweenOf(live)

  return frame(live.scene, isStill ? 18 : timeOf(live), live.computer, shown, { helpers, room }, dropOf(live), isStill ? undefined : idleOf(live), !isStill && live.lids.shut > 0, between)
}

/** Each drawn Clawd's own progress, kept beside its surface because a surface's state is read-only. */
const lives = new WeakMap<object, { live: Live; room: number }>()

/** What was last drawn, and for how many helpers there was room then. */
type Drawn = { parts: Part[]; room: number }

const Clawd: ClientModule<Props, Drawn> = ({ room, ...doing }, surface) => {
  const { Box } = surface.elements
  let mine = lives.get(surface)

  if (mine === undefined) {
    const fresh = { live: begin(doing), room }
    const { live } = fresh
    live.day = dayAt(new Date())
    dress(live)
    let ticks = 0
    mine = fresh
    lives.set(surface, fresh)
    let drawn = ''
    let frames = 0
    const isOnTime = timekeeper(performance.now())
    surface.every(FRAME_MS, () => {
      const isLate = !isOnTime(performance.now())
      frames = (frames + 1) % FRAMES_PER_TICK
      const isStill = surface.isMotionReduced
      // He only passes the time while there is someone to see it, and motion is welcome.
      // He looks at the clock every ten seconds.
      if (frames === 0 && ++ticks % 100 === 0) live.day = dayAt(new Date())
      if (frames === 0) tick(live, surface.isWindowFocused && !isStill)
      deliver(live, fresh.room, isStill)
      move(live, fresh.room, isStill)
      step(live, isStill)
      if (isLate) return
      // Between ticks there is only something new to draw while someone is on the move.
      if (frames !== 0 && !isMoving(live) && !isGreeting(live)) return
      const parts = draw(live, fresh.room, isStill)
      const key = JSON.stringify(parts)

      if (key !== drawn) {
        drawn = key
        surface.setState({ parts, room: fresh.room })
      }
    })
    surface.onPointer(event => press(live, fresh.room, event, () => draw(live, fresh.room, surface.isMotionReduced)))
  } else hear(mine.live, doing)

  // A resize moves his own left edge, so what was drawn for the old width is no use.
  const parts = surface.state?.room === room ? surface.state.parts : draw(mine.live, room, surface.isMotionReduced)
  mine.room = room
  const width = WIDTH + room * HELPER_WIDTH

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
