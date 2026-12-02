import { useCallback, useEffect, useRef, useState } from "react";
import { createEngine, stepLength } from "../audio/engine";
import { STEPS } from "../audio/project";

const IDLE = { step: -1, pattern: -1, bar: -1 };

// Plays the open pattern in a loop, or the whole song.
export function usePlayer(project, pattern, songMode) {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(IDLE);
  const audio = useRef(null);
  const timer = useRef(null);
  const live = useRef({});
  live.current = { project, pattern, songMode };

  const getAudio = useCallback(() => {
    if (!audio.current) {
      const Context = window.AudioContext || window.webkitAudioContext;
      const ctx = new Context();
      audio.current = { ctx, engine: createEngine(ctx) };
      audio.current.engine.apply(live.current.project);
    }
    audio.current.ctx.resume();
    return audio.current;
  }, []);

  const stop = useCallback(() => {
    clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
    setPosition(IDLE);
  }, []);

  const start = useCallback(() => {
    if (timer.current) return;
    const { ctx, engine } = getAudio();
    let next = null;
    let step = 0;
    let bar = 0;
    const queue = [];
    timer.current = setInterval(() => {
      if (ctx.state !== "running") return;
      if (next === null || next < ctx.currentTime) next = ctx.currentTime + 0.05;
      const ahead = document.hidden ? 1.3 : 0.12;
      while (next < ctx.currentTime + ahead) {
        const now = live.current;
        if (now.songMode && bar >= now.project.song.length) bar = 0;
        const playingPattern = now.songMode ? now.project.song[bar] : now.pattern;
        engine.playStep(now.project, playingPattern, step, next);
        queue.push({ at: next, step, pattern: playingPattern, bar: now.songMode ? bar : -1 });
        next += stepLength(now.project.bpm);
        step += 1;
        if (step === STEPS) {
          step = 0;
          bar += 1;
        }
      }
      let shown = null;
      while (queue.length && queue[0].at <= ctx.currentTime) shown = queue.shift();
      if (shown) setPosition(shown);
    }, 25);
    setPlaying(true);
  }, [getAudio]);

  // Plays one sound right away.
  const tap = useCallback(
    (id, row) => {
      const { ctx, engine } = getAudio();
      const time = ctx.currentTime + 0.005;
      if (row === undefined) engine.playDrum(id, time);
      else engine.playNote(id, row, time, live.current.project);
    },
    [getAudio]
  );

  // Lets people hear a sound when they place it, if nothing is playing.
  const preview = useCallback(
    (id, row) => {
      if (!timer.current) tap(id, row);
    },
    [tap]
  );

  useEffect(() => {
    if (audio.current) audio.current.engine.apply(project);
  }, [project]);

  useEffect(
    () => () => {
      clearInterval(timer.current);
      timer.current = null;
      if (audio.current) audio.current.ctx.close();
      audio.current = null;
    },
    []
  );

  return { playing, position, start, stop, preview, tap };
}
