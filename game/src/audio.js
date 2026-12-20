export function createAudio() {
  let ctx = null;
  let muted = false;
  let engineNode = null;
  let engineGain = null;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function playTone(freq, type, duration, gainVal = 0.1, bend = 0) {
    if (muted) return;
    const c = getCtx();
    if (!c) return;

    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (bend !== 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + bend), now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    get muted() {
      return muted;
    },
    toggle() {
      muted = !muted;
      if (muted && engineGain && ctx) {
        engineGain.gain.setValueAtTime(0, ctx.currentTime);
      }
      return muted;
    },
    play(name) {
      if (muted) return;
      const c = getCtx();
      if (!c) return;

      switch (name) {
        case 'ring':
          playTone(587.33, 'sine', 0.4, 0.15, 293.66); // D5 chime
          setTimeout(() => playTone(880, 'triangle', 0.3, 0.1, 220), 80);
          break;
        case 'near':
          playTone(300, 'sawtooth', 0.15, 0.08, -100);
          break;
        case 'stall':
          playTone(140, 'sawtooth', 0.2, 0.12, 20);
          break;
        case 'boost':
          playTone(220, 'sawtooth', 0.6, 0.15, 440);
          break;
        case 'land':
          playTone(293.66, 'sine', 0.8, 0.2, -146);
          setTimeout(() => playTone(440, 'triangle', 0.6, 0.15, 220), 200);
          break;
        case 'crash':
          {
            // Noise burst for crash
            const now = c.currentTime;
            const bufferSize = c.sampleRate * 0.8;
            const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
              data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.2));
            }
            const noise = c.createBufferSource();
            noise.buffer = buffer;
            const gain = c.createGain();
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
            noise.connect(gain);
            gain.connect(c.destination);
            noise.start(now);
          }
          break;
        case 'click':
          playTone(800, 'sine', 0.05, 0.05, -400);
          break;
        case 'engine':
          // Gentle wind/hum handled externally or as a sustained loop if needed
          break;
      }
    }
  };
}
