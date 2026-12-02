import React from "react";
import { MAX_SONG, PATTERNS, emptyPattern } from "../audio/project";

// Pattern tabs on the left, the song (order of patterns) on the right.
function Arranger({ project, change, pattern, setPattern, songMode, setSongMode, position }) {
  const { song } = project;
  const setSong = (next) => change((p) => ({ ...p, song: next }));
  const copyTo = (target) =>
    change((p) => ({ ...p, patterns: p.patterns.map((old, i) => (i === target ? p.patterns[pattern] : old)) }));
  const clear = () => change((p) => ({ ...p, patterns: p.patterns.map((old, i) => (i === pattern ? emptyPattern() : old)) }));
  const nextPattern = (pattern + 1) % PATTERNS.length;

  return (
    <section className="arranger" aria-label="Patterns and song">
      <div className="arranger__part">
        <h2>Pattern</h2>
        <div className="chips">
          {PATTERNS.map((name, i) => (
            <button type="button" key={name} className="chip" aria-pressed={i === pattern} aria-label={`Pattern ${name}`} onClick={() => setPattern(i)}>
              {name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="button"
          onClick={() => {
            copyTo(nextPattern);
            setPattern(nextPattern);
          }}
        >
          Copy to {PATTERNS[nextPattern]}
        </button>
        <button type="button" className="button" onClick={clear}>
          Clear {PATTERNS[pattern]}
        </button>
      </div>

      <div className="arranger__part arranger__part--song">
        <h2>Song</h2>
        <ol className="chips">
          {song.map((p, bar) => (
            <li key={bar}>
              <button
                type="button"
                className={`chip chip--bar ${bar === position.bar ? "chip--now" : ""}`}
                aria-label={`Bar ${bar + 1}, pattern ${PATTERNS[p]}. Change pattern`}
                onClick={() => setSong(song.map((old, i) => (i === bar ? (old + 1) % PATTERNS.length : old)))}
              >
                {PATTERNS[p]}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="button" disabled={song.length >= MAX_SONG} onClick={() => setSong([...song, pattern])}>
          Add {PATTERNS[pattern]}
        </button>
        <button type="button" className="button" disabled={song.length < 2} onClick={() => setSong(song.slice(0, -1))}>
          Remove last
        </button>
        <label className="check">
          <input type="checkbox" checked={songMode} onChange={(e) => setSongMode(e.target.checked)} />
          Play whole song
        </label>
      </div>
    </section>
  );
}

export default Arranger;
