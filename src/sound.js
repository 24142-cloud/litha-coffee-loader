/**
 * Optional sound, synthesised with Web Audio (no audio files). Never used unless `sound` is enabled.
 * - brew:  a quiet, stage-aware machine soundscape
 *          warm  → soft boiler hiss
 *          pre   → vibration pump starts, gentle trickle
 *          brew  → full pour; its resonance rises as the cup fills
 *          end   → sputtering last drops
 * - chime: a warm three-note "ready" arpeggio with a small cup clink
 * Everything fails silently if audio is unavailable or blocked.
 */
let ctx;

let idleT;
let active = 0;
/** Suspend the shared AudioContext after the last sound ends: no audio thread left running. */
function idle(ac, ms) {
  clearTimeout(idleT);
  idleT = setTimeout(() => !active && ac.state === "running" && ac.suspend().catch(() => {}), ms);
}

function audio() {
  clearTimeout(idleT);
  const AC = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  ctx = ctx || new AC();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

const clampVol = (v, d) => Math.min(1, Math.max(0.001, Number.isFinite(+v) ? +v : d));

/** Normalise the `sound` option: false | true | { volume, brew, chime }. */
export function soundConfig(opt) {
  if (!opt) return { chime: false, brew: false, volume: 0 };
  const o = typeof opt === "object" ? opt : {};
  return {
    chime: o.chime !== false,
    brew: o.brew !== false,
    volume: clampVol(o.volume, 0.12),
  };
}

export function chime(volume = 0.12) {
  try {
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime;
    const v = clampVol(volume, 0.12);
    const note = (freq, at, len, type, level) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t + at);
      gain.gain.exponentialRampToValueAtTime(v * level, t + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + at + len);
      osc.connect(gain).connect(ac.destination);
      osc.start(t + at);
      osc.stop(t + at + len + 0.05);
    };
    note(2637, 0, 0.18, "sine", 0.35); // porcelain clink
    [784, 988, 1175].forEach((f, i) => {
      note(f, 0.06 + i * 0.1, 1.3, "triangle", 0.9); // G major arpeggio, warm triangle
      note(f / 2, 0.06 + i * 0.1, 1.1, "sine", 0.35); // soft octave below
    });
    idle(ac, 2200); // after the chime rings out

  } catch {
    /* stay silent */
  }
}

// [gain, filter Hz, gurgle Hz, gurgle depth, pump gain]
const PROFILES = {
  warm: [0.25, 380, 2, 0.1, 0],
  pre: [0.5, 520, 3, 0.25, 0.3],
  brew: [1, 700, 5.5, 0.25, 0.5],
  end: [0.75, 980, 9, 0.6, 0.25],
};

export function createBrewSound() {
  let n = null;

  function start(volume = 0.12) {
    if (n) return;
    try {
      const ac = audio();
      if (!ac) return;
      const len = ac.sampleRate * 2;
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; // brown noise
        data[i] = last * 3.5;
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const band = ac.createBiquadFilter();
      band.type = "bandpass";
      band.Q.value = 0.8;
      const low = ac.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 1800;
      const wobble = ac.createGain();
      const lfo = ac.createOscillator();
      const depth = ac.createGain();
      lfo.connect(depth).connect(wobble.gain);
      // vibration pump: a low 50 Hz buzz, filtered down to a soft hum
      const pump = ac.createOscillator();
      pump.type = "sawtooth";
      pump.frequency.value = 50;
      const pumpLow = ac.createBiquadFilter();
      pumpLow.type = "lowpass";
      pumpLow.frequency.value = 240;
      const pumpGain = ac.createGain();
      pumpGain.gain.value = 0;
      const out = ac.createGain();
      out.gain.setValueAtTime(0.0001, ac.currentTime);
      src.connect(band).connect(low).connect(wobble).connect(out);
      pump.connect(pumpLow).connect(pumpGain).connect(out);
      out.connect(ac.destination);
      src.start();
      lfo.start();
      pump.start();
      n = { ac, src, lfo, pump, band, depth, pumpGain, out };
      set("warm", 0, volume);
      active++;
    } catch {
      n = null;
    }
  }

  /** Glide to a stage profile. `fill` (0–1) raises the pour's resonance as the cup fills. */
  function set(stage, fill = 0, volume = 0.12) {
    if (!n) return;
    const [g, hz, lfoHz, lfoDepth, pumpG] = PROFILES[stage] || PROFILES.brew;
    const t = n.ac.currentTime;
    const level = clampVol(volume, 0.12) * 0.35; // stays well under the chime
    n.out.gain.setTargetAtTime(Math.max(0.0001, level * g), t, 0.25);
    n.band.frequency.setTargetAtTime(hz + (stage === "brew" ? fill * 320 : 0), t, 0.4);
    n.lfo.frequency.setTargetAtTime(lfoHz, t, 0.3);
    n.depth.gain.setTargetAtTime(lfoDepth, t, 0.3);
    n.pumpGain.gain.setTargetAtTime(level * pumpG, t, 0.2);
  }

  function stop() {
    if (!n) return;
    const { ac, src, lfo, pump, out } = n;
    n = null;
    active--;
    try {
      const t = ac.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), t);
      out.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      for (const s of [src, lfo, pump]) s.stop(t + 0.4);
      idle(ac, 1600);
    } catch {
      /* already stopped */
    }
  }

  return {
    start,
    set,
    stop,
    get playing() {
      return !!n;
    },
  };
}
