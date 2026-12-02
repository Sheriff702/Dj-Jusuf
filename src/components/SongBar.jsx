import React, { useState } from "react";
import { encodeProject } from "../audio/project";
import { buildPreset, PRESETS } from "../audio/presets";
import { renderSong } from "../audio/engine";
import { encodeWav } from "../audio/wav";

// Song name, starting points, share link and download.
function SongBar({ project, change, onNewSong }) {
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#song=${encodeProject(project)}`;
    try {
      await navigator.clipboard.writeText(url);
      setLink("");
      setMessage("Link copied.");
    } catch {
      setLink(url);
      setMessage("Copy this link:");
    }
  };

  const download = async () => {
    setBusy(true);
    setLink("");
    setMessage("Making the sound file.");
    try {
      const url = URL.createObjectURL(encodeWav(await renderSong(project)));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${project.name.trim().replace(/[^\p{L}\p{N} _-]/gu, "") || "song"}.wav`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setMessage("Song downloaded.");
    } catch {
      setMessage("The file could not be made. Try a shorter song.");
    }
    setBusy(false);
  };

  return (
    <div className="songbar">
      <label className="field field--name">
        Song name
        <input value={project.name} maxLength={40} onChange={(e) => change({ name: e.target.value }, "name")} />
      </label>
      <div className="songbar__group" role="group" aria-label="Start from">
        <span>Start from</span>
        {Object.entries(PRESETS).map(([id, { label }]) => (
          <button
            type="button"
            key={id}
            className="button"
            onClick={() => {
              change(() => buildPreset(id));
              onNewSong();
              setMessage(`${label} loaded. Undo brings your song back.`);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="songbar__group">
        <button type="button" className="button" onClick={share}>
          Copy link
        </button>
        <button type="button" className="button button--main" onClick={download} disabled={busy}>
          Download song
        </button>
      </div>
      <p className="songbar__message" role="status">
        {message}
      </p>
      {link && <input className="songbar__link" readOnly value={link} aria-label="Song link" onFocus={(e) => e.target.select()} />}
    </div>
  );
}

export default SongBar;
