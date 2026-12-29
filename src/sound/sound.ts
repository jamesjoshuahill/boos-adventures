import type { GameEvent } from '../game/rules'
import { boing, loadWoof, rustle, woof } from './effects'
import { startMusic } from './music'

const EFFECT_VOLUME = 0.55
const MUSIC_VOLUME = 0.16

const EFFECTS = { ball: woof, crush: rustle, bump: boing }

let audio: AudioContext | null = null
let master: GainNode
let effects: GainNode
let muted = false

/** Call on a key press, a click or the end of a touch: browsers keep a page silent until then. */
export function wakeSound(): void {
  if (audio) {
    if (audio.state !== 'running' && !document.hidden) void audio.resume()
    return
  }
  audio = new AudioContext()
  void audio.resume()

  // Evens out the peaks when several sounds land together.
  const limiter = audio.createDynamicsCompressor()
  limiter.connect(audio.destination)
  master = audio.createGain()
  master.gain.value = muted ? 0 : 1
  master.connect(limiter)

  effects = audio.createGain()
  effects.gain.value = EFFECT_VOLUME
  effects.connect(master)
  const music = audio.createGain()
  music.gain.value = MUSIC_VOLUME
  music.connect(master)
  loadWoof(audio).catch(console.error)
  startMusic(audio, music)
}

export function playSound(event: GameEvent): void {
  if (audio?.state === 'running') EFFECTS[event](audio, effects)
}

/** Returns whether the sound is now on. */
export function toggleSound(): boolean {
  muted = !muted
  if (audio) master.gain.setTargetAtTime(muted ? 0 : 1, audio.currentTime, 0.01)
  return !muted
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) void audio?.suspend()
  else void audio?.resume()
})
