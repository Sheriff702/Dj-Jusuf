import React from "react";
import { KEYS, SCALES } from "../audio/theory";

function Slider({ label, value, min, max, unit = "", onChange }) {
  return (
    <label className="slider">
      <span>
        {label} <output>{`${value}${unit}`}</output>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Transport({ project, change, player, undo, canUndo }) {
  const set = (field) => (value) => change((p) => ({ ...p, [field]: value }), field);
  return (
    <section className="transport" aria-label="Playback and sound">
      <button type="button" className={`play ${player.playing ? "play--on" : ""}`} onClick={player.playing ? player.stop : player.start}>
        {player.playing ? "Stop" : "Play"}
      </button>
      <Slider label="Tempo" unit=" BPM" min={60} max={180} value={project.bpm} onChange={set("bpm")} />
      <Slider label="Swing" unit="%" min={0} max={60} value={project.swing} onChange={set("swing")} />
      <Slider label="Filter" unit="%" min={0} max={100} value={project.filter} onChange={set("filter")} />
      <Slider label="Echo" unit="%" min={0} max={100} value={project.echo} onChange={set("echo")} />
      <label className="field">
        Key
        <select value={project.key} onChange={(e) => set("key")(Number(e.target.value))}>
          {KEYS.map((key, i) => (
            <option key={key} value={i}>
              {key}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Scale
        <select value={project.scale} onChange={(e) => set("scale")(e.target.value)}>
          {Object.entries(SCALES).map(([id, { label }]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className="button" onClick={undo} disabled={!canUndo}>
        Undo
      </button>
    </section>
  );
}

export default Transport;
