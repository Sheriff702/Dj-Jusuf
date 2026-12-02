import React from "react";

function TrackControls({ id, label, project, change }) {
  const muted = project.muted[id];
  return (
    <>
      <button
        type="button"
        className="mute"
        aria-pressed={muted}
        aria-label={`Mute ${label}`}
        onClick={() => change((p) => ({ ...p, muted: { ...p.muted, [id]: !muted } }))}
      >
        {muted ? "Muted" : "Mute"}
      </button>
      <input
        className="volume"
        type="range"
        min="0"
        max="100"
        value={project.volume[id]}
        aria-label={`${label} volume`}
        onChange={(e) => {
          const value = Number(e.target.value);
          change((p) => ({ ...p, volume: { ...p.volume, [id]: value } }), `volume-${id}`);
        }}
      />
    </>
  );
}

export default TrackControls;
