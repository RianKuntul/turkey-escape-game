// All sound is synthesized with WebAudio — no audio files, no network.
// A little gobble, a pickup chirp, a thud, a dash whoosh and two jingles.
export function createSound() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, seconds, type, volume, when = 0, slideTo = 0) {
    if (muted) return;
    const ac = audio();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  function noise(seconds, volume, when = 0) {
    if (muted) return;
    const ac = audio();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const len = Math.max(1, Math.floor(ac.sampleRate * seconds));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const gain = ac.createGain();
    gain.gain.value = volume;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() { audio(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },

    gobble() {
      // Two quick descending gobbles, the turkey's hello.
      tone(520, 0.09, 'square', 0.12, 0, 340);
      tone(520, 0.09, 'square', 0.12, 0.11, 330);
      tone(420, 0.12, 'square', 0.1, 0.22, 260);
    },
    pickup() { tone(880, 0.09, 'sine', 0.16, 0, 1320); },
    jump() { tone(300, 0.14, 'sine', 0.1, 0, 620); },
    dash() { noise(0.22, 0.16); tone(220, 0.2, 'sawtooth', 0.05, 0, 520); },
    thud() { noise(0.18, 0.3); tone(140, 0.2, 'sine', 0.24, 0, 60); },
    knife() { tone(1800, 0.12, 'sawtooth', 0.05, 0, 900); },
    stage() {
      tone(523, 0.12, 'triangle', 0.14);
      tone(659, 0.12, 'triangle', 0.14, 0.12);
      tone(784, 0.2, 'triangle', 0.14, 0.24);
    },
    escaped() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, i * 0.13));
    },
    caught() {
      [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.09, i * 0.22));
    },

    // A slow banjo-ish pluck loop while running; stops on the end screens.
    startMusic() {
      if (musicTimer !== null || muted) return;
      const notes = [262, 330, 392, 330, 294, 370, 440, 370];
      let i = 0;
      musicTimer = window.setInterval(() => {
        if (muted) return;
        tone(notes[i % notes.length], 0.16, 'triangle', 0.05);
        i += 1;
      }, 210);
    },
    stopMusic() {
      if (musicTimer !== null) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
}
