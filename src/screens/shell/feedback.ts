import type { MouseEvent } from 'react'

let audio: AudioContext | undefined
let lastClick = -Infinity

/** Один тихий щелчок на выбор, включая активацию клавишей. */
export function selectionFeedback(event: MouseEvent) {
  if (!event.isTrusted || !(event.target instanceof Element)) return
  const target = event.target.closest('[data-feedback], nav button, nav [role="button"], [data-tour="tasks-queues"] button')
  if (!target || target.closest(':disabled, [aria-disabled="true"]')) return
  const now = performance.now()
  if (now - lastClick < 70) return // label и checkbox генерируют два события
  lastClick = now
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    const t = audio.currentTime
    const tone = audio.createOscillator()
    const gain = audio.createGain()
    tone.frequency.setValueAtTime(target.closest('nav') ? 570 : 490, t)
    tone.frequency.exponentialRampToValueAtTime(220, t + 0.045)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.035, t + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055)
    tone.connect(gain).connect(audio.destination)
    tone.start(t)
    tone.stop(t + 0.06)
  } catch {
    // Браузер может запрещать звук. Навигация остаётся доступной.
  }
}
