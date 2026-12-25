import type { WorldEvent } from "./engine/world";

/** The hall's sounds, made on the spot: nothing to download. Off until someone asks for it. */
export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private noise!: AudioBuffer;
  private bar = 0;

  async on() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.out = c.createGain();
      this.out.gain.value = 0;
      const lim = c.createDynamicsCompressor();
      this.out.connect(lim).connect(c.destination);
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // room tone: mains hum under soft air
      const air = c.createBufferSource(), lp = c.createBiquadFilter(), ag = c.createGain();
      air.buffer = this.noise; air.loop = true; lp.type = "lowpass"; lp.frequency.value = 320; ag.gain.value = 0.05;
      air.connect(lp).connect(ag).connect(this.out); air.start();
      for (const [f, g] of [[50, 0.035], [100.4, 0.018], [150, 0.006]] as const) {
        const o = c.createOscillator(), og = c.createGain();
        o.frequency.value = f; og.gain.value = g; o.connect(og).connect(this.out); o.start();
      }
    }
    await this.ctx.resume();
    this.out.gain.linearRampToValueAtTime(0.7, this.ctx.currentTime + 0.6);
  }
  off() {
    if (!this.ctx) return;
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    setTimeout(() => this.ctx?.suspend(), 400);
  }
  close() {
    this.ctx?.close();
    this.ctx = null;
  }

  private tone(type: OscillatorType, f0: number, f1: number, len: number, gain: number, at = 0) {
    const c = this.ctx!, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(g).connect(this.out); o.start(t); o.stop(t + len + 0.02);
  }
  private hiss(freq: number, q: number, len: number, gain: number, at = 0, type: BiquadFilterType = "bandpass") {
    const c = this.ctx!, t = c.currentTime + at, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    n.buffer = this.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    n.connect(f).connect(g).connect(this.out); n.start(t, Math.random()); n.stop(t + len + 0.02);
  }

  play(e: WorldEvent, v: number) {
    if (this.ctx?.state !== "running") return;
    if (e === "key") {
      // the two tones every telephone makes for this key; v says which
      this.tone("sine", [697, 770, 852, 941][Math.floor(v / 3)], [697, 770, 852, 941][Math.floor(v / 3)], 0.15, 0.11); this.tone("sine", [1209, 1336, 1477][v % 3], [1209, 1336, 1477][v % 3], 0.15, 0.09);
      this.hiss(2600, 1, 0.03, 0.18);
    } else if (e === "ring") for (let i = 0; i < 10; i++) { this.tone("sine", 1480, 1470, 0.16, 0.06, i * 0.042); this.tone("sine", 1860, 1850, 0.16, 0.045, i * 0.042 + 0.021); }
    else if (e === "pickup") { this.hiss(1500, 1, 0.06, 0.4); this.tone("sine", 200, 90, 0.1, 0.3); for (let i = 0; i < 4; i++) this.tone("triangle", 523 * [1, 1.26, 1.5, 2][i], 523 * [1, 1.26, 1.5, 2][i], 0.24, 0.08, 0.12 + i * 0.09); }
    else if (e === "stamp") {
      this.tone("sine", 95, 34, 0.32, 0.8 * v); this.hiss(900, 0.8, 0.09, 0.35 * v); this.tone("triangle", 410, 380, 0.22, 0.06 * v); this.hiss(4200, 0.6, 0.35, 0.08 * v, 0.12);
    } else if (e === "lamp") {
      this.tone("square", 140, 60, 0.07, 0.14 * v); this.hiss(1800, 1.2, 0.05, 0.3 * v);
    } else if (e === "good") {
      this.tone("sine", 880, 880, 0.12, 0.07 * v); this.tone("sine", 1318, 1318, 0.2, 0.07 * v, 0.09);
    } else if (e === "read") this.tone("sine", 330, 300, 0.24, 0.08 * v);
    else if (e === "push") {
      this.hiss(3000, 0.5, 0.24, 0.2 * v, 0, "highpass"); this.tone("sine", 120, 55, 0.18, 0.4 * v, 0.24); this.hiss(500, 1, 0.2, 0.3 * v, 0.62);
    } else if (e === "copy") for (let i = 0; i < 3; i++) this.tone("triangle", 520 + i * 130, 500 + i * 130, 0.09, 0.05 * v, i * 0.08);
    else if (e === "poke") {
      this.tone("square", 420, 980, 0.09, 0.05 * v); this.tone("square", 760, 1500, 0.12, 0.05 * v, 0.1); this.tone("sine", 160, 60, 0.12, 0.3 * v, 0.66);
    } else if (e === "ow") this.tone("sawtooth", 300, 120, 0.22, 0.08 * v);
    else if (e === "party") for (let i = 0; i < 6; i++) this.tone("triangle", 330 * 1.26 ** i, 340 * 1.26 ** i, 0.16, 0.07 * v, i * 0.055);
    else if (e === "beat") {
      // four to the floor, a hat between, and a bass line that walks
      const n = this.bar++ % 16, half = 0.246;
      this.tone("sine", 130, 42, 0.24, 0.7 * v); this.hiss(8000, 0.7, 0.05, 0.12 * v, half, "highpass");
      if (n % 2) this.hiss(1900, 0.8, 0.13, 0.22 * v);
      const f = [55, 55, 65.4, 49][n >> 2];
      this.tone("sawtooth", f * 2, f * 2, 0.17, 0.055 * v, half); this.tone("square", f * 4, f * 4, 0.1, 0.022 * v, half * 1.5);
    } else if (e === "land") this.tone("sine", 620, 990, 0.1, 0.05 * v);
  }
}
