/**
 * Industrial Safety Audio & Voice Alarm Engine
 * Generates instant, high-decibel Web Audio API sirens, alarm chirps, and Text-to-Speech (TTS) voice alerts.
 * Works natively in any browser with zero external audio assets required.
 */

class SafetySoundEngine {
  private audioCtx: AudioContext | null = null;
  private isSirenPlaying = false;
  private sirenInterval: any = null;
  private activeOscillators: OscillatorNode[] = [];
  private activeGainNodes: GainNode[] = [];
  private lastSpokenTime = 0;

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Play instant industrial high-frequency alarm pulse
   */
  public playPulseBeep(frequency = 880, durationMs = 120, volume = 0.8) {
    try {
      const ctx = this.getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, ctx.currentTime + durationMs / 1000);

      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000);
    } catch (err) {
      console.warn('Audio play error:', err);
    }
  }

  /**
   * Start continuous high-urgency Industrial Emergency Siren
   */
  public startEmergencySiren(volume = 0.9) {
    if (this.isSirenPlaying) return;
    this.isSirenPlaying = true;

    try {
      const ctx = this.getAudioContext();

      const runSirenSweep = () => {
        if (!this.isSirenPlaying) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        // Alternating sweeping frequency 700Hz -> 1400Hz -> 700Hz
        osc.frequency.setValueAtTime(700, now);
        osc.frequency.linearRampToValueAtTime(1400, now + 0.35);
        osc.frequency.linearRampToValueAtTime(700, now + 0.7);

        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.1);
        gain.gain.setValueAtTime(volume, now + 0.6);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.7);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.7);

        this.activeOscillators.push(osc);
        this.activeGainNodes.push(gain);

        setTimeout(() => {
          this.activeOscillators = this.activeOscillators.filter((o) => o !== osc);
          this.activeGainNodes = this.activeGainNodes.filter((g) => g !== gain);
        }, 800);
      };

      runSirenSweep();
      this.sirenInterval = setInterval(runSirenSweep, 720);
    } catch (err) {
      console.warn('Siren start error:', err);
    }
  }

  /**
   * Stop emergency siren
   */
  public stopEmergencySiren() {
    this.isSirenPlaying = false;
    if (this.sirenInterval) {
      clearInterval(this.sirenInterval);
      this.sirenInterval = null;
    }
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {}
    });
    this.activeGainNodes.forEach((gain) => {
      try {
        gain.disconnect();
      } catch (e) {}
    });
    this.activeOscillators = [];
    this.activeGainNodes = [];

    // Stop speaking if any
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Play gentle safety reset chime
   */
  public playSafetyClearChime() {
    try {
      const ctx = this.getAudioContext();
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const now = ctx.currentTime + idx * 0.1;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.35);
      });
    } catch (err) {
      console.warn('Chime error:', err);
    }
  }

  /**
   * Voice Alert announcement via SpeechSynthesis in Hindi, Hinglish, or English
   */
  public speakVoiceAlert(language: 'hi' | 'hinglish' | 'en' = 'hi', customText?: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const now = Date.now();
    if (now - this.lastSpokenTime < 2500) {
      // Throttle speech so it doesn't stutter overlap
      return;
    }
    this.lastSpokenTime = now;

    window.speechSynthesis.cancel(); // Cancel stale speech

    let text = '';
    if (customText) {
      text = customText;
    } else if (language === 'hi') {
      text = 'चेतावनी! चेतावनी! खतरा! मशीन में हाथ या बाधा पहचानी गई है! तुरंत हाथ पीछे हटाएं! मशीन आपातकालीन रोक दी गई है!';
    } else if (language === 'hinglish') {
      text = 'Warning! Khatra! Machine me human hand ya obstacle detect hua hai! Turant haath peeche karein! Emergency stop engaged!';
    } else {
      text = 'Danger! Warning! Human hand or obstacle detected in machine danger zone! Emergency Stop Triggered! Step back immediately!';
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.15; // Urgent fast voice
    utterance.pitch = 1.2;
    utterance.volume = 1.0;

    // Pick best available voice if exists
    const voices = window.speechSynthesis.getVoices();
    if (language === 'hi') {
      const hiVoice = voices.find((v) => v.lang.includes('hi') || v.lang.includes('IN'));
      if (hiVoice) utterance.voice = hiVoice;
    } else {
      const enVoice = voices.find((v) => v.lang.includes('en-US') || v.lang.includes('en-GB') || v.lang.includes('en'));
      if (enVoice) utterance.voice = enVoice;
    }

    window.speechSynthesis.speak(utterance);
  }
}

export const safetySoundEngine = new SafetySoundEngine();
