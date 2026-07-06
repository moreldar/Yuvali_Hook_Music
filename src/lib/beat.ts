const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.15;

function playKick(ctx: AudioContext, time: number, gainValue: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(45, time + 0.15);
  gain.gain.setValueAtTime(gainValue, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  osc.connect(gain).connect(ctx.destination);
  osc.start(time);
  osc.stop(time + 0.22);
}

function noiseBuffer(ctx: AudioContext): AudioBuffer {
  const bufferSize = ctx.sampleRate * 0.3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function playSnare(ctx: AudioContext, time: number, gainValue: number) {
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1800;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(time);
  noise.stop(time + 0.15);
}

function playHiHat(ctx: AudioContext, time: number, gainValue: number) {
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 7000;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start(time);
  noise.stop(time + 0.05);
}

export class BackgroundBeat {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private nextNoteTime = 0;
  private step = 0;
  private bpm = 100;
  private volume = 0.18;

  start(bpm: number, volume = 0.18): void {
    this.stop();
    this.bpm = bpm;
    this.volume = volume;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (this.ctx.state === "suspended") void this.ctx.resume();
    this.step = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.1;
    const scheduler = () => this.scheduler();
    this.timerId = window.setInterval(scheduler, LOOKAHEAD_MS);
  }

  private scheduler(): void {
    if (!this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      this.scheduleStep(this.step, this.nextNoteTime);
      const secondsPer16th = 60 / this.bpm / 4;
      this.nextNoteTime += secondsPer16th;
      this.step = (this.step + 1) % 16;
    }
  }

  private scheduleStep(step: number, time: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (step === 0 || step === 8) playKick(ctx, time, this.volume * 1.1);
    if (step === 4 || step === 12) playSnare(ctx, time, this.volume);
    if (step % 2 === 0) playHiHat(ctx, time, this.volume * 0.5);
  }

  stop(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      void ctx.close();
    }
  }

  get isPlaying(): boolean {
    return this.timerId !== null;
  }
}
