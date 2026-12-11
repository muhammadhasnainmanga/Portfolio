let context: AudioContext | null = null
let ambientGain: GainNode | null = null
let birdTimer: number | null = null
let windSource: AudioBufferSourceNode | null = null
let ambienceEnabled = false

const audio = () => {
  if (!context) context = new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

function woodClick(frequency: number, duration: number, volume: number, lowpass = 1800) {
  const ctx = audio(), now = ctx.currentTime, oscillator = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter()
  oscillator.type = 'triangle'
  oscillator.frequency.setValueAtTime(frequency, now)
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(50, frequency * .48), now + duration)
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(lowpass, now)
  gain.gain.setValueAtTime(volume, now)
  gain.gain.exponentialRampToValueAtTime(.001, now + duration)
  oscillator.connect(filter).connect(gain).connect(ctx.destination)
  oscillator.start(now)
  oscillator.stop(now + duration)
}

function birdCall() {
  if (!context || !ambientGain || !ambienceEnabled) return
  const ctx = audio(), now = ctx.currentTime
  const oscillator = ctx.createOscillator(), gain = ctx.createGain(), pan = ctx.createStereoPanner()
  const start = 1650 + Math.random() * 700
  oscillator.type = 'sine'
  oscillator.frequency.setValueAtTime(start, now)
  oscillator.frequency.exponentialRampToValueAtTime(start * (1.25 + Math.random() * .2), now + .09)
  oscillator.frequency.exponentialRampToValueAtTime(start * .91, now + .2)
  gain.gain.setValueAtTime(.0001, now)
  gain.gain.exponentialRampToValueAtTime(.012, now + .025)
  gain.gain.exponentialRampToValueAtTime(.0001, now + .22)
  pan.pan.value = Math.random() * 1.5 - .75
  oscillator.connect(gain).connect(pan).connect(ctx.destination)
  oscillator.start(now)
  oscillator.stop(now + .24)
}

function startAmbient() {
  const ctx = audio()
  ambienceEnabled = true
  if (!ambientGain) {
    const length = ctx.sampleRate * 3
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * .6
    windSource = ctx.createBufferSource()
    windSource.buffer = buffer
    windSource.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 380
    const windGain = ctx.createGain()
    windGain.gain.value = .14
    ambientGain = ctx.createGain()
    ambientGain.gain.value = .0001
    windSource.connect(filter).connect(windGain).connect(ambientGain).connect(ctx.destination)
    windSource.start()
  }
  ambientGain.gain.cancelScheduledValues(ctx.currentTime)
  ambientGain.gain.setTargetAtTime(.035, ctx.currentTime, .7)
  if (birdTimer === null) {
    const chirp = () => {
      birdCall()
      birdTimer = window.setTimeout(chirp, 3600 + Math.random() * 5200)
    }
    birdTimer = window.setTimeout(chirp, 1200)
  }
}

function stopAmbient() {
  ambienceEnabled = false
  if (context && ambientGain) {
    ambientGain.gain.cancelScheduledValues(context.currentTime)
    ambientGain.gain.setTargetAtTime(.0001, context.currentTime, .18)
  }
  if (birdTimer !== null) window.clearTimeout(birdTimer)
  birdTimer = null
}

export const SoundEngine = {
  setAmbient(enabled: boolean) { if (enabled) startAmbient(); else stopAmbient() },
  pickup(muted: boolean) { if (!muted) woodClick(460, .11, .035, 2100) },
}
