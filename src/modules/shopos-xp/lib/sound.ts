/**
 * A quiet ambient bed, made in the browser so the page ships no audio files:
 * a slow, soft chord over a breath of filtered noise, faded in and out.
 */
export class Ambient {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  on = false;

  private build() {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(ctx.destination);

    const pad = ctx.createBiquadFilter();
    pad.type = 'lowpass';
    pad.frequency.value = 900;
    pad.connect(out);
    for (const [f, g] of [
      [130.81, 0.05],
      [196.0, 0.035],
      [246.94, 0.025],
      [329.63, 0.015],
    ] as const) {
      for (const detune of [-6, 6]) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        o.detune.value = detune;
        const og = ctx.createGain();
        og.gain.value = g;
        // A slow swell on each voice so the chord breathes.
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.05 + Math.random() * 0.07;
        const lg = ctx.createGain();
        lg.gain.value = g * 0.6;
        lfo.connect(lg).connect(og.gain);
        o.connect(og).connect(pad);
        o.start();
        lfo.start();
      }
    }

    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = 500;
    nf.Q.value = 0.6;
    const ng = ctx.createGain();
    ng.gain.value = 0.018;
    noise.connect(nf).connect(ng).connect(out);
    noise.start();

    this.ctx = ctx;
    this.out = out;
  }

  set(on: boolean) {
    if (on && !this.ctx) this.build();
    if (!this.ctx || !this.out) return;
    this.on = on;
    if (on) void this.ctx.resume();
    const t = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(on ? 0.6 : 0, t, on ? 1.2 : 0.4);
  }

  dispose() {
    void this.ctx?.close();
    this.ctx = null;
    this.out = null;
  }
}
