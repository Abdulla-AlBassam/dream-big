"use client";

import { useEffect, useRef } from "react";
import { scroll, smoothstep, mix } from "../lib/scroll";

export function Manifesto() {
  const dreamRef = useRef<HTMLDivElement>(null);
  const bigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf: number;

    function loop() {
      const p = scroll.progress;

      if (dreamRef.current) {
        const enter = smoothstep(0.16, 0.32, p);
        const blurFront = smoothstep(0.42, 0.6, p);
        const exit = smoothstep(0.55, 0.7, p);
        const opacity = enter * (1 - exit);
        const blur = mix(20, 0, enter) + blurFront * 28;
        const scale = mix(0.92, 1.0, enter) + blurFront * 0.25;
        const ty = mix(40, 0, enter);
        dreamRef.current.style.opacity = String(opacity);
        dreamRef.current.style.filter = `blur(${blur}px)`;
        dreamRef.current.style.transform = `translate3d(-50%, calc(-50% + ${ty}px), 0) scale(${scale})`;
      }

      if (bigRef.current) {
        const enter = smoothstep(0.66, 0.82, p);
        const exit = smoothstep(0.93, 0.99, p);
        const opacity = enter * (1 - exit);
        const blur = mix(40, 0, enter);
        const scale = mix(0.7, 1.0, enter) + smoothstep(0.85, 0.95, p) * 0.15;
        bigRef.current.style.opacity = String(opacity);
        bigRef.current.style.filter = `blur(${blur}px)`;
        bigRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${scale})`;
      }

      raf = requestAnimationFrame(loop);
    }

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      <div
        ref={dreamRef}
        className="absolute top-1/2 left-1/2 will-change-[transform,filter,opacity]"
        style={{
          transform: "translate3d(-50%, -50%, 0)",
          opacity: 0,
        }}
      >
        <div className="text-white font-black tracking-[-0.04em] leading-[0.85]"
             style={{ fontSize: "clamp(120px, 22vw, 360px)" }}>
          DREAM
        </div>
      </div>

      <div
        ref={bigRef}
        className="absolute top-1/2 left-1/2 will-change-[transform,filter,opacity]"
        style={{
          transform: "translate3d(-50%, -50%, 0)",
          opacity: 0,
        }}
      >
        <div className="text-white font-black tracking-[-0.05em] leading-[0.8]"
             style={{ fontSize: "clamp(180px, 38vw, 620px)" }}>
          BIG
        </div>
      </div>
    </div>
  );
}
