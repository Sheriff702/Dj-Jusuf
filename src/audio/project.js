import { SCALES } from "./theory";

export const STEPS = 16;
export const ROWS = 8;
export const PATTERNS = ["A", "B", "C", "D"];
export const MAX_SONG = 16;

export const DRUMS = [
  { id: "kick", label: "Kick" },
  { id: "snare", label: "Snare" },
  { id: "clap", label: "Clap" },
  { id: "hat", label: "Closed hat" },
  { id: "open", label: "Open hat" },
  { id: "tom", label: "Tom" },
];

// `mono` tracks hold one note per step.
export const SYNTHS = [
  { id: "bass", label: "Bass", mono: true, sounds: { round: "Round", acid: "Acid", sub: "Sub" } },
  { id: "chords", label: "Chords", mono: true, sounds: { pad: "Pad", stab: "Stab", organ: "Organ" } },
  { id: "melody", label: "Melody", mono: false, sounds: { pluck: "Pluck", bell: "Bell", lead: "Lead" } },
];

export const TRACKS = [...DRUMS, ...SYNTHS].map(({ id }) => id);

// Drum rows are 16-bit masks (one bit per step). Synth tracks hold one
// 8-bit mask per step (one bit per note).
export function emptyPattern() {
  return {
    drums: Object.fromEntries(DRUMS.map(({ id }) => [id, 0])),
    notes: Object.fromEntries(SYNTHS.map(({ id }) => [id, Array(STEPS).fill(0)])),
  };
}

export function emptyProject() {
  return {
    name: "Untitled",
    bpm: 120,
    swing: 0,
    key: 9,
    scale: "minor",
    filter: 100,
    echo: 25,
    volume: Object.fromEntries(TRACKS.map((id) => [id, 80])),
    muted: Object.fromEntries(TRACKS.map((id) => [id, false])),
    sound: Object.fromEntries(SYNTHS.map(({ id, sounds }) => [id, Object.keys(sounds)[0]])),
    patterns: PATTERNS.map(emptyPattern),
    song: [0],
  };
}

export const toggleDrum = (mask, step) => mask ^ (1 << step);

export function toggleNote(column, row, mono) {
  const bit = 1 << row;
  if (mono) return column === bit ? 0 : bit;
  return column ^ bit;
}

const whole = (value, min, max, fallback) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;

// Projects come from links and files, so every field is checked.
export function cleanProject(input) {
  const base = emptyProject();
  if (!input || typeof input !== "object") return base;
  const own = (obj, key) =>
    obj && typeof obj === "object" && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
  const pick = (group, min, max) =>
    Object.fromEntries(
      Object.keys(base[group]).map((id) => [id, whole(own(input[group], id), min, max, base[group][id])])
    );

  return {
    name: typeof input.name === "string" ? input.name.slice(0, 40) : base.name,
    bpm: whole(input.bpm, 60, 180, base.bpm),
    swing: whole(input.swing, 0, 60, base.swing),
    key: whole(input.key, 0, 11, base.key),
    scale: own(SCALES, input.scale) ? input.scale : base.scale,
    filter: whole(input.filter, 0, 100, base.filter),
    echo: whole(input.echo, 0, 100, base.echo),
    volume: pick("volume", 0, 100),
    muted: Object.fromEntries(TRACKS.map((id) => [id, own(input.muted, id) === true])),
    sound: Object.fromEntries(
      SYNTHS.map(({ id, sounds }) => {
        const value = own(input.sound, id);
        return [id, own(sounds, value) ? value : base.sound[id]];
      })
    ),
    patterns: base.patterns.map((blank, i) => {
      const source = Array.isArray(input.patterns) ? input.patterns[i] : null;
      if (!source) return blank;
      return {
        drums: Object.fromEntries(DRUMS.map(({ id }) => [id, whole(own(source.drums, id), 0, 0xffff, 0)])),
        notes: Object.fromEntries(
          SYNTHS.map(({ id }) => {
            const row = own(source.notes, id);
            return [id, blank.notes[id].map((_, s) => whole(Array.isArray(row) ? row[s] : 0, 0, 0xff, 0))];
          })
        ),
      };
    }),
    song:
      Array.isArray(input.song) && input.song.length
        ? input.song.slice(0, MAX_SONG).map((p) => whole(p, 0, PATTERNS.length - 1, 0))
        : base.song,
  };
}

export function encodeProject(project) {
  const bytes = new TextEncoder().encode(JSON.stringify(project));
  let text = "";
  bytes.forEach((b) => {
    text += String.fromCharCode(b);
  });
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Returns null when the text is not a project.
export function decodeProject(text) {
  try {
    const raw = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    const json = new TextDecoder().decode(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
    const data = JSON.parse(json);
    return data && typeof data === "object" && Array.isArray(data.patterns) ? cleanProject(data) : null;
  } catch {
    return null;
  }
}
