import { TextDecoder, TextEncoder } from "util";
import { cleanProject, decodeProject, emptyProject, encodeProject, toggleDrum, toggleNote } from "./project";
import { buildPreset, PRESETS } from "./presets";
import { frequency, noteName } from "./theory";

beforeAll(() => Object.assign(global, { TextDecoder, TextEncoder }));

test("a project survives being shared as a link", () => {
  const project = { ...buildPreset("house"), name: "Sömn & bas 🎧" };
  expect(decodeProject(encodeProject(project))).toEqual(project);
});

test("broken links are rejected", () => {
  ["", "%%%", btoa("hi"), btoa("null"), btoa("{}")].forEach((text) => expect(decodeProject(text)).toBeNull());
});

test("bad values are replaced or limited", () => {
  const p = cleanProject({ bpm: 9999, key: -4, scale: "toString", song: [9, "x"], sound: { bass: "constructor" }, volume: { kick: NaN }, patterns: [{ drums: { kick: 1e9 }, notes: { bass: ["a", 999] } }] });
  expect(p.bpm).toBe(180);
  expect(p.key).toBe(0);
  expect(p.scale).toBe("minor");
  expect(p.sound.bass).toBe("round");
  expect(p.volume.kick).toBe(80);
  expect(p.song).toEqual([3, 0]);
  expect(p.patterns[0].drums.kick).toBe(0xffff);
  expect(p.patterns[0].notes.bass.slice(0, 2)).toEqual([0, 255]);
  expect(cleanProject(null)).toEqual(emptyProject());
});

test("every preset is valid", () => {
  Object.keys(PRESETS).forEach((id) => expect(cleanProject(buildPreset(id))).toEqual(buildPreset(id)));
});

test("toggling steps", () => {
  expect(toggleDrum(toggleDrum(0, 15), 15)).toBe(0);
  expect(toggleNote(0b01, 1, true)).toBe(0b10);
  expect(toggleNote(0b10, 1, true)).toBe(0);
  expect(toggleNote(0b01, 1, false)).toBe(0b11);
});

test("notes", () => {
  expect(frequency(0, 9, "minor", 4)).toBeCloseTo(440);
  expect(frequency(7, 9, "minor", 4)).toBeCloseTo(880);
  expect(noteName(2, 9, "minor")).toBe("C");
});
