export const KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export const SCALES = {
  minor: { label: "Minor", steps: [0, 2, 3, 5, 7, 8, 10] },
  major: { label: "Major", steps: [0, 2, 4, 5, 7, 9, 11] },
  dorian: { label: "Dorian", steps: [0, 2, 3, 5, 7, 9, 10] },
  phrygian: { label: "Phrygian", steps: [0, 1, 3, 5, 7, 8, 10] },
};

// Semitones above the key note for a scale degree (0 is the key note).
export function degreeToSemitone(degree, scale) {
  const { steps } = SCALES[scale];
  return steps[degree % steps.length] + 12 * Math.floor(degree / steps.length);
}

export function noteName(degree, key, scale) {
  return KEYS[(key + degreeToSemitone(degree, scale)) % 12];
}

export function frequency(degree, key, scale, octave) {
  const midi = 12 * (octave + 1) + key + degreeToSemitone(degree, scale);
  return 440 * 2 ** ((midi - 69) / 12);
}
