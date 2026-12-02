// All sounds are made with the Web Audio API. Works live and offline.
function makeNoise(ctx) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function shape(ctx, out, time, level, attack, length) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(level, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + attack + length);
  gain.connect(out);
  return gain;
}

function osc(ctx, out, { type, time, length, freq, to, slide = 0.05, detune = 0 }) {
  const node = ctx.createOscillator();
  node.type = type;
  node.detune.value = detune;
  node.frequency.setValueAtTime(freq, time);
  if (to) node.frequency.exponentialRampToValueAtTime(to, time + slide);
  node.connect(out);
  node.start(time);
  node.stop(time + length + 0.05);
}

export function createDrums(ctx) {
  const noise = makeNoise(ctx);
  const burst = (out, time, level, length, type, cutoff) => {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = cutoff;
    source.connect(filter).connect(shape(ctx, out, time, level, 0.001, length));
    source.start(time);
    source.stop(time + length + 0.02);
  };
  return {
    kick: (out, t) => {
      osc(ctx, shape(ctx, out, t, 1, 0.002, 0.34), { type: "sine", time: t, length: 0.4, freq: 170, to: 46, slide: 0.09 });
      burst(out, t, 0.12, 0.02, "highpass", 3000);
    },
    snare: (out, t) => {
      osc(ctx, shape(ctx, out, t, 0.45, 0.001, 0.13), { type: "triangle", time: t, length: 0.2, freq: 240, to: 160 });
      burst(out, t, 0.5, 0.18, "highpass", 1800);
    },
    clap: (out, t) => [0, 0.012, 0.024].forEach((d, i) => burst(out, t + d, 0.4, i === 2 ? 0.2 : 0.03, "bandpass", 1500)),
    hat: (out, t) => burst(out, t, 0.28, 0.05, "highpass", 8000),
    open: (out, t) => burst(out, t, 0.26, 0.28, "highpass", 7000),
    tom: (out, t) => osc(ctx, shape(ctx, out, t, 0.7, 0.002, 0.26), { type: "sine", time: t, length: 0.3, freq: 180, to: 90, slide: 0.15 }),
  };
}

function swept(ctx, out, time, from, to, q, length) {
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, time);
  filter.frequency.exponentialRampToValueAtTime(to, time + length);
  filter.connect(out);
  return filter;
}

// Each sound: (ctx, out, time, frequency, step length)
export const SYNTH_SOUNDS = {
  bass: {
    round: (c, o, t, f, s) => osc(c, swept(c, shape(c, o, t, 0.5, 0.005, s * 1.6), t, 900, 200, 1, s), { type: "triangle", time: t, length: s * 1.7, freq: f }),
    acid: (c, o, t, f, s) => osc(c, swept(c, shape(c, o, t, 0.3, 0.004, s * 1.3), t, 2400, 180, 12, s), { type: "sawtooth", time: t, length: s * 1.4, freq: f }),
    sub: (c, o, t, f, s) => osc(c, shape(c, o, t, 0.65, 0.01, s * 3), { type: "sine", time: t, length: s * 3, freq: f }),
  },
  chords: {
    pad: (c, o, t, f, s) => [-7, 7].forEach((detune) => osc(c, swept(c, shape(c, o, t, 0.07, s, s * 7), t, 1400, 500, 0.7, s * 7), { type: "sawtooth", time: t, length: s * 8, freq: f, detune })),
    stab: (c, o, t, f, s) => [-5, 5].forEach((detune) => osc(c, swept(c, shape(c, o, t, 0.11, 0.004, s * 2), t, 2600, 400, 1, s * 2), { type: "sawtooth", time: t, length: s * 2, freq: f, detune })),
    organ: (c, o, t, f, s) => [1, 2, 3].forEach((n) => osc(c, shape(c, o, t, 0.1 / n, 0.01, s * 4), { type: "sine", time: t, length: s * 4, freq: f * n })),
  },
  melody: {
    pluck: (c, o, t, f, s) => osc(c, swept(c, shape(c, o, t, 0.24, 0.003, s * 2), t, 4000, 500, 1, s), { type: "square", time: t, length: s * 2, freq: f }),
    bell: (c, o, t, f, s) => [[1, 0.22], [2.76, 0.07], [5.4, 0.03]].forEach(([n, l]) => osc(c, shape(c, o, t, l, 0.002, (s * 6) / n), { type: "sine", time: t, length: s * 6, freq: f * n })),
    lead: (c, o, t, f, s) => [-8, 8].forEach((detune) => osc(c, shape(c, o, t, 0.1, 0.01, s * 1.8), { type: "sawtooth", time: t, length: s * 2, freq: f, detune })),
  },
};
