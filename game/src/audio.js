// Synthesised WebAudio sounds: no audio files, nothing fetched. All effects are
// short oscillator / noise bursts; a tiny Thanksgiving jig loops while playing.
export function createAudio() {
  let ctx = null;
  let musicTimer = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + dur);
  }
  function noise(dur, vol) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const gain = ac.createGain(); gain.gain.value = vol || 0.15;
    src.connect(gain); gain.connect(ac.destination); src.start();
  }
  // Two jig phrases that alternate each bar, plus a quiet bass line on the
  // beat — the loop no longer drones on a single voice.
  const jigA = [523, 659, 784, 659, 587, 659, 784, 880, 784, 659, 587, 523];
  const jigB = [587, 784, 880, 784, 659, 784, 880, 1046, 880, 784, 659, 587];
  const bass = [131, 98, 110, 98, 131, 98, 123, 110];
  let note = 0;
  let bar = 0;
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    gobble() { tone(180, 0.09, 'square', 0.14, 320); setTimeout(() => tone(220, 0.09, 'square', 0.14, 140), 90); setTimeout(() => tone(200, 0.12, 'square', 0.14, 300), 180); },
    jump() { tone(300, 0.18, 'sine', 0.12, 620); },
    duck() { tone(500, 0.12, 'sine', 0.08, 240); },
    corn() { tone(880, 0.1, 'triangle', 0.14); setTimeout(() => tone(1174, 0.14, 'triangle', 0.14), 80); },
    feather() { tone(660, 0.12, 'triangle', 0.14, 1320); },
    hit() { noise(0.22, 0.25); tone(140, 0.3, 'sawtooth', 0.16, 60); },
    spotted() { tone(392, 0.12, 'square', 0.12); setTimeout(() => tone(311, 0.2, 'square', 0.12), 120); },
    caught() { tone(330, 0.25, 'sawtooth', 0.15, 110); setTimeout(() => tone(220, 0.4, 'sawtooth', 0.15, 70), 220); },
    escaped() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.16), i * 140)); },
    startMusic() {
      if (musicTimer) return;
      ensure();
      musicTimer = setInterval(() => {
        if (!muted && ctx) {
          const jig = bar % 2 === 0 ? jigA : jigB;
          tone(jig[note % jig.length], 0.16, 'triangle', 0.045);
          if (note % 4 === 0) tone(bass[(note / 4) % bass.length], 0.3, 'sine', 0.05);
          if (note % 6 === 5) tone(jig[note % jig.length] * 2, 0.12, 'sine', 0.02); // sparkle harmony
        }
        note += 1;
        if (note % 12 === 0) bar += 1;
      }, 190);
    },
    stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
  };
}
