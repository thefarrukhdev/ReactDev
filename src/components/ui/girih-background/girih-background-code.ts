// Generated from GirihBackground.tsx: keep in sync by regenerating, not by hand.
export const girihBackgroundCode = `"use client";

/**
 * GirihBackground: a live WebGL2 background built from the 8-fold
 * star-and-cross girih lattice of Samarkand tilework (Shah-i-Zinda, Registan).
 *
 * - The star inner radius breathes over time and ripples out from a soft
 *   "lamp" that follows the cursor and wanders when the pointer is idle.
 * - The lattice draws itself in from \`origin\` with a glowing wavefront.
 * - It fades toward the copy side and dims as it scrolls out of view.
 * - It pauses off-screen or in a background tab, honours
 *   prefers-reduced-motion (one still frame), and falls back to a static SVG
 *   lattice without WebGL2 or after a context loss.
 *
 * Self-contained: React + WebGL2 only, no packages. Place it inside a
 * \`position: relative\` container; it fills it absolutely.
 */

import { useEffect, useRef, type CSSProperties } from "react";

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

export type GirihFade = "auto" | "left" | "bottom" | "none";

export interface GirihBackgroundProps {
  /** Base colour (hex). Default: near-black ink. */
  background?: string;
  /** Resting line colour (hex). Default: warm paper. */
  lineColor?: string;
  /** Lamp, glaze and reveal-edge colour (hex). Default: lapis blue. */
  accentColor?: string;
  /**
   * Where the reveal starts and the lamp rests, as fractions of the box
   * (0..1, from the top-left). Default: [0.72, 0.55], right of centre.
   */
  origin?: readonly [number, number];
  /**
   * Readability fade toward the copy. "auto" fades the left on wide boxes
   * and the bottom on narrow ones. Default: "auto".
   */
  fade?: GirihFade;
  /** The lamp follows a mouse pointer. Default: true. */
  interactive?: boolean;
  /** Dim and open the stars as the box scrolls out of the top. Default: true. */
  scrollExit?: boolean;
  /** Fixed cell size in CSS px. Default: responsive (64 / 84 / 104). */
  cellSize?: number;
  /** Receives a short live description of the star shape, about 6 times a second. */
  onReadout?: (text: string) => void;
  className?: string;
  style?: CSSProperties;
}

const DEFAULTS = {
  background: "#0a0b0e",
  lineColor: "#eeebe3",
  accentColor: "#3d66fa",
  origin: [0.72, 0.55] as const,
};

/* -------------------------------------------------------------------------- */
/* Geometry                                                                   */
/* -------------------------------------------------------------------------- */

/** Outer star radius as a fraction of the cell (tips touch the edge midpoints). */
const OUTER = 0.5;
/** {8/3} sharp star. */
const INNER_MIN = 0.21;
/** {8/2} classic khatam star: R·cos45°/cos22.5°. */
const INNER_CLASSIC = 0.3827;
/** Near-octagon. */
const INNER_MAX = 0.44;

function innerAt(timeSeconds: number, scroll: number): number {
  const breathe = 0.5 + 0.5 * Math.sin(timeSeconds * 0.18);
  const base = INNER_MIN + (INNER_CLASSIC - INNER_MIN) * (0.35 + 0.65 * breathe);
  return base + (INNER_MAX - base) * clamp01(scroll);
}

function starName(ratio: number): string {
  if (ratio < 0.56) return "{8/3}";
  if (ratio < 0.84) return "{8/2}";
  return "≈ octagon";
}

function readout(inner: number): string {
  const ratio = inner / OUTER;
  return \`r/R \${ratio.toFixed(3)} · \${starName(ratio)}\`;
}

function responsiveCell(width: number): number {
  if (width < 640) return 64;
  if (width < 1100) return 84;
  return 104;
}

function octagramPath(cx: number, cy: number, outer: number, inner: number): string {
  const r = (v: number) => (Math.round(v * 1000) / 1000).toString();
  const points: string[] = [];
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    const b = a + Math.PI / 8;
    points.push(\`\${r(cx + outer * Math.cos(a))} \${r(cy + outer * Math.sin(a))}\`);
    points.push(\`\${r(cx + inner * Math.cos(b))} \${r(cy + inner * Math.sin(b))}\`);
  }
  return \`M\${points.join("L")}Z\`;
}

/* -------------------------------------------------------------------------- */
/* Small utilities                                                            */
/* -------------------------------------------------------------------------- */

type Rgb = readonly [number, number, number];

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** "#abc" | "#aabbcc" → linear 0..1 triplet; falls back on malformed input. */
function hexToRgb(hex: string, fallback: string): Rgb {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match?.[1]) return hexToRgb(fallback, DEFAULTS.background);
  const raw = match[1];
  const full = raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw;
  const n = Number.parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

/** 0 while the box is fully in view, 1 once it has scrolled out the top. */
function scrollProgress(element: HTMLElement): number {
  const rect = element.getBoundingClientRect();
  return rect.height > 0 ? clamp01(-rect.top / rect.height) : 0;
}

/* -------------------------------------------------------------------------- */
/* Lamp: eases toward the pointer, wanders on a Lissajous path when idle     */
/* -------------------------------------------------------------------------- */

const LAMP_IDLE_MS = 2600;
const LAMP_FOLLOW = 0.14;
const LAMP_DRIFT = 0.025;
const LAMP_FADE = 0.05;

interface LampState {
  x: number;
  y: number;
  on: number;
}

function createLamp(autonomous: boolean) {
  const s: LampState = { x: 0, y: 0, on: 0 };
  let tx = 0;
  let ty = 0;
  let targetOn = 0;
  let placed = false;
  let lastPointerAt = Number.NEGATIVE_INFINITY;

  return {
    home(x: number, y: number) {
      if (placed) return;
      placed = true;
      s.x = tx = x;
      s.y = ty = y;
    },
    pointTo(x: number, y: number, now: number) {
      tx = x;
      ty = y;
      targetOn = 1;
      lastPointerAt = now;
    },
    dim() {
      targetOn = 0.25;
    },
    step(now: number, t: number, cx: number, cy: number, w: number, h: number): LampState {
      const idle = now - lastPointerAt > LAMP_IDLE_MS;
      if (autonomous && idle) {
        tx = cx + w * 0.2 * Math.sin(t * 0.21);
        ty = cy + h * 0.26 * Math.sin(t * 0.33 + 1.3);
        targetOn = 0.85;
      }
      const follow = idle ? LAMP_DRIFT : LAMP_FOLLOW;
      s.x += (tx - s.x) * follow;
      s.y += (ty - s.y) * follow;
      s.on += (targetOn - s.on) * LAMP_FADE;
      return s;
    },
  };
}

/* -------------------------------------------------------------------------- */
/* GLSL                                                                       */
/* -------------------------------------------------------------------------- */

const VERTEX = /* glsl */ \`#version 300 es
void main() {
  // Fullscreen triangle, no buffers needed.
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
\`;

const FRAGMENT = /* glsl */ \`#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uLamp;
uniform float uLampOn;
uniform float uInner;
uniform float uCell;
uniform float uLineW;
uniform float uReveal;
uniform vec2 uOrigin;
uniform float uFadeAxis;
uniform float uFadeOn;
uniform float uExit;
uniform vec3 uInk;
uniform vec3 uLine;
uniform vec3 uLapis;

out vec4 outColor;

const float PI = 3.14159265359;
const float OUTER = 0.5;

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}

// x: distance to the octagram outline, y: 1 inside / 0 outside.
vec2 octagram(vec2 q, float outer, float inner) {
  float a = mod(atan(q.y, q.x), PI * 0.25);
  if (a > PI * 0.125) a = PI * 0.25 - a;
  vec2 p = length(q) * vec2(cos(a), sin(a));
  vec2 A = vec2(outer, 0.0);
  vec2 B = inner * vec2(cos(PI * 0.125), sin(PI * 0.125));
  vec2 e = B - A;
  float side = e.x * (p.y - A.y) - e.y * (p.x - A.x);
  float originSide = e.x * (-A.y) - e.y * (-A.x);
  float inside = step(0.0, side * originSide);
  return vec2(sdSegment(p, A, B), inside);
}

float stroke(float d, float w, float px) {
  return 1.0 - smoothstep(w * 0.5, w * 0.5 + px, d);
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 p = (frag - uRes * 0.5) / uCell;
  float px = 1.0 / uCell;
  float w = uLineW * px;

  float lampDist = length(frag - uLamp);
  float lampR = uCell * 2.4;
  float light = exp(-(lampDist * lampDist) / (2.0 * lampR * lampR)) * uLampOn;

  // Main lattice: per-cell inner radius ripples outward from the lamp.
  vec2 id = floor(p + 0.5);
  vec2 q = p - id;
  vec2 cellCentre = id * uCell + uRes * 0.5;
  float cellLampDist = length(cellCentre - uLamp) / uCell;
  float cellLight = exp(-(cellLampDist * cellLampDist) / 9.0) * uLampOn;
  float ripple = sin(cellLampDist * 1.1 - uTime * 1.4);
  float inner = clamp(uInner + ripple * 0.055 * cellLight, 0.19, 0.46);
  vec2 star = octagram(q, OUTER, inner);

  // Interlace stars on the cell corners.
  vec2 p2 = p - 0.5;
  vec2 q2 = p2 - floor(p2 + 0.5);
  vec2 star2 = octagram(q2, OUTER * 0.58, uInner * 0.58);

  // Blueprint grid on cell edges.
  vec2 gq = abs(q);
  float gridD = 0.5 - max(gq.x, gq.y);

  // Reveal wavefront from the origin.
  float diag = length(uRes);
  float wave = length(frag - uOrigin) / diag;
  float front = uReveal * 1.35 - 0.1;
  float visible = smoothstep(front, front - 0.14, wave);
  float edge = exp(-pow((wave - front) * 16.0, 2.0)) * step(0.001, uReveal) * (1.0 - step(1.0, uReveal));

  // Readability fade toward the copy (left on wide, bottom on tall).
  vec2 uv = frag / uRes;
  float maskX = mix(0.07, 1.0, smoothstep(0.18, 0.7, uv.x));
  float maskY = mix(0.07, 1.0, smoothstep(0.3, 0.85, uv.y));
  float mask = mix(1.0, mix(maskX, maskY, uFadeAxis), uFadeOn);
  float vignette = smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.2, 1.0)));

  float mainLine = stroke(star.x, w, px);
  float interLine = stroke(star2.x, w * 0.8, px);
  float gridLine = stroke(gridD, w * 0.7, px);

  float baseAlpha = mainLine * 0.14 + interLine * 0.06 + gridLine * 0.03;
  float litAlpha = mainLine * 0.95 + interLine * 0.38;

  vec3 col = uInk;
  float presence = visible * mask * vignette * (1.0 - uExit * 0.65);

  // Glaze: accent fill inside lit stars, with a soft radial sheen.
  float sheen = 1.0 - smoothstep(0.0, 0.5, length(q));
  col += uLapis * star.y * light * (0.10 + 0.12 * sheen) * visible;

  vec3 lineCol = mix(uLine, uLapis * 1.35, clamp(light * 1.4, 0.0, 1.0));
  float alpha = mix(baseAlpha, litAlpha, light) * presence;
  col = mix(col, lineCol, clamp(alpha, 0.0, 1.0));

  col += uLapis * edge * (mainLine * 0.9 + interLine * 0.4) * mask;

  // Film grain keeps dark gradients free of banding.
  col += (hash(frag + fract(uTime)) - 0.5) * 0.018;

  outColor = vec4(col, 1.0);
}
\`;

const UNIFORMS = [
  "uRes",
  "uTime",
  "uLamp",
  "uLampOn",
  "uInner",
  "uCell",
  "uLineW",
  "uReveal",
  "uOrigin",
  "uFadeAxis",
  "uFadeOn",
  "uExit",
  "uInk",
  "uLine",
  "uLapis",
] as const;

type Uniform = (typeof UNIFORMS)[number];

/* -------------------------------------------------------------------------- */
/* WebGL plumbing                                                             */
/* -------------------------------------------------------------------------- */

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const label = type === gl.VERTEX_SHADER ? "vertex" : "fragment";
  const shader = gl.createShader(type);
  if (!shader) throw new Error(\`createShader(\${label}) returned null\`);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || "no info log";
    gl.deleteShader(shader);
    throw new Error(\`\${label} shader compile failed: \${log}\`);
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  let fragment: WebGLShader;
  try {
    fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  } catch (error) {
    gl.deleteShader(vertex);
    throw error;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    throw new Error("createProgram returned null");
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || "no info log";
    gl.deleteProgram(program);
    throw new Error(\`Program link failed: \${log}\`);
  }
  return program;
}

const CONTEXT_ATTRIBUTES: WebGLContextAttributes = {
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
  powerPreference: "low-power",
  preserveDrawingBuffer: false,
};

const MAX_DPR = 1.75;
const REVEAL_MS = 2200;
const READOUT_INTERVAL_MS = 160;

interface Settings {
  ink: Rgb;
  line: Rgb;
  accent: Rgb;
  origin: readonly [number, number];
  fade: GirihFade;
  interactive: boolean;
  scrollExit: boolean;
  cellSize: number | undefined;
}

/* -------------------------------------------------------------------------- */
/* Static fallback                                                            */
/* -------------------------------------------------------------------------- */

function GirihFallback({ stroke, cell = 96 }: { stroke: string; cell?: number }) {
  const outer = OUTER * cell;
  const inner = INNER_CLASSIC * cell;
  const c = cell / 2;
  const star = octagramPath(c, c, outer, inner);
  const interlace = [
    [0, 0],
    [cell, 0],
    [0, cell],
    [cell, cell],
  ]
    .map(([x = 0, y = 0]) => octagramPath(x, y, outer * 0.58, inner * 0.58))
    .join("");
  const id = \`girih-fallback-\${cell}\`;

  return (
    <svg aria-hidden="true" focusable="false" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <defs>
        <pattern id={id} width={cell} height={cell} patternUnits="userSpaceOnUse" x="50%" y="50%">
          <path d={\`M0 0H\${cell}V\${cell}\`} fill="none" stroke={stroke} strokeOpacity={0.04} vectorEffect="non-scaling-stroke" />
          <path d={interlace} fill="none" stroke={stroke} strokeOpacity={0.07} vectorEffect="non-scaling-stroke" />
          <path d={star} fill="none" stroke={stroke} strokeOpacity={0.16} vectorEffect="non-scaling-stroke" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={\`url(#\${id})\`} />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function GirihBackground({
  background = DEFAULTS.background,
  lineColor = DEFAULTS.lineColor,
  accentColor = DEFAULTS.accentColor,
  origin = DEFAULTS.origin,
  fade = "auto",
  interactive = true,
  scrollExit = true,
  cellSize,
  onReadout,
  className,
  style,
}: GirihBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef(onReadout);

  const settingsRef = useRef<Settings>({
    ink: hexToRgb(background, DEFAULTS.background),
    line: hexToRgb(lineColor, DEFAULTS.lineColor),
    accent: hexToRgb(accentColor, DEFAULTS.accentColor),
    origin,
    fade,
    interactive,
    scrollExit,
    cellSize,
  });

  // Props flow into refs so changing them never rebuilds the GL context.
  const [originX, originY] = origin;
  useEffect(() => {
    readoutRef.current = onReadout;
    settingsRef.current = {
      ink: hexToRgb(background, DEFAULTS.background),
      line: hexToRgb(lineColor, DEFAULTS.lineColor),
      accent: hexToRgb(accentColor, DEFAULTS.accentColor),
      origin: [clamp01(originX), clamp01(originY)],
      fade,
      interactive,
      scrollExit,
      cellSize: cellSize && cellSize > 8 ? cellSize : undefined,
    };
  }, [onReadout, background, lineColor, accentColor, originX, originY, fade, interactive, scrollExit, cellSize]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const fallback = fallbackRef.current;
    if (!container || !canvas || !fallback) return;

    // A DOM toggle rather than state: no re-render on the hot path.
    const showFallback = () => {
      canvas.hidden = true;
      fallback.hidden = false;
    };

    const gl = canvas.getContext("webgl2", CONTEXT_ATTRIBUTES);
    if (!gl) {
      showFallback();
      return;
    }

    let program: WebGLProgram;
    try {
      program = createProgram(gl);
    } catch (error) {
      console.error("[GirihBackground]", error);
      showFallback();
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.useProgram(program);
    const u = Object.fromEntries(
      UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
    ) as Record<Uniform, WebGLUniformLocation | null>;

    const reduced = prefersReducedMotion();
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const lamp = createLamp(!reduced);
    const start = performance.now();

    let width = 1;
    let height = 1;
    let dpr = 1;
    let running = false;
    let disposed = false;
    let lost = false;
    let raf = 0;
    let lastReadoutAt = 0;
    let lastReadout = "";

    const draw = (now: number) => {
      const s = settingsRef.current;
      const exit = s.scrollExit ? scrollProgress(container) : 0;
      const elapsed = now - start;
      const time = reduced ? 0 : elapsed / 1000;
      const inner = reduced ? INNER_CLASSIC : innerAt(time, exit);
      const reveal = reduced ? 1 : Math.min(1, 1 - Math.pow(1 - elapsed / REVEAL_MS, 3));
      const ox = width * s.origin[0];
      const oy = height * s.origin[1];
      const light = lamp.step(now, time, ox, oy, width, height);

      const { width: pw, height: ph } = gl.canvas;
      gl.viewport(0, 0, pw, ph);
      gl.uniform2f(u.uRes, pw, ph);
      gl.uniform1f(u.uTime, time);
      // GL's y axis points up.
      gl.uniform2f(u.uLamp, light.x * dpr, (height - light.y) * dpr);
      gl.uniform1f(u.uLampOn, reduced ? 0 : light.on);
      gl.uniform1f(u.uInner, inner);
      gl.uniform1f(u.uCell, (s.cellSize ?? responsiveCell(width)) * dpr);
      gl.uniform1f(u.uLineW, Math.max(1, 1.1 * dpr));
      gl.uniform1f(u.uReveal, clamp01(reveal));
      gl.uniform2f(u.uOrigin, ox * dpr, (height - oy) * dpr);
      const axis = s.fade === "bottom" || (s.fade === "auto" && width < 900) ? 1 : 0;
      gl.uniform1f(u.uFadeAxis, axis);
      gl.uniform1f(u.uFadeOn, s.fade === "none" ? 0 : 1);
      gl.uniform1f(u.uExit, exit);
      gl.uniform3f(u.uInk, ...s.ink);
      gl.uniform3f(u.uLine, ...s.line);
      gl.uniform3f(u.uLapis, ...s.accent);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const report = readoutRef.current;
      if (report && now - lastReadoutAt > READOUT_INTERVAL_MS) {
        lastReadoutAt = now;
        const text = readout(inner);
        if (text !== lastReadout) {
          lastReadout = text;
          report(text);
        }
      }
    };

    const loop = (now: number) => {
      if (!running || disposed || lost) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const setRunning = (active: boolean) => {
      if (lost || disposed) return;
      if (reduced) {
        draw(performance.now());
        return;
      }
      if (active && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      } else if (!active && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      const [hx, hy] = settingsRef.current.origin;
      lamp.home(width * hx, height * hy);
      if (!lost && (reduced || !running)) draw(performance.now());
    };

    let inViewport = true;
    let tabVisible = document.visibilityState !== "hidden";
    const syncRunning = () => setRunning(inViewport && tabVisible);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const intersectionObserver = new IntersectionObserver((entries) => {
      inViewport = entries.some((entry) => entry.isIntersecting);
      syncRunning();
    });
    intersectionObserver.observe(container);

    const onVisibility = () => {
      tabVisible = document.visibilityState !== "hidden";
      syncRunning();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer || event.pointerType !== "mouse" || !settingsRef.current.interactive) return;
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        lamp.dim();
        return;
      }
      lamp.pointTo(x, y, performance.now());
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setRunning(false);
      lost = true;
      showFallback();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        backgroundColor: background,
        ...style,
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
      <div ref={fallbackRef} hidden>
        <GirihFallback stroke={lineColor} />
      </div>
    </div>
  );
}

export default GirihBackground;
`;
