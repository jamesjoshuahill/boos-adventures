// The sound effects: a recording of Annie's bark, and the rest made from tones and noise.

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

let bark: AudioBuffer | null = null

/** Fetches the recording of Annie, ahead of the first ball. Until it is here, she is silent. */
export async function loadWoof(audio: BaseAudioContext): Promise<void> {
  const response = await fetch(new URL('./woof.wav', import.meta.url))
  if (!response.ok) throw new Error(`The woof didn't load: ${response.status}`)
  bark = await audio.decodeAudioData(await response.arrayBuffer())
}

/** Annie's own bark, a touch higher or lower each time. */
export function woof(audio: BaseAudioContext, output: AudioNode): void {
  if (!bark) return
  const source = audio.createBufferSource()
  source.buffer = bark
  source.playbackRate.value = 0.98 + Math.random() * 0.06
  source.connect(output)
  source.start()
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
