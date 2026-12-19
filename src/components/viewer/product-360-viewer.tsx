"use client";
import { useInView } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { framePath } from "@/lib/frames";
import { Stage } from "./stage";
import { useFrames } from "./use-frames";

export interface Product360ViewerProps {
  /** Folder in /public with a numbered sequence: 01.webp, 02.webp and so on. */
  framesPath: string;
  /** How many frames the folder holds. 24 to 36 gives a smooth turn. */
  frameCount: number;
  alt: string;
  tone?: "light" | "dark";
  intro?: boolean;
  className?: string;
}

/** Frame-based 360° product viewer with drag, swipe, momentum, pinch and button zoom, and fullscreen. */
export function Product360Viewer(props: Product360ViewerProps) {
  // A new sequence gets a fresh viewer: frames, position and zoom all reset together.
  return <Viewer key={props.framesPath} {...props} />;
}

function Viewer({ framesPath, frameCount, alt, tone = "light", intro = false, className = "" }: Product360ViewerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "400px" });
  const urls = useMemo(() => Array.from({ length: frameCount }, (_, i) => framePath(framesPath, i + 1)), [framesPath, frameCount]);
  const frames = useFrames(urls, near);
  const [full, setFull] = useState<number | null>(null);

  return (
    <div ref={ref} className={`${tone === "dark" ? "bg-black" : "studio"} ${className}`}>
      <Stage frames={frames} poster={urls[0]} alt={alt} tone={tone} intro={intro} onExpand={setFull} />
      <Modal open={full !== null} onClose={() => setFull(null)} label={`${alt}, fullscreen 360° view`} variant="full" className={tone === "dark" ? "bg-black" : "studio"}>
        <Stage frames={frames} poster={urls[0]} alt={alt} tone={tone} startAt={full ?? 0} onClose={() => setFull(null)} fill />
      </Modal>
    </div>
  );
}
