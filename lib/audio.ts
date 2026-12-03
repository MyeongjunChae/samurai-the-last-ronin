class AmbientAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private nodes: AudioScheduledSourceNode[] = [];
  private noise: AudioBufferSourceNode | null = null;
  private playing = false;

  async start(): Promise<boolean> {
    if (typeof window === "undefined") return false;
    try {
      if (!this.context) {
        const AudioCtx = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;
        this.context = new AudioCtx();
        this.master = this.context.createGain();
        this.master.gain.value = 0;
        this.master.connect(this.context.destination);
        this.build();
      }
      await this.context.resume();
      if (this.master && this.context) {
        this.master.gain.cancelScheduledValues(this.context.currentTime);
        this.master.gain.setValueAtTime(this.master.gain.value, this.context.currentTime);
        this.master.gain.linearRampToValueAtTime(0.11, this.context.currentTime + 1.4);
      }
      this.playing = true;
      return true;
    } catch {
      return false;
    }
  }

  stop(): void {
    if (!this.context || !this.master) return;
    const now = this.context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.6);
    this.playing = false;
  }

  dispose(): void {
    this.playing = false;
    this.nodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // Source may already be stopped.
      }
    });
    this.nodes = [];
    if (this.noise) {
      try {
        this.noise.stop();
      } catch {
        // Source may already be stopped.
      }
      this.noise = null;
    }
    void this.context?.close();
    this.context = null;
    this.master = null;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  private build(): void {
    if (!this.context || !this.master) return;
    const ctx = this.context;

    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.22;
    droneGain.connect(this.master);

    [41.2, 61.8, 82.4].forEach((frequency, index) => {
      const oscillator = ctx.createOscillator();
      oscillator.type = index === 2 ? "triangle" : "sine";
      oscillator.frequency.value = frequency;
      const gain = ctx.createGain();
      gain.gain.value = index === 0 ? 0.32 : index === 1 ? 0.12 : 0.04;
      oscillator.connect(gain);
      gain.connect(droneGain);
      oscillator.start();
      this.nodes.push(oscillator);
    });

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 0.07;
    lfo.connect(lfoGain);
    lfoGain.connect(droneGain.gain);
    lfo.start();
    this.nodes.push(lfo);

    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 2.8;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 850;
    filter.Q.value = 0.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.12;

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.master);
    noise.start();
    this.noise = noise;
  }
}

export const ambientAudio = new AmbientAudio();
