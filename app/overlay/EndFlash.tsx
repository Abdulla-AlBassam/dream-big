"use client";

import { useEffect, useRef } from "react";
import { scroll, smoothstep } from "../lib/scroll";

export function EndFlash() {
  const flashRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const replayRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf: number;
    function loop() {
      const p = scroll.progress;

      if (burstRef.current) {
        const o = smoothstep(0.88, 0.95, p) * (1 - smoothstep(0.97, 1.0, p));
        burstRef.current.style.opacity = String(o);
      }

      if (flashRef.current) {
        const o = smoothstep(0.955, 0.985, p);
        flashRef.current.style.opacity = String(o);
      }

      if (lockupRef.current) {
        const o = smoothstep(0.97, 0.995, p);
        const ty = (1 - o) * 14;
        lockupRef.current.style.opacity = String(o);
        lockupRef.current.style.transform = `translate3d(0, ${ty}px, 0)`;
      }

      if (replayRef.current) {
        const o = smoothstep(0.985, 0.998, p);
        replayRef.current.style.opacity = String(o);
        replayRef.current.style.pointerEvents = o > 0.5 ? "auto" : "none";
      }

      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  function replay() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <div
        ref={burstRef}
        className="pointer-events-none fixed inset-0 z-20 mix-blend-screen"
        style={{
          opacity: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.95) 0%, rgba(255,240,220,0.4) 30%, transparent 70%)",
        }}
      />
      <div
        ref={flashRef}
        className="pointer-events-none fixed inset-0 z-30 bg-white"
        style={{ opacity: 0 }}
      />
      <div
        ref={lockupRef}
        className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
        style={{ opacity: 0 }}
      >
        <div
          className="text-black italic font-light text-center will-change-[transform,opacity]"
          style={{
            fontFamily: "var(--font-fraunces)",
            fontSize: "clamp(40px, 6vw, 96px)",
            letterSpacing: "-0.02em",
          }}
        >
          dream big.
        </div>
      </div>
      <button
        ref={replayRef}
        onClick={replay}
        className="fixed bottom-10 left-1/2 z-40 -translate-x-1/2 cursor-pointer"
        style={{ opacity: 0, pointerEvents: "none" }}
      >
        <span className="text-black/60 text-[10px] tracking-[0.4em] uppercase hover:text-black transition-colors">
          ↑ again
        </span>
      </button>
    </>
  );
}
