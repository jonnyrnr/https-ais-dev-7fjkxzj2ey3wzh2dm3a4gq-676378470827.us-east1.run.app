/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class ArcaneAudio {
  private ctx: AudioContext | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private pulseOsc: OscillatorNode | null = null;
  private pulseGain: GainNode | null = null;
  public muted = false;

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  playChime() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(440, this.ctx.currentTime + 1);

    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 1.5);
  }

  startSanctumAmbient() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx || this.droneOsc) return;

    this.droneOsc = this.ctx.createOscillator();
    this.droneGain = this.ctx.createGain();

    this.droneOsc.type = 'sine';
    this.droneOsc.frequency.setValueAtTime(110, this.ctx.currentTime); // A2 low drone

    this.droneGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.droneGain.gain.linearRampToValueAtTime(0.02, this.ctx.currentTime + 2);

    // Add some sub-harmonics or filters for "depth"
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(200, this.ctx.currentTime);

    this.droneOsc.connect(filter);
    filter.connect(this.droneGain);
    this.droneGain.connect(this.ctx.destination);

    this.droneOsc.start();
  }

  stopSanctumAmbient() {
    if (this.droneOsc && this.droneGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setValueAtTime(this.droneGain.gain.value, now);
      this.droneGain.gain.linearRampToValueAtTime(0, now + 1);
      this.droneOsc.stop(now + 1.1);
      this.droneOsc = null;
      this.droneGain = null;
    }
  }

  startBreathingPulse() {
    if (this.muted) return;
    this.initCtx();
    if (!this.ctx || this.pulseOsc) return;

    this.pulseOsc = this.ctx.createOscillator();
    this.pulseGain = this.ctx.createGain();

    this.pulseOsc.type = 'triangle';
    this.pulseOsc.frequency.setValueAtTime(60, this.ctx.currentTime);

    this.pulseGain.gain.setValueAtTime(0, this.ctx.currentTime);
    
    // Create the "pulse" LFO effect
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    
    lfo.frequency.setValueAtTime(0.125, this.ctx.currentTime); // 8 second cycle (4s in, 4s out)
    lfoGain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    
    lfo.connect(lfoGain);
    lfoGain.connect(this.pulseGain.gain);
    
    this.pulseOsc.connect(this.pulseGain);
    this.pulseGain.connect(this.ctx.destination);
    
    lfo.start();
    this.pulseOsc.start();
  }

  stopBreathingPulse() {
    if (this.pulseOsc && this.pulseGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.pulseGain.gain.linearRampToValueAtTime(0, now + 0.5);
      this.pulseOsc.stop(now + 0.6);
      this.pulseOsc = null;
      this.pulseGain = null;
    }
  }
}

export const arcaneAudio = new ArcaneAudio();
