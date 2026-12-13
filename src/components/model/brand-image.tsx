"use client";

import { useState } from "react";
import Image from "next/image";
import { Cpu } from "@phosphor-icons/react";

/** Small local marks should never leave an empty tile while loading or on failure. */
export function BrandImage({ src, pixels }: { src: string; pixels: number }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return <span className="relative inline-grid place-items-center" style={{ width: pixels, height: pixels }}>
    {!loaded || failed ? <Cpu aria-label="Model icon" size={pixels} weight="light" className="text-[var(--accent)]" /> : null}
    {!failed ? <Image src={src} alt="" width={pixels} height={pixels} loading="eager" unoptimized
      onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
      className={`absolute inset-0 object-contain ${loaded ? "opacity-100" : "opacity-0"}`}
      style={{ width: pixels, height: pixels }} /> : null}
  </span>;
}
