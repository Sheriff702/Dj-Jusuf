import React from "react";
import { ROWS, STEPS, toggleNote } from "../audio/project";
import { noteName } from "../audio/theory";
import TrackControls from "./TrackControls";

const steps = Array.from({ length: STEPS }, (_, i) => i);
const rows = Array.from({ length: ROWS }, (_, i) => ROWS - 1 - i);

function NoteGrid({ track, project, change, pattern, position, preview }) {
  const { id, label, mono, sounds } = track;
  const notes = project.patterns[pattern].notes[id];
  const now = position.pattern === pattern ? position.step : -1;
  const toggle = (step, row) => {
    if (!(notes[step] & (1 << row))) preview(id, row);
    change((p) => ({
      ...p,
      patterns: p.patterns.map((old, i) =>
        i === pattern
          ? {
              ...old,
              notes: { ...old.notes, [id]: old.notes[id].map((c, s) => (s === step ? toggleNote(c, row, mono) : c)) },
            }
          : old
      ),
    }));
  };

  return (
    <section className={`panel panel--${id}`}>
      <div className="panel__head">
        <h2>{label}</h2>
        <label className="field">
          Sound
          <select
            value={project.sound[id]}
            onChange={(e) => {
              const { value } = e.target;
              change((p) => ({ ...p, sound: { ...p.sound, [id]: value } }));
            }}
          >
            {Object.entries(sounds).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <TrackControls id={id} label={label} project={project} change={change} />
      </div>
      <div className="scroll">
        <div className="notes">
          {rows.map((row) => {
            const name = noteName(row, project.key, project.scale);
            return (
              <div className="notes__row" key={row} role="group" aria-label={`${label} ${name}, note ${row + 1}`}>
                <span className="notes__name" aria-hidden="true">
                  {name}
                </span>
                {steps.map((step) => (
                  <button
                    type="button"
                    key={step}
                    className={`pad pad--note ${step === now ? "pad--now" : ""}`}
                    aria-pressed={Boolean(notes[step] & (1 << row))}
                    aria-label={`${name}, step ${step + 1}`}
                    onClick={() => toggle(step, row)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default NoteGrid;
