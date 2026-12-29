// A bark, worked out sample by sample. Tones alone sound like a toy: a real bark is rough, because
// the throat never repeats itself exactly and breath rushes through it. No browser code.

/** How high the throat's note is, in hertz, at moments in seconds: up fast, held, then falling. */
const NOTE = [[0, 430], [0.022, 820], [0.05, 960], [0.09, 880], [0.15, 520], [0.24, 380]] as const
const LOUDNESS = [[0, 0], [0.007, 0.75], [0.03, 1], [0.085, 0.85], [0.13, 0.28], [0.18, 0.05], [0.23, 0]] as const
/** The breath starts just before the voice and outlasts it. */
const BREATH = [[0, 0.5], [0.02, 0.3], [0.09, 0.28], [0.14, 0.2], [0.2, 0.05], [0.25, 0]] as const

/** What the mouth lets through: it opens for the "w-oo" and closes on the "f". */
const MOUTH = [
  { at: [[0, 750], [0.045, 1450], [0.09, 1300], [0.17, 750]], width: 260, volume: 1 },
  { at: [[0, 1700], [0.045, 2700], [0.09, 2500], [0.17, 1700]], width: 420, volume: 0.6 },
  { at: [[0, 4200], [0.17, 3900]], width: 900, volume: 0.3 },
] as const

/** Quiet copies from nearby ground and walls, in seconds and volume. */
const ECHOES = [[0.019, 0.16], [0.031, 0.11], [0.047, 0.07]] as const

const LENGTH = 0.31
const PEAK = 0.95

type Curve = readonly (readonly [number, number])[]

/** A bark at a pitch of 1, or a little more or less. */
export function barkSamples(sampleRate: number, pitch: number): Float32Array<ArrayBuffer> {
  const dry = new Float32Array(Math.ceil(LENGTH * sampleRate))
  const mouth = MOUTH.map((band) => ({ ...band, before: 0, before2: 0 }))
  let phase = 0
  let wander = 0
  let strength = 1
  let odd = false

  for (let i = 0; i < dry.length; i++) {
    const time = i / sampleRate
    // The note wanders by a few parts in a hundred.
    wander += (Math.random() * 2 - 1) * 0.012 - wander * 0.02
    const step = (along(NOTE, time) * pitch * (1 + wander)) / sampleRate
    phase += step
    if (phase >= 1) {
      phase -= 1
      // Every other pulse is weaker, and all of them vary: this is the growl in it.
      odd = !odd
      strength = (odd ? 0.72 : 1) * (0.85 + Math.random() * 0.3)
    }
    const pulse = (1 - 2 * phase + smoothing(phase, step)) * strength
    const breath = (Math.random() * 2 - 1) * along(BREATH, time) * (0.6 + 0.8 * (1 - phase))
    const throat = pulse * along(LOUDNESS, time) + breath

    let sound = 0
    for (const band of mouth) {
      const radius = Math.exp((-Math.PI * band.width) / sampleRate)
      const angle = (2 * Math.PI * along(band.at, time) * pitch) / sampleRate
      // The sine keeps the higher bands as loud as the lower ones.
      const out =
        throat * (1 - radius) * 2 * Math.sin(angle) + 2 * radius * Math.cos(angle) * band.before - radius ** 2 * band.before2
      band.before2 = band.before
      band.before = out
      sound += out * band.volume
    }
    dry[i] = Math.tanh(sound * 2.2)
  }

  const bark = dry.slice()
  for (const [delay, volume] of ECHOES) {
    const late = Math.round(delay * sampleRate)
    for (let i = late; i < bark.length; i++) bark[i]! += dry[i - late]! * volume
  }
  const loudest = bark.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0)
  // The last hundredth of a second fades out, so it can't end in a click.
  const fade = sampleRate / 100
  return bark.map((s, i) => (s / loudest) * PEAK * Math.min(1, (bark.length - 1 - i) / fade))
}

/** Rounds off the jump in a sawtooth wave, which would otherwise add false notes. */
function smoothing(phase: number, step: number): number {
  if (phase < step) return -((1 - phase / step) ** 2)
  if (phase > 1 - step) return ((phase - 1) / step + 1) ** 2
  return 0
}

/** The height of a curve at a moment, in straight lines between its points. */
function along(curve: Curve, time: number): number {
  const next = curve.findIndex(([at]) => at > time)
  if (next === -1) return curve.at(-1)![1]
  if (next === 0) return curve[0]![1]
  const [from, a] = curve[next - 1]!
  const [to, b] = curve[next]!
  return a + ((b - a) * (time - from)) / (to - from)
}
