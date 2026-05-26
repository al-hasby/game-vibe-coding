/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private currentBgm: string = 'none';
  private bgmInterval: any = null;
  private bpm: number = 90;
  private beatCount: number = 0;
  private masterVolume: GainNode | null = null;
  private bgmVolume: GainNode | null = null;
  private sfxVolume: GainNode | null = null;
  public isMuted: boolean = false;

  constructor() {
    // We will initialize lazily on first user interaction
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      
      this.masterVolume = this.ctx.createGain();
      this.bgmVolume = this.ctx.createGain();
      this.sfxVolume = this.ctx.createGain();

      this.masterVolume.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.bgmVolume.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.sfxVolume.gain.setValueAtTime(0.6, this.ctx.currentTime);

      this.masterVolume.connect(this.ctx.destination);
      this.bgmVolume.connect(this.masterVolume);
      this.sfxVolume.connect(this.masterVolume);

      // Start BGM loop tracker
      this.startSequencer();
    } catch (e) {
      console.warn("Failed to initialize Web Audio API:", e);
    }
  }

  setMute(mute: boolean) {
    this.isMuted = mute;
    if (!this.ctx || !this.masterVolume) return;
    this.masterVolume.gain.setValueAtTime(mute ? 0 : 0.3, this.ctx.currentTime);
  }

  playSFX(type: 'select' | 'hit' | 'heal' | 'happy' | 'sad' | 'angry' | 'victory' | 'defeat' | 'glitch') {
    this.init();
    if (!this.ctx || this.isMuted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.sfxVolume!);

    if (type === 'select') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, t); // C5
      osc.frequency.setValueAtTime(659.25, t + 0.08); // E5
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.5, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
      osc.start(t);
      osc.stop(t + 0.22);
    } else if (type === 'hit') {
      // White noise explosion / hard impact
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.2);
      
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(220, t);
      osc2.frequency.linearRampToValueAtTime(50, t + 0.25);
      osc2.connect(gain2);
      gain2.connect(this.sfxVolume!);

      gain.gain.setValueAtTime(0.8, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);

      gain2.gain.setValueAtTime(0.6, t);
      gain2.gain.exponentialRampToValueAtTime(0.01, t + 0.25);

      osc.start(t);
      osc2.start(t);
      osc.stop(t + 0.2);
      osc2.stop(t + 0.25);
    } else if (type === 'heal') {
      osc.type = 'sine';
      // Star healing sparkle arpeggio
      const notes = [329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // E4, G4, C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const stepOsc = this.ctx!.createOscillator();
        const stepGain = this.ctx!.createGain();
        stepOsc.type = 'sine';
        stepOsc.frequency.setValueAtTime(freq, t + idx * 0.06);
        stepGain.gain.setValueAtTime(0, t + idx * 0.06);
        stepGain.gain.linearRampToValueAtTime(0.3, t + idx * 0.06 + 0.02);
        stepGain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.06 + 0.3);
        stepOsc.connect(stepGain);
        stepGain.connect(this.sfxVolume!);
        stepOsc.start(t + idx * 0.06);
        stepOsc.stop(t + idx * 0.06 + 0.35);
      });
    } else if (type === 'happy') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, t); // A4
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.15); // A5
      osc.frequency.exponentialRampToValueAtTime(1320, t + 0.3); 
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.35);
      osc.start(t);
      osc.stop(t + 0.4);
    } else if (type === 'sad') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, t); // A3
      osc.frequency.linearRampToValueAtTime(140, t + 0.4); // Downward slide
      gain.gain.setValueAtTime(0.6, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.45);
      osc.start(t);
      osc.stop(t + 0.5);
    } else if (type === 'angry') {
      osc.type = 'sawtooth';
      // Distorted high-pitched electrical spark
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.setValueAtTime(280, t + 0.05);
      osc.frequency.setValueAtTime(120, t + 0.1);
      osc.frequency.linearRampToValueAtTime(400, t + 0.25);
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.linearRampToValueAtTime(0.5, t + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
      osc.start(t);
      osc.stop(t + 0.3);
    } else if (type === 'victory') {
      // Cute classic RPG fanfare: C5 -> E5 -> G5 -> C6
      const fanfare = [523.25, 659.25, 783.99, 1046.50];
      fanfare.forEach((freq, idx) => {
        const stepOsc = this.ctx!.createOscillator();
        const stepGain = this.ctx!.createGain();
        stepOsc.type = 'triangle';
        stepOsc.frequency.setValueAtTime(freq, t + idx * 0.12);
        stepGain.gain.setValueAtTime(0, t + idx * 0.12);
        stepGain.gain.linearRampToValueAtTime(0.4, t + idx * 0.12 + 0.02);
        stepGain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.12 + 0.4);
        stepOsc.connect(stepGain);
        stepGain.connect(this.sfxVolume!);
        stepOsc.start(t + idx * 0.12);
        stepOsc.stop(t + idx * 0.12 + 0.5);
      });
    } else if (type === 'defeat') {
      // Melancholic sliding brass minor chord descending
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(261.63, t); // C4
      osc.frequency.linearRampToValueAtTime(196.00, t + 0.8); // G3
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.8);

      const subOsc = this.ctx!.createOscillator();
      const subGain = this.ctx!.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(311.13, t); // Eb4 (minor)
      subOsc.frequency.linearRampToValueAtTime(233.08, t + 0.8);
      subGain.gain.setValueAtTime(0.4, t);
      subGain.gain.exponentialRampToValueAtTime(0.01, t + 0.8);
      
      subOsc.connect(subGain);
      subGain.connect(this.sfxVolume!);

      osc.start(t);
      subOsc.start(t);
      osc.stop(t + 0.85);
      subOsc.stop(t + 0.85);
    } else if (type === 'glitch') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(Math.random() * 800 + 100, t);
      osc.frequency.setValueAtTime(Math.random() * 800 + 100, t + 0.05);
      osc.frequency.setValueAtTime(Math.random() * 800 + 100, t + 0.1);
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.18);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }

  playBGM(type: 'INTRO' | 'WHITE_SPACE' | 'DREAM_WORLD' | 'COMBAT' | 'NONE') {
    this.init();
    const bgmKey = type.toLowerCase();
    if (this.currentBgm === bgmKey) return;
    this.currentBgm = bgmKey;

    if (this.ctx && this.ctx.state === 'suspended') {
      // User must have clicked already. Ensure active
      this.ctx.resume();
    }

    console.log(`BGM Switched to: ${bgmKey}`);
    
    // Reset beat sequence counters to line up new tracks immediately
    this.beatCount = 0;
  }

  private startSequencer() {
    // A stable interval sequencer that generates retro melodies and layers dynamically.
    // 1 tick = 1 sixteenth beat at BPM 90 (approx 166ms per beat / 4 = 41.6ms per sixteenth... wait, let's keep it simple at 200ms ticks = eighth notes at 150 BPM)
    const tickTime = 200; // ms
    this.bgmInterval = setInterval(() => {
      this.tick();
    }, tickTime);
  }

  private getPianoNoteFreq(note: string): number {
    const table: Record<string, number> = {
      'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
      'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
      'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
      'C6': 1046.50
    };
    return table[note] || 220;
  }

  private tick() {
    if (!this.ctx || this.isMuted || this.currentBgm === 'none' || this.ctx.state === 'suspended') return;

    this.beatCount++;
    const t = this.ctx.currentTime;

    // We will generate the music procedurally!
    if (this.currentBgm === 'intro') {
      // Intro: mysterious, deep echoing piano-like keys. Plucked notes.
      // 16 beat pattern (4/4 time, 4 beats of 4 eighths = 16 ticks)
      const patternIdx = this.beatCount % 32;
      const introLead = [
        'A4', '', 'C5', '', 'E5', '', 'C5', '',
        'F4', '', 'A4', '', 'C5', '', 'A4', '',
        'D4', '', 'F4', '', 'A4', '', 'F4', '',
        'E4', '', 'G4', '', 'B4', '', 'G4', ''
      ];

      const bassLead = [
        'A3', '', '', '', '', '', '', '',
        'F3', '', '', '', '', '', '', '',
        'D3', '', '', '', '', '', '', '',
        'E3', '', '', '', '', '', '', ''
      ];

      const note = introLead[patternIdx];
      if (note) {
        this.synthPianoNote(this.getPianoNoteFreq(note), 0.25, 0.6, t);
      }
      
      // Pluck a bass note on step 0, 8, 16, 24
      if (patternIdx % 8 === 0) {
        const bassNote = bassLead[patternIdx];
        if (bassNote) {
          this.synthPianoNote(this.getPianoNoteFreq(bassNote), 0.5, 0.4, t, 'sine');
        }
      }
    } 
    else if (this.currentBgm === 'white_space') {
      // White Space BGM: Highly minimal, slightly detuned isolated piano notes that echo.
      // Extremely spacious. We play on step 0, 6, 12, 18, 24... with lots of empty slots.
      const patternIdx = this.beatCount % 32;
      
      // Isolated notes with vast silence (OMORI OST "White Space" vibe)
      const melody: Record<number, string> = {
        0: 'E5',
        6: 'G5',
        12: 'D5',
        18: 'B4',
        24: 'C5'
      };

      const note = melody[patternIdx];
      if (note) {
        // Slightly detuney effect by layering 2 oscillators very close
        const freq = this.getPianoNoteFreq(note);
        this.synthPianoNote(freq, 0.8, 0.5, t, 'sine');
        this.synthPianoNote(freq + (Math.random() * 2 - 1), 0.7, 0.15, t, 'triangle');
      }
    } 
    else if (this.currentBgm === 'dream_world') {
      // Dream World BGM: Nostalgic, magical, upbeat chiptune in 3/4 or 4/4 waltz.
      // Let's make an active 16-step happy/dreamy progression in F major scale/Pentatonic
      const patternIdx = this.beatCount % 16;
      
      const melodies = [
        'F4', 'A4', 'C5', 'F5', 'E5', 'C5', 'A4', 'C5',
        'D4', 'F4', 'A4', 'D5', 'C5', 'A4', 'G4', 'A4'
      ];

      const bass = [
        'F3', '', 'A3', '', 'D3', '', 'F3', '',
        'Bb3', '', 'D4', '', 'C3', '', 'E3', ''
      ];

      // Arpeggiated melody (eighth notes)
      const leadNote = melodies[patternIdx];
      if (leadNote) {
        this.synthPianoNote(this.getPianoNoteFreq(leadNote), 0.15, 0.35, t, 'triangle');
      }

      // Bass notes to stabilize
      if (patternIdx % 2 === 0) {
        const b = bass[patternIdx];
        if (b) {
          this.synthPianoNote(this.getPianoNoteFreq(b), 0.3, 0.45, t, 'sine');
        }
      }

      // Play soft twinkling high note occasionally
      if (patternIdx === 4 || patternIdx === 12) {
        const starNotes = ['F5', 'A5', 'C6', 'G5'];
        const star = starNotes[Math.floor(Math.random() * starNotes.length)];
        this.synthPianoNote(this.getPianoNoteFreq(star), 0.6, 0.15, t, 'sine');
      }
    } 
    else if (this.currentBgm === 'combat') {
      // Combat: Tense, rapid rhythm.
      // Constant square wave bassline + active melody patterns
      const patternIdx = this.beatCount % 16;
      
      // Running minor bassline under D minor: D3, F3, G3, D3, A3
      const bassPattern = [
        'D3', 'D3', 'F3', 'F3', 'G3', 'G3', 'D3', 'D3',
        'Bb3', 'Bb3', 'A3', 'A3', 'G3', 'F3', 'E3', 'C3'
      ];

      // Rapid melody line with tense square synth
      const leadMelody: Record<number, string> = {
        0: 'D5', 2: 'F5', 4: 'A5', 6: 'G5',
        8: 'F5', 10: 'E5', 12: 'D5', 14: 'C#5'
      };

      // Bass tick
      const bassNote = bassPattern[patternIdx];
      if (bassNote) {
        this.synthPianoNote(this.getPianoNoteFreq(bassNote), 0.14, 0.5, t, 'triangle');
      }

      // Melody tick
      const leadNote = leadMelody[patternIdx];
      if (leadNote) {
        this.synthPianoNote(this.getPianoNoteFreq(leadNote), 0.1, 0.3, t, 'sawtooth');
      }
    }
  }

  private synthPianoNote(frequency: number, duration: number, volume: number, time: number, type: OscillatorType = 'triangle') {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, time);
    
    // Add subtle detune for extra nostalgic retro warmth
    osc.detune.setValueAtTime(Math.sin(time * 5) * 6, time);

    gain.gain.setValueAtTime(0, time);
    // Envelope for sharp plucking attack followed by sound bleed
    gain.gain.linearRampToValueAtTime(volume, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.bgmVolume!);

    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  cleanup() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
    }
  }
}

export const gameAudio = new AudioSynthesizer();
