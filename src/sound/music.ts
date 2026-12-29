// The background tune. It is written out here as notes and played by simple tones.

/** Seconds for an eighth note: 132 beats a minute. */
const EIGHTH = 60 / 132 / 2
/** Notes are queued this far ahead, so a busy moment in the game doesn't make the tune stutter. */
const AHEAD = 0.3
const CHECK_EVERY_MS = 60

const REST = null
type Note = number | null

// Notes are semitones above middle C. Eight to a bar.
const MELODY: Note[] = [
  // C, F, C, G
  4, REST, 7, REST, 12, REST, 7, 9,
  9, REST, 5, REST, 9, 12, REST, REST,
  7, REST, 4, REST, 7, 12, 11, 9,
  7, REST, REST, 2, 4, 5, 7, REST,
  // C, F, G, C
  4, REST, 7, REST, 12, REST, 14, 12,
  9, REST, 12, REST, 17, 16, 14, 12,
  11, REST, 14, REST, 11, 9, 7, 11,
  12, REST, 7, REST, 12, REST, REST, REST,
  // Am, F, C, G
  12, 12, REST, 9, 12, REST, 16, REST,
  14, REST, 12, 9, 5, REST, 9, REST,
  7, 7, REST, 4, 7, REST, 12, REST,
  11, REST, 9, 7, 2, REST, 7, REST,
  // Am, F, G, C
  12, 12, REST, 9, 12, REST, 16, REST,
  17, REST, 16, 14, 12, REST, 9, REST,
  7, 9, 11, REST, 14, REST, 11, REST,
  12, REST, REST, 7, 12, REST, REST, REST,
]

const C = [0, 4, 7]
const F = [5, 9, 12]
const G = [-5, -1, 2]
const A_MINOR = [-3, 0, 4]
/** One for each bar. */
const CHORDS = [C, F, C, G, C, F, G, C, A_MINOR, F, C, G, A_MINOR, F, G, C]

const frequency = (note: number) => 261.63 * 2 ** (note / 12)

/** Starts the tune, going round for ever. It stands still while the audio context is suspended. */
export function startMusic(audio: AudioContext, output: AudioNode): void {
  let position = 0
  let at = audio.currentTime + 0.1

  const queue = () => {
    // After a long gap, carry on from now rather than rushing through what was missed.
    if (at < audio.currentTime) at = audio.currentTime + 0.05
    while (at < audio.currentTime + AHEAD) {
      playEighth(audio, output, position, at)
      position = (position + 1) % MELODY.length
      at += EIGHTH
    }
  }
  queue()
  setInterval(queue, CHECK_EVERY_MS)
}

function playEighth(audio: AudioContext, output: AudioNode, position: number, at: number): void {
  const melody = MELODY[position] ?? REST
  const beat = position % 8
  const chord = CHORDS[Math.floor(position / 8)]!

  if (melody !== REST) {
    // A soft tone with a short, high ping: something like a xylophone.
    tone(audio, output, 'triangle', frequency(melody + 12), at, 0.32, 0.34)
    tone(audio, output, 'sine', frequency(melody + 36), at, 0.08, 0.07)
  }
  // Oom-pah: a low note, then the chord.
  if (beat === 0) tone(audio, output, 'triangle', frequency(chord[0]! - 12), at, 0.3, 0.5)
  if (beat === 4) tone(audio, output, 'triangle', frequency(chord[2]! - 24), at, 0.3, 0.5)
  if (beat === 2 || beat === 6) {
    for (const note of chord) tone(audio, output, 'triangle', frequency(note), at, 0.13, 0.12)
  }
}

function tone(
  audio: AudioContext,
  output: AudioNode,
  type: OscillatorType,
  pitch: number,
  at: number,
  length: number,
  volume: number,
): void {
  const oscillator = audio.createOscillator()
  oscillator.type = type
  oscillator.frequency.value = pitch
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(volume, at + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.001, at + length)
  oscillator.connect(gain).connect(output)
  oscillator.start(at)
  oscillator.stop(at + length)
}
