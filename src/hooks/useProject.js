import { useCallback, useEffect, useRef, useState } from "react";
import { cleanProject, decodeProject } from "../audio/project";
import { buildPreset } from "../audio/presets";

const STORAGE = "sheriff-beatz";

function readLink() {
  const match = window.location.hash.match(/^#song=(.+)$/);
  return match ? decodeProject(match[1]) : null;
}

function readSaved() {
  try {
    const saved = window.localStorage.getItem(STORAGE);
    if (saved) return cleanProject(JSON.parse(saved));
  } catch {
    // Storage is blocked or the saved song is unreadable: start fresh.
  }
  return null;
}

// Song state with undo and automatic saving in this browser.
export function useProject() {
  const [linked] = useState(readLink);
  const [project, setProject] = useState(() => linked || readSaved() || buildPreset("house"));
  const [past, setPast] = useState([]);
  const last = useRef({ label: "", time: 0 });

  // `label` groups fast repeated changes (dragging a slider) into one undo.
  const change = useCallback(
    (update, label = "") => {
      const next = typeof update === "function" ? update(project) : { ...project, ...update };
      const now = Date.now();
      const grouped = label && label === last.current.label && now - last.current.time < 800;
      last.current = { label, time: now };
      if (!grouped) setPast((old) => [...old.slice(-49), project]);
      setProject(next);
    },
    [project]
  );

  const undo = useCallback(() => {
    if (!past.length) return;
    last.current = { label: "", time: 0 };
    setProject(past[past.length - 1]);
    setPast(past.slice(0, -1));
  }, [past]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE, JSON.stringify(project));
      } catch {
        // Saving is optional.
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [project]);

  // A shared link is only read once, so later edits are not overwritten on reload.
  useEffect(() => {
    if (window.location.hash.startsWith("#song=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  return { project, change, undo, canUndo: past.length > 0, shared: Boolean(linked) };
}
