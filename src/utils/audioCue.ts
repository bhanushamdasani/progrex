/**
 * Generates a subtle, crisp chime using the Web Audio API (no external audio assets required).
 */
export function playTimerChime(type: 'rest_done' | 'hiit_work' | 'hiit_rest' = 'rest_done'): void {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const beep = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startOffset);
      osc.stop(ctx.currentTime + startOffset + duration + 0.02);
    };

    if (type === 'rest_done') {
      beep(880, 0, 0.14);
      beep(1174.66, 0.16, 0.18);
    } else if (type === 'hiit_work') {
      beep(1046.5, 0, 0.18);
    } else {
      beep(659.25, 0, 0.16);
    }
  } catch {
    // Ignore autoplay restrictions before user gesture
  }
}
