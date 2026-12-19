"use client";
import { Maximize2, Minus, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { useMedia } from "@/lib/use-media";
import { nearest, type Frames } from "./use-frames";

const MAX_ZOOM = 3;
/** Frames per millisecond. Keeps a hard flick to about a third of a turn. */
const MAX_SPEED = 0.035;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const wrap = (v: number, n: number) => ((v % n) + n) % n;

interface Props {
  frames: Frames;
  /** First frame, shown straight away while the sequence loads. */
  poster: string;
  alt: string;
  tone: "light" | "dark";
  startAt?: number;
  /** Turns once on its own when ready, to show that it can be turned. */
  intro?: boolean;
  onExpand?: (frame: number) => void;
  onClose?: () => void;
  fill?: boolean;
}

/**
 * Draws one frame of the sequence at a time to a canvas.
 * Position is a float in frames, so a drag keeps its momentum after release.
 */
export function Stage({ frames, poster, alt, tone, startAt = 0, intro = false, onExpand, onClose, fill = false }: Props) {
  const { images, total, loaded, settled } = frames;
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const pos = useRef(startAt);
  const speed = useRef(0);
  const raf = useRef(0);
  const view = useRef({ zoom: 1, x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: 0, t: 0, pinch: 0, zoom: 1 });
  const touched = useRef(false);

  const [frame, setFrame] = useState(Math.round(startAt) % total);
  const [zoom, setZoomState] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [hint, setHint] = useState(true);

  const ready = settled >= total && loaded > 1;
  const failed = settled >= total && loaded <= 1;

  const draw = useCallback(() => {
    const c = canvas.current;
    const el = box.current;
    if (!c || !el) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(el.clientWidth * dpr);
    const h = Math.round(el.clientHeight * dpr);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const index = wrap(Math.round(pos.current), total);
    setFrame(index);
    const img = nearest(images.current, index, total);
    const g = c.getContext("2d");
    if (!img || !g) return;
    const v = view.current;
    const s = Math.min(w / img.naturalWidth, h / img.naturalHeight) * v.zoom;
    const iw = img.naturalWidth * s;
    const ih = img.naturalHeight * s;
    g.imageSmoothingQuality = "high";
    g.clearRect(0, 0, w, h);
    g.drawImage(img, (w - iw) / 2 + v.x * dpr, (h - ih) / 2 + v.y * dpr, iw, ih);
  }, [images, total]);

  // Redraw when frames arrive or the box changes size
  useEffect(draw, [draw, loaded]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [draw]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const glide = useCallback(() => {
    cancelAnimationFrame(raf.current);
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(now - last, 48);
      last = now;
      pos.current += speed.current * dt;
      speed.current *= Math.exp(-dt / 320);
      draw();
      if (Math.abs(speed.current) > 0.0012) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [draw]);

  // One slow turn on arrival, cancelled by any input
  useEffect(() => {
    if (!intro || !ready || reduced || touched.current) return;
    const from = pos.current;
    let start = 0;
    const step = (now: number) => {
      if (touched.current) return;
      start ||= now;
      const t = Math.min((now - start) / 2600, 1);
      pos.current = from + total * (1 - Math.pow(1 - t, 3));
      draw();
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [intro, ready, reduced, total, draw]);

  const take = () => {
    touched.current = true;
    speed.current = 0;
    cancelAnimationFrame(raf.current);
    setHint(false);
  };

  const setView = useCallback(
    (z: number, x: number, y: number) => {
      const el = box.current;
      if (!el) return;
      const nz = clamp(z, 1, MAX_ZOOM);
      const mx = (el.clientWidth * (nz - 1)) / 2;
      const my = (el.clientHeight * (nz - 1)) / 2;
      view.current = { zoom: nz, x: clamp(x, -mx, mx), y: clamp(y, -my, my) };
      setZoomState(nz);
      draw();
    },
    [draw],
  );

  /** Zooms while keeping the point under the cursor where it is. */
  const zoomAt = useCallback(
    (z: number, cx?: number, cy?: number) => {
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = cx === undefined ? 0 : cx - r.left - r.width / 2;
      const py = cy === undefined ? 0 : cy - r.top - r.height / 2;
      const v = view.current;
      const k = clamp(z, 1, MAX_ZOOM) / v.zoom;
      setView(v.zoom * k, px - (px - v.x) * k, py - (py - v.y) * k);
    },
    [setView],
  );

  // Wheel zoom in fullscreen only, so the page keeps scrolling normally. Needs a non-passive listener.
  useEffect(() => {
    const el = box.current;
    if (!el || !fill) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(view.current.zoom * Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [fill, zoomAt]);

  const spread = () => {
    const [a, b] = [...pointers.current.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };

  const down = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    take();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) gesture.current.moved = 0;
    if (pointers.current.size === 2) {
      gesture.current.pinch = spread().d;
      gesture.current.zoom = view.current.zoom;
      gesture.current.moved = 99;
    }
    gesture.current.t = e.timeStamp;
    setDragging(true);
  };

  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const p = pointers.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pointers.current.size === 2) {
      const s = spread();
      zoomAt((gesture.current.zoom * s.d) / Math.max(gesture.current.pinch, 1), s.x, s.y);
      return;
    }
    gesture.current.moved += Math.abs(dx) + Math.abs(dy);
    if (view.current.zoom > 1.02) {
      setView(view.current.zoom, view.current.x + dx, view.current.y + dy);
      return;
    }
    // Dragging across the full width turns the hoodie once. Dragging right turns its front to the right.
    const width = box.current?.clientWidth ?? 1;
    const delta = (-dx / Math.min(width, 900)) * total;
    const dt = Math.max(e.timeStamp - gesture.current.t, 1);
    gesture.current.t = e.timeStamp;
    speed.current = clamp(speed.current * 0.6 + (delta / dt) * 0.4, -MAX_SPEED, MAX_SPEED);
    pos.current += delta;
    draw();
  };

  const up = (e: RPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    if (pointers.current.size) return;
    setDragging(false);
    const held = e.timeStamp - gesture.current.t > 90;
    if (!held && !reduced && view.current.zoom <= 1.02) glide();
    else speed.current = 0;
  };

  const dark = tone === "dark";
  const control = `inline-flex size-11 items-center justify-center transition-colors duration-200 disabled:opacity-35 ${
    dark ? "bg-white text-black enabled:hover:bg-line" : "bg-white text-black enabled:hover:bg-black enabled:hover:text-white"
  }`;
  const degrees = Math.round((frame / total) * 360);

  return (
    <div className={`flex flex-col ${fill ? "h-full" : ""} ${dark ? "text-white" : "text-black"}`}>
      <div
        ref={box}
        data-testid="viewer-360"
        data-frame={frame}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onDoubleClick={(e) => zoomAt(view.current.zoom > 1.02 ? 1 : 2.2, e.clientX, e.clientY)}
        // Vertical swipes keep scrolling the page until the customer zooms in
        style={{ touchAction: zoom > 1.02 || fill ? "none" : "pan-y" }}
        className={`relative w-full select-none overflow-hidden ${fill ? "min-h-0 flex-1" : "aspect-[4/5] lg:aspect-auto lg:h-[calc(100dvh-12rem)] lg:max-h-[56rem] lg:min-h-[30rem]"} ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        {loaded === 0 && (
          // eslint-disable-next-line @next/next/no-img-element -- must be the exact file the canvas will draw
          <img src={poster} alt="" draggable={false} fetchPriority={intro ? "high" : "auto"} className="absolute inset-0 size-full object-contain" />
        )}
        <canvas ref={canvas} role="img" aria-label={alt} className="absolute inset-0 size-full" />

        <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2.5 text-micro font-medium sm:left-6 sm:top-6">
          <svg viewBox="0 0 32 16" className="h-4 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M21 12.6c5.3-.7 9-2.5 9-4.6C30 5.200 23.7 3 16 3S2 5.200 2 8s6.3 5 14 5" />
            <path d="m12.8 9.8 3.400 3.200-3.400 3" />
          </svg>
          360° VIEW
        </div>
        <p aria-hidden="true" className={`pointer-events-none absolute left-4 top-10 text-sm transition-opacity duration-500 sm:left-6 sm:top-12 ${hint && ready && zoom <= 1.02 ? "opacity-70" : "opacity-0"}`}>Drag to turn</p>

        {onClose ? (
          <button type="button" aria-label="Close fullscreen" data-autofocus onPointerDown={(e) => e.stopPropagation()} onClick={onClose} className={`${control} absolute right-4 top-4 sm:right-6 sm:top-6`}>
            <X className="size-5" />
          </button>
        ) : null}

        {!ready && !failed && (
          <div role="progressbar" aria-label="Loading 360° view" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((settled / total) * 100)} className="absolute inset-x-0 bottom-0 h-0.5 bg-current/20">
            <div className="h-full origin-left bg-current transition-transform duration-300" style={{ transform: `scaleX(${settled / total})` }} />
          </div>
        )}
        {failed && <p className="absolute inset-x-0 bottom-5 text-center text-sm">The 360° view didn’t load. Refresh the page to try again.</p>}
      </div>

      <div className={`flex items-center gap-4 px-4 pb-4 pt-3 sm:gap-6 sm:px-6 sm:pb-6 ${fill ? "mx-auto w-full max-w-3xl" : ""}`}>
        <input
          type="range" min={0} max={total - 1} step={1} value={frame} aria-label="Turn the hoodie" aria-valuetext={`${degrees} degrees`}
          onChange={(e) => {
            take();
            pos.current = Number(e.target.value);
            draw();
          }}
          className="scrub min-w-0 flex-1"
        />
        <output className="w-10 text-right max-[350px]:hidden text-sm tabular-nums">{degrees}°</output>
        <div className="flex gap-px">
          <button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => { take(); zoomAt(zoom - 0.6); }} className={control}><Minus className="size-4" /></button>
          <button type="button" aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => { take(); zoomAt(zoom + 0.6); }} className={control}><Plus className="size-4" /></button>
          {onExpand && (
            <button type="button" aria-label="Open fullscreen" onClick={() => { take(); onExpand(frame); }} className={control}><Maximize2 className="size-4" /></button>
          )}
        </div>
      </div>
    </div>
  );
}
