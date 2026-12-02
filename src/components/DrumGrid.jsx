import React from "react";
import { DRUMS, STEPS, toggleDrum } from "../audio/project";
import TrackControls from "./TrackControls";

const steps = Array.from({ length: STEPS }, (_, i) => i);

function DrumGrid({ project, change, pattern, position, preview }) {
  const { drums } = project.patterns[pattern];
  const now = position.pattern === pattern ? position.step : -1;
  const toggle = (id, step) => {
    if (!(drums[id] & (1 << step))) preview(id);
    change((p) => ({
      ...p,
      patterns: p.patterns.map((old, i) =>
        i === pattern ? { ...old, drums: { ...old.drums, [id]: toggleDrum(old.drums[id], step) } } : old
      ),
    }));
  };

  return (
    <section className="panel panel--drums">
      <h2>Drums</h2>
      {DRUMS.map(({ id, label }) => (
        <div className="row" key={id} role="group" aria-label={label}>
          <div className="row__head">
            <span className="row__name">{label}</span>
            <TrackControls id={id} label={label} project={project} change={change} />
          </div>
          <div className="scroll">
            <div className="steps">
              {steps.map((step) => (
                <button
                  type="button"
                  key={step}
                  className={`pad ${step === now ? "pad--now" : ""}`}
                  aria-pressed={Boolean(drums[id] & (1 << step))}
                  aria-label={`${label}, step ${step + 1}`}
                  onClick={() => toggle(id, step)}
                />
              ))}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

export default DrumGrid;
