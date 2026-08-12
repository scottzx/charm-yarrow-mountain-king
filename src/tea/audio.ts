export class TeaAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfx: GainNode | null = null;
  private amb: GainNode | null = null;
  private whiskGain: GainNode | null = null;
  private whiskFilter: BiquadFilterNode | null = null;
  private noiseSrc: AudioBufferSourceNode | null = null;
  private ambientNodes: AudioNode[] = [];
  muted = false;
  unlocked = false;

  unlock() {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC({ latencyHint: "interactive" });
    this.ctx = ctx;
    if (ctx.state === "suspended") void ctx.resume();

    const master = ctx.createGain();
    const sfx = ctx.createGain();
    const amb = ctx.createGain();
    master.gain.value = 0.7;
    sfx.gain.value = 0.9;
    amb.gain.value = 0.18;
    sfx.connect(master);
    amb.connect(master);
    master.connect(ctx.destination);
    this.master = master;
    this.sfx = sfx;
    this.amb = amb;

    this.setupWhisk(ctx, sfx);
    this.setupAmbient(ctx, amb);
    this.unlocked = true;

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && this.ctx?.state === "suspended") {
        void this.ctx.resume();
      }
    });
  }

  private setupWhisk(ctx: AudioContext, sfx: GainNode) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(filter);
    filter.connect(g);
    g.connect(sfx);
    src.start();
    this.noiseSrc = src;
    this.whiskFilter = filter;
    this.whiskGain = g;
  }

  private setupAmbient(ctx: AudioContext, amb: GainNode) {
    const notes = [98, 146.83];
    for (const freq of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.value = 0.07;
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 0.05 + Math.random() * 0.04;
      lg.gain.value = 0.02;
      lfo.connect(lg);
      lg.connect(g.gain);
      osc.connect(g);
      g.connect(amb);
      osc.start();
      lfo.start();
      this.ambientNodes.push(osc, lfo, g);
    }
  }

  setMuted(next: boolean) {
    this.muted = next;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(next ? 0 : 0.7, this.ctx.currentTime, 0.04);
    }
  }

  setWhisk(speed: number) {
    if (!this.ctx || !this.whiskGain || !this.whiskFilter) return;
    const t = this.ctx.currentTime;
    const v = Math.min(1, speed / 2.4) ** 1.1 * 0.22;
    this.whiskGain.gain.setTargetAtTime(v, t, 0.04);
    this.whiskFilter.frequency.setTargetAtTime(280 + speed * 180, t, 0.05);
  }

  pour() {
    this.burst(180, 0.22, 0.7, "lowpass");
  }

  pop() {
    this.burst(1400, 0.045, 0.12, "highpass");
  }

  chime() {
    if (!this.ctx || !this.sfx) return;
    const scale = [392, 440, 523.25, 587.33];
    const t0 = this.ctx.currentTime;
    scale.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.11, t0 + 0.02 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 1.4 + i * 0.08);
      osc.connect(g);
      g.connect(this.sfx!);
      osc.start(t0 + i * 0.12);
      osc.stop(t0 + 1.6 + i * 0.08);
    });
  }

  private burst(
    freq: number,
    dur: number,
    vol: number,
    type: BiquadFilterType,
  ) {
    if (!this.ctx || !this.sfx) return;
    const ctx = this.ctx;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfx);
    src.start();
  }
}

export const teaAudio = new TeaAudio();
