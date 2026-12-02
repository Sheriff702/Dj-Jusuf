import React, { useEffect, useRef, useState } from "react";
import { SYNTHS } from "./audio/project";
import { useProject } from "./hooks/useProject";
import { usePlayer } from "./hooks/usePlayer";
import Hero from "./components/Hero.jsx";
import Transport from "./components/Transport.jsx";
import Arranger from "./components/Arranger.jsx";
import DrumGrid from "./components/DrumGrid.jsx";
import NoteGrid from "./components/NoteGrid.jsx";
import SongBar from "./components/SongBar.jsx";

function App() {
  const { project, change, undo, canUndo, shared: openedLink } = useProject();
  const [pattern, setPattern] = useState(0);
  const [songMode, setSongMode] = useState(false);
  const player = usePlayer(project, pattern, songMode);
  const { playing, start, stop } = player;
  const hero = useRef(null);
  const studio = useRef(null);
  const [inStudio, setInStudio] = useState(false);

  // Shared songs open straight in the studio.
  useEffect(() => {
    if (openedLink) studio.current.scrollIntoView({ behavior: "instant" });
  }, [openedLink]);

  // The floating play button and Space belong to the studio, not the hero.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInStudio(entry.intersectionRatio < 0.5), {
      threshold: [0, 0.5, 1],
    });
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);

  // Space plays and stops, unless a control that uses Space has focus.
  useEffect(() => {
    const onKey = (event) => {
      const tag = event.target.tagName;
      if (inStudio && event.code === "Space" && !["INPUT", "SELECT", "BUTTON", "A", "TEXTAREA"].includes(tag)) {
        event.preventDefault();
        (playing ? stop : start)();
      }
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key === "z" && tag !== "INPUT") {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inStudio, playing, start, stop, undo]);

  const shared = { project, change, pattern, position: player.position, preview: player.preview };

  return (
    <>
      <Hero ref={hero} tap={player.tap} active={!inStudio} />
      <div id="studio" ref={studio} className={inStudio || playing ? "studio studio--open" : "studio"}>
        <div className="top">
          <h2>Make your own track</h2>
          <p>Tap the pads, then press play.</p>
        </div>
        <Transport project={project} change={change} player={player} undo={undo} canUndo={canUndo} />
        <main>
          <SongBar project={project} change={change} onNewSong={() => setPattern(0)} />
          <Arranger {...shared} setPattern={setPattern} songMode={songMode} setSongMode={setSongMode} />
          <DrumGrid {...shared} />
          <div className="synths">
            {SYNTHS.map((track) => (
              <NoteGrid key={track.id} track={track} {...shared} />
            ))}
          </div>
        </main>
        <footer>Your song is saved in this browser.</footer>
      </div>
    </>
  );
}

export default App;
