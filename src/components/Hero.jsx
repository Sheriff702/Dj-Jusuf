import React, { forwardRef, useCallback, useEffect, useRef, useState } from "react";

// Every letter is a pad. Synth pads have a `row` (the note to play).
const LETTERS = [
  { letter: "S", sound: "kick" },
  { letter: "H", sound: "hat" },
  { letter: "E", sound: "snare" },
  { letter: "R", sound: "bass", row: 0 },
  { letter: "I", sound: "melody", row: 4 },
  { letter: "F", sound: "clap" },
  { letter: "F", sound: "open" },
  { letter: "B", sound: "kick" },
  { letter: "E", sound: "chords", row: 0 },
  { letter: "A", sound: "chords", row: 3 },
  { letter: "T", sound: "tom" },
  { letter: "Z", sound: "melody", row: 7 },
].map((pad, index) => ({ ...pad, index }));

const FIRST_ROW = 7;

const Hero = forwardRef(function Hero({ tap, active }, ref) {
  const [hits, setHits] = useState(() => LETTERS.map(() => 0));
  const lastOf = useRef({});

  const hit = useCallback(
    ({ index, sound, row }) => {
      tap(sound, row);
      setHits((old) => old.map((n, i) => (i === index ? n + 1 : n)));
    },
    [tap]
  );

  // Typing a letter plays it. Letters used twice (E, F) take turns.
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (event) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const pads = LETTERS.filter(({ letter }) => letter === event.key.toUpperCase());
      if (!pads.length) return;
      const turn = lastOf.current[pads[0].letter] || 0;
      lastOf.current[pads[0].letter] = turn + 1;
      hit(pads[turn % pads.length]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, hit]);

  return (
    <header className="hero" ref={ref}>
      <h1 className="hidden">Sheriff Beatz</h1>
      <div className="hero__pads">
        {LETTERS.map((pad) => (
          <button
            type="button"
            key={pad.index}
            className={`key ${pad.index < FIRST_ROW ? "" : "key--beatz"}`}
            style={{ "--i": pad.index }}
            aria-label={`${pad.letter}, play ${pad.sound}`}
            onPointerDown={() => hit(pad)}
            onClick={(event) => event.detail === 0 && hit(pad)}
          >
            <span key={hits[pad.index]} className={hits[pad.index] ? "key__face key__face--hit" : "key__face"}>
              {pad.letter}
            </span>
          </button>
        ))}
        <a className="hero__start" href="#studio">
          Make music
          <span aria-hidden="true">↓</span>
        </a>
      </div>
      <p className="hero__help">Play the letters with your mouse, finger or keyboard. Then build your own song.</p>
    </header>
  );
});

export default Hero;
