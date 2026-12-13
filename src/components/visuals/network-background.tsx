"use client";

import { useEffect, useRef } from "react";

type ParticleInstance = { pJS: { fn: { vendors: { destroypJS: () => void } } } };
type ParticleWindow = Window & {
  particlesJS?: (id: string, config: Record<string, unknown>) => void;
  pJSDom?: ParticleInstance[];
};
let library: Promise<void> | undefined;
function loadLibrary() {
  return library ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/vendor/particles.min.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => { script.remove(); library = undefined; reject(new Error("Background unavailable")); };
    document.head.appendChild(script);
  });
}

/** Unmodified particles.js 2.0.0 (MIT), by Vincent Garreau. */
export function NetworkBackground() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const w = window as ParticleWindow;
    let cancelled = false;
    let generation = 0;
    let instance: ParticleInstance | undefined;
    let resizeTimer: ReturnType<typeof setTimeout>;
    const destroy = () => {
      instance?.pJS.fn.vendors.destroypJS();
      instance = undefined;
      w.pJSDom = [];
    };
    const update = async () => {
      const current = ++generation;
      destroy();
      if (reduced.matches) return;
      try {
        await loadLibrary();
        if (cancelled || current !== generation || reduced.matches || !host.current) return;
        w.particlesJS?.(host.current.id, {
          particles: {
            number: { value: window.innerWidth < 640 ? 48 : 90, density: { enable: true, value_area: 900 } },
            color: { value: "#64efc0" },
            shape: { type: "circle" },
            opacity: { value: 0.7, random: true },
            size: { value: 2.2, random: true },
            line_linked: { enable: true, distance: 170, color: "#23b7ae", opacity: 0.48, width: 1 },
            move: { enable: true, speed: 2.4, direction: "none", random: false, straight: false, out_mode: "out", bounce: false },
          },
          interactivity: { detect_on: "canvas", events: { onhover: { enable: false }, onclick: { enable: false }, resize: false } },
          retina_detect: true,
        });
        instance = w.pJSDom?.[w.pJSDom.length - 1];
      } catch { /* Keep the static theme if Canvas is unavailable. */ }
    };
    const resized = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => void update(), 200); };
    void update();
    reduced.addEventListener("change", update);
    window.addEventListener("resize", resized);
    return () => { cancelled = true; generation++; clearTimeout(resizeTimer); reduced.removeEventListener("change", update); window.removeEventListener("resize", resized); destroy(); };
  }, []);
  return <div className="network-scene" aria-hidden="true"><div id="elysiumapi-network" ref={host} className="network-scene__canvas" /><div className="network-scene__shade" /></div>;
}

