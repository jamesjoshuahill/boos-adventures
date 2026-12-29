// The sound effects, made from tones and noise.

let noise: AudioBuffer | null = null

/** A second of hiss, made once. */
function hiss(audio: BaseAudioContext): AudioBufferSourceNode {
  if (!noise || noise.sampleRate !== audio.sampleRate) {
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }
  const source = audio.createBufferSource()
  source.buffer = noise
  return source
}

function filter(
  audio: BaseAudioContext,
  type: BiquadFilterType,
  frequency: number,
  q: number,
): BiquadFilterNode {
  const node = audio.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  return node
}

/** A small dog's bark: a buzz that jumps up and falls, through a mouth that opens and shuts. */
export function woof(audio: BaseAudioContext, output: AudioNode): void {
  const at = audio.currentTime
  const pitch = 0.92 + Math.random() * 0.16
  const length = 0.2

  const throat = audio.createOscillator()
  throat.type = 'sawtooth'
  throat.frequency.setValueAtTime(260 * pitch, at)
  throat.frequency.exponentialRampToValueAtTime(520 * pitch, at + 0.045)
  throat.frequency.exponentialRampToValueAtTime(190 * pitch, at + length)

  const breath = hiss(audio)
  const breathGain = audio.createGain()
  breathGain.gain.value = 0.35

  const shape = audio.createGain()
  shape.gain.setValueAtTime(0, at)
  shape.gain.linearRampToValueAtTime(1, at + 0.018)
  shape.gain.setValueAtTime(1, at + 0.07)
  shape.gain.exponentialRampToValueAtTime(0.001, at + length)

  // The two loudest bands of an "oo" that opens to "ah" and closes again.
  for (const [low, high, volume] of [[420, 900, 1.1], [1100, 1900, 0.5]] as const) {
    const mouth = filter(audio, 'bandpass', low, 2.5)
    mouth.frequency.setValueAtTime(low * pitch, at)
    mouth.frequency.exponentialRampToValueAtTime(high * pitch, at + 0.06)
    mouth.frequency.exponentialRampToValueAtTime(low * pitch, at + length)
    const gain = audio.createGain()
    gain.gain.value = volume
    throat.connect(mouth)
    breathGain.connect(mouth)
    mouth.connect(gain).connect(shape)
  }
  breath.connect(breathGain)
  shape.connect(output)

  throat.start(at)
  throat.stop(at + length)
  breath.start(at)
  breath.stop(at + length)
}

/** Dry leaves: a crunch, then many tiny crackles dying away. */
export function rustle(audio: BaseAudioContext, output: AudioNode): void {
  const at = audio.currentTime
  for (let i = 0; i < 16; i++) {
    const start = at + (i / 16) ** 1.4 * 0.5 + Math.random() * 0.02
    const length = 0.03 + Math.random() * 0.06
    const source = hiss(audio)
    const band = filter(audio, 'bandpass', 2200 + Math.random() * 4500, 0.9)
    const gain = audio.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.75 * (1 - i / 18), start + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.001, start + length)
    source.connect(band).connect(gain).connect(output)
    source.start(start, Math.random() * 0.8)
    source.stop(start + length)
  }
}

/** A springy boing: a tone that wobbles up and down as it fades. */
export function boing(audio: BaseAudioContext, output: AudioNode): void {
  const at = audio.currentTime
  const length = 0.5
  const pitch = 0.95 + Math.random() * 0.1

  const spring = audio.createOscillator()
  spring.type = 'triangle'
  spring.frequency.setValueAtTime(170 * pitch, at)
  spring.frequency.exponentialRampToValueAtTime(430 * pitch, at + 0.09)
  spring.frequency.exponentialRampToValueAtTime(300 * pitch, at + length)

  const wobble = audio.createOscillator()
  wobble.frequency.setValueAtTime(17, at)
  wobble.frequency.linearRampToValueAtTime(26, at + length)
  const depth = audio.createGain()
  depth.gain.setValueAtTime(90, at)
  depth.gain.linearRampToValueAtTime(15, at + length)
  wobble.connect(depth).connect(spring.frequency)

  const shape = audio.createGain()
  shape.gain.setValueAtTime(0, at)
  shape.gain.linearRampToValueAtTime(0.7, at + 0.01)
  shape.gain.exponentialRampToValueAtTime(0.001, at + length)
  spring.connect(shape).connect(output)

  for (const oscillator of [spring, wobble]) {
    oscillator.start(at)
    oscillator.stop(at + length)
  }
}
