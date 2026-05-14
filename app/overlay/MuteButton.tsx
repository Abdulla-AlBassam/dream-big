"use client";

import { useEffect, useRef, useState } from "react";
import { audio, scroll, smoothstep } from "../lib/scroll";

export function MuteButton() {
  const [muted, setMuted] = useState(false);
  const wrapRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    audio.muted = muted;
  }, [muted]);

  useEffect(() => {
    let raf: number;
    function loop() {
      const p = scroll.progress;
      const o = smoothstep(0.04, 0.12, p) * (1 - smoothstep(0.94, 0.99, p));
      if (wrapRef.current) {
        wrapRef.current.style.opacity = String(o);
        wrapRef.current.style.pointerEvents = o > 0.3 ? "auto" : "none";
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <button
      ref={wrapRef}
      onClick={() => setMuted((m) => !m)}
      className="fixed top-7 right-8 z-40 cursor-pointer text-white/40 hover:text-white/80 transition-colors"
      style={{ opacity: 0, pointerEvents: "none" }}
      aria-label={muted ? "Unmute" : "Mute"}
    >
      <span className="text-[10px] tracking-[0.4em] uppercase font-medium">
        {muted ? "sound off" : "sound on"}
      </span>
    </button>
  );
}
