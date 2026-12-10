"use client";

import React, { useState } from "react";
import { GirihBackground } from "./GirihBackground";

const PALETTES = [
  { name: "Lapis", background: "#0a0b0e", line: "#eeebe3", accent: "#3d66fa" },
  { name: "Turquoise", background: "#071113", line: "#e6f1ef", accent: "#1fb5a8" },
  { name: "Saffron", background: "#100c07", line: "#f3ece0", accent: "#e0a43a" },
] as const;

export const GirihBackgroundDemo: React.FC = () => {
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [readout, setReadout] = useState("r/R 0.765 · {8/2}");
  const palette = PALETTES[paletteIndex] ?? PALETTES[0];

  return (
    <div
      className="relative isolate w-full max-w-5xl mx-auto h-[520px] overflow-hidden rounded-2xl border border-white/10"
      style={{ backgroundColor: palette.background }}
    >
      <GirihBackground
        background={palette.background}
        lineColor={palette.line}
        accentColor={palette.accent}
        onReadout={setReadout}
        className="-z-10"
      />

      <div className="flex h-full flex-col justify-between p-8 md:p-12" style={{ color: palette.line }}>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] opacity-60">
          Girih lattice · WebGL2
        </p>

        <div>
          <h3 className="max-w-md text-4xl font-medium leading-[1.05] tracking-tight md:text-5xl">
            Geometry as a<br />
            <span className="italic" style={{ color: palette.accent }}>
              living surface.
            </span>
          </h3>
          <p className="mt-4 max-w-sm text-sm opacity-70">
            Move the cursor over the right side. The stars open around the light and ripple
            outward. When the pointer is idle, the light drifts on its own.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2" role="group" aria-label="Palette">
            {PALETTES.map((item, index) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setPaletteIndex(index)}
                aria-pressed={index === paletteIndex}
                className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors"
                style={{
                  borderColor: index === paletteIndex ? item.accent : "rgba(255,255,255,0.14)",
                  color: palette.line,
                }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.accent }} />
                {item.name}
              </button>
            ))}
          </div>
          <span className="font-mono text-[11px] opacity-60" aria-live="off">
            {readout}
          </span>
        </div>
      </div>
    </div>
  );
};
