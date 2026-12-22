"use client";

import { useEffect, useRef, useState } from "react";
import { Voice } from "react-iconly";

const MAX = 60;

/** Enregistre la voix dans l'appli (60 s max) et la place dans le champ fichier `audio` du formulaire. */
export function VoiceRecorder() {
  const input = useRef<HTMLInputElement>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [state, setState] = useState<"idle" | "recording" | "done">("idle");
  const [seconds, setSeconds] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  // Calculé après le premier affichage : le serveur ne connaît pas le micro du navigateur.
  const [canRecord, setCanRecord] = useState(false);
  useEffect(() => setCanRecord("MediaRecorder" in window && !!navigator.mediaDevices), []);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); if (url) URL.revokeObjectURL(url); }, [url]);

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const r = new MediaRecorder(stream);
      rec.current = r;
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = r.mimeType || "audio/webm";
        const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        const file = new File(chunks, `fredonnement.${ext}`, { type });
        const dt = new DataTransfer();
        dt.items.add(file);
        if (input.current) input.current.files = dt.files;
        setUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(file); });
        setState("done");
      };
      r.start();
      setSeconds(0);
      setState("recording");
      timer.current = setInterval(() => setSeconds((s) => { if (s + 1 >= MAX) stop(); return s + 1; }), 1000);
    } catch {
      setError("Le micro n'est pas accessible. Autorise-le dans ton navigateur, ou choisis un fichier ci-dessous.");
    }
  }

  function stop() {
    if (timer.current) clearInterval(timer.current);
    if (rec.current && rec.current.state !== "inactive") rec.current.stop();
  }

  function reset() {
    if (input.current) input.current.value = "";
    setUrl(null);
    setState("idle");
  }

  const mm = `0:${String(seconds).padStart(2, "0")}`;
  return (
    <div className="space-y-3 rounded-2xl border border-white/15 bg-night-900 p-4 text-center">
      {canRecord && state !== "done" && (
        <>
          <button type="button" onClick={state === "recording" ? stop : start}
            aria-label={state === "recording" ? "Arrêter l'enregistrement" : "Commencer à fredonner"}
            className={`mx-auto flex size-24 items-center justify-center rounded-full text-night-950 ${state === "recording" ? "bg-danger motion-safe:animate-pulse" : "bg-lilac-300"}`}>
            {state === "recording" ? <span className="size-7 rounded-md bg-night-950" /> : <Voice set="bold" size={40} primaryColor="currentColor" />}
          </button>
          <p className="text-sm text-text-2">
            {state === "recording" ? `Je t'écoute… ${mm} / 1:00 · touche pour arrêter` : "Touche et fredonne ta mélodie ou ton idée (1 minute max)"}
          </p>
        </>
      )}
      {state === "done" && url && (
        <div className="space-y-3">
          <audio controls src={url} className="w-full" />
          <button type="button" onClick={reset} className="text-sm text-primary underline">Refaire l&apos;enregistrement</button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <div className={state === "done" ? "hidden" : "space-y-1 text-left"}>
        <label htmlFor="audio" className="text-xs text-text-3">{canRecord ? "Ou choisis un fichier audio" : "Fichier audio (facultatif)"}</label>
        <input ref={input} id="audio" name="audio" type="file" accept="audio/*" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-night-700 file:px-4 file:py-2 file:text-white" />
      </div>
    </div>
  );
}
