import { createDrums, SYNTH_SOUNDS } from "./instruments";
import { DRUMS, ROWS, STEPS, SYNTHS, TRACKS } from "./project";
import { frequency } from "./theory";

const OCTAVE = { bass: 1, chords: 3, melody: 4 };
export const stepLength = (bpm) => 60 / bpm / 4;

// Mixer: tracks -> master filter -> limiter, with an echo for chords and melody.
export function createEngine(ctx) {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -8;
  limiter.ratio.value = 12;
  limiter.connect(ctx.destination);
  const master = ctx.createGain();
  master.gain.value = 0.6;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  master.connect(filter).connect(limiter);

  const send = ctx.createGain();
  const delay = ctx.createDelay(1.5);
  const feedback = ctx.createGain();
  feedback.gain.value = 0.4;
  send.connect(delay).connect(master);
  delay.connect(feedback).connect(delay);

  const channels = Object.fromEntries(
    TRACKS.map((id) => {
      const gain = ctx.createGain();
      gain.connect(master);
      if (id === "chords" || id === "melody") gain.connect(send);
      return [id, gain];
    })
  );
  const drums = createDrums(ctx);

  return {
    apply(project, now = ctx.currentTime) {
      const set = (param, value) => param.setTargetAtTime(value, now, 0.015);
      TRACKS.forEach((id) => set(channels[id].gain, project.muted[id] ? 0 : (project.volume[id] / 80) ** 2));
      set(filter.frequency, 120 * 150 ** (project.filter / 100));
      set(send.gain, (project.echo / 100) * 0.6);
      set(delay.delayTime, stepLength(project.bpm) * 3);
    },
    playDrum: (id, time) => drums[id](channels[id], time),
    playNote(id, row, time, project) {
      const sound = SYNTH_SOUNDS[id][project.sound[id]];
      const degrees = id === "chords" ? [row, row + 2, row + 4] : [row];
      degrees.forEach((degree) =>
        sound(ctx, channels[id], time, frequency(degree, project.key, project.scale, OCTAVE[id]), stepLength(project.bpm))
      );
    },
    playStep(project, pattern, step, time) {
      const { drums: beat, notes } = project.patterns[pattern];
      const late = step % 2 ? (project.swing / 100) * stepLength(project.bpm) : 0;
      const at = time + late;
      DRUMS.forEach(({ id }) => {
        if (beat[id] & (1 << step)) this.playDrum(id, at);
      });
      SYNTHS.forEach(({ id }) => {
        for (let row = 0; row < ROWS; row += 1) {
          if (notes[id][step] & (1 << row)) this.playNote(id, row, at, project);
        }
      });
    },
  };
}

export async function renderSong(project) {
  const length = project.song.length * STEPS * stepLength(project.bpm);
  const rate = 44100;
  const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ctx = new Offline(2, Math.ceil((length + 2) * rate), rate);
  const engine = createEngine(ctx);
  engine.apply(project, 0);
  project.song.forEach((pattern, bar) => {
    for (let step = 0; step < STEPS; step += 1) {
      engine.playStep(project, pattern, step, 0.05 + (bar * STEPS + step) * stepLength(project.bpm));
    }
  });
  return ctx.startRendering();
}
