"use client";

import { useEffect, useRef, useState } from "react";
import { scroll, audio, smoothstep } from "../lib/scroll";

export function AudioGate() {
  const [started, setStarted] = useState(false);
  const gateRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!started || !ctxRef.current) return;

    let raf: number;
    function loop() {
      const p = scroll.progress;
      const target =
        smoothstep(0.0, 0.1, p) * 0.6 +
        smoothstep(0.6, 0.9, p) * 0.3 -
        smoothstep(0.96, 1.0, p) * 0.9;
      const final = audio.muted ? 0 : Math.max(0, target);
      if (masterRef.current && ctxRef.current) {
        masterRef.current.gain.linearRampToValueAtTime(
          final,
          ctxRef.current.currentTime + 0.08
        );
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [started]);

  function begin() {
    if (started) return;

    type WindowWithWebkit = Window & {
      webkitAudioContext?: typeof AudioContext;
    };
    const Ctx =
      window.AudioContext ??
      (window as WindowWithWebkit).webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const reverb = ctx.createConvolver();
    reverb.buffer = makeImpulseResponse(ctx, 4.5, 3.5);

    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    reverb.connect(wet);
    wet.connect(master);

    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.35;
    dryBus.connect(master);

    const droneFreqs = [55, 82.41, 110, 165, 220];
    droneFreqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "sine" : "sawtooth";
      osc.frequency.value = freq;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.05 + i * 0.02;
      lfoGain.gain.value = 1.5;
      lfo.connect(lfoGain).connect(osc.detune);

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 800 - i * 80;
      lp.Q.value = 0.7;

      const oscGain = ctx.createGain();
      oscGain.gain.value = i === 0 ? 0.5 : 0.12 / Math.sqrt(i + 1);

      osc.connect(lp).connect(oscGain);
      oscGain.connect(reverb);
      oscGain.connect(dryBus);

      osc.start();
      lfo.start();
    });

    const noise = ctx.createBufferSource();
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const noiseHP = ctx.createBiquadFilter();
    noiseHP.type = "highpass";
    noiseHP.frequency.value = 6000;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.025;

    noise.connect(noiseHP).connect(noiseGain).connect(reverb);
    noise.start();

    ctxRef.current = ctx;
    masterRef.current = master;
    setStarted(true);

    if (gateRef.current) {
      gateRef.current.style.transition = "opacity 1.4s ease";
      gateRef.current.style.opacity = "0";
      gateRef.current.style.pointerEvents = "none";
      setTimeout(() => {
        if (gateRef.current) gateRef.current.style.display = "none";
      }, 1500);
    }
  }

  return (
    <div
      ref={gateRef}
      onClick={begin}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black cursor-pointer select-none"
    >
      <div className="text-center">
        <div className="text-white/40 text-[10px] tracking-[0.5em] uppercase mb-6">
          headphones recommended
        </div>
        <div
          className="text-white font-light"
          style={{
            fontFamily: "var(--font-fraunces)",
            fontSize: "clamp(28px, 4vw, 64px)",
            letterSpacing: "-0.02em",
            fontStyle: "italic",
          }}
        >
          begin
        </div>
        <div className="mt-6 text-white/30 text-[10px] tracking-[0.4em] uppercase">
          click anywhere
        </div>
      </div>
    </div>
  );
}

function makeImpulseResponse(ctx: AudioContext, duration: number, decay: number) {
  const len = ctx.sampleRate * duration;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
  }
  return buf;
}
