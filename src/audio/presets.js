import { cleanProject, emptyPattern, emptyProject } from "./project";

const beats = (...steps) => steps.reduce((mask, s) => mask | (1 << s), 0);
// "0:2 4:0" puts scale degree 2 on step 0 and degree 0 on step 4
const line = (text) => {
  const row = Array(16).fill(0);
  text.split(" ").forEach((part) => {
    const [step, degree] = part.split(":").map(Number);
    row[step] |= 1 << degree;
  });
  return row;
};
const pattern = (drums, notes = {}) => {
  const p = emptyPattern();
  Object.assign(p.drums, drums);
  Object.entries(notes).forEach(([id, text]) => {
    p.notes[id] = line(text);
  });
  return p;
};
const four = beats(0, 4, 8, 12);
const off = beats(2, 6, 10, 14);
const back = beats(4, 12);

export const PRESETS = {
  house: {
    label: "House",
    build: () => ({
      ...emptyProject(), name: "House", bpm: 124, swing: 8, key: 9, sound: { bass: "round", chords: "stab", melody: "pluck" },
      patterns: [
        pattern({ kick: four, clap: back, open: off, hat: 0xffff }, { bass: "2:0 3:0 6:0 10:2 11:0 14:4", chords: "0:0 3:0 6:0 10:5 13:5" }),
        pattern({ kick: four, clap: back, open: off }, { bass: "2:3 3:3 6:3 10:4 11:4 14:6", chords: "0:3 3:3 6:3 10:4 13:4", melody: "0:7 3:4 6:5 8:4 11:2 14:4" }),
        pattern({ hat: off, clap: beats(12) }, { chords: "0:0 8:5", melody: "0:4 4:2 8:5 12:4" }),
        emptyPattern(),
      ],
      song: [2, 0, 0, 1, 0, 1],
    }),
  },
  hiphop: {
    label: "Hip-hop",
    build: () => ({
      ...emptyProject(), name: "Hip-hop", bpm: 88, swing: 30, key: 2, scale: "dorian", sound: { bass: "sub", chords: "organ", melody: "bell" },
      patterns: [
        pattern({ kick: beats(0, 7, 10), snare: back, hat: beats(0, 2, 4, 6, 8, 10, 12, 14, 15) }, { bass: "0:0 7:0 10:3", chords: "0:0 8:3", melody: "2:4 5:2 11:5" }),
        pattern({ kick: beats(0, 3, 10), snare: back, hat: beats(0, 2, 4, 6, 8, 10, 12, 14), open: beats(15) }, { bass: "0:4 3:4 10:2", chords: "0:4 8:2", melody: "2:6 5:4 8:2 13:1" }),
        pattern({ snare: back, hat: off }, { chords: "0:0 8:3" }),
        emptyPattern(),
      ],
      song: [2, 0, 1, 0, 1],
    }),
  },
  techno: {
    label: "Techno",
    build: () => ({
      ...emptyProject(), name: "Techno", bpm: 134, key: 5, scale: "phrygian", filter: 80, echo: 45, sound: { bass: "acid", chords: "pad", melody: "lead" },
      patterns: [
        pattern({ kick: four, hat: off, tom: beats(3, 11) }, { bass: "1:0 2:0 3:7 5:0 6:1 7:0 9:0 10:0 11:7 13:0 14:3 15:1" }),
        pattern({ kick: four, hat: 0xffff, open: off, clap: back }, { bass: "1:0 2:0 3:7 5:0 6:1 7:0 9:0 10:0 11:7 13:0 14:3 15:1", chords: "0:0", melody: "0:4 6:5 12:1" }),
        pattern({ tom: beats(0, 3, 6, 8, 11, 14), open: off }, { chords: "0:0 8:1" }),
        emptyPattern(),
      ],
      song: [0, 0, 1, 2, 1],
    }),
  },
  empty: { label: "Empty", build: emptyProject },
};

export const buildPreset = (id) => cleanProject(PRESETS[id].build());
