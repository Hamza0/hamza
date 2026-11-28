"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { cn } from "@/lib/utils";

// Magic UI Animated Beam concept adapted to a compact three-node flow.
// https://magicui.design/docs/components/animated-beam
// A static SVG track remains readable without JavaScript or motion.
export function AnimatedBeam({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const visible = useInView(ref, { once: true });
  return (
    <svg ref={ref} viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 h-11 w-full", className)}>
      <g fill="none" stroke="currentColor" strokeWidth="1.5" className="text-border">
        <path d="M 50 22 H 150" vectorEffect="non-scaling-stroke" />
        <path d="M 150 22 H 250" vectorEffect="non-scaling-stroke" />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-[hsl(var(--note-accent))]">
        <path d="M 50 22 H 150" pathLength="100" vectorEffect="non-scaling-stroke" className="note-flow-beam" data-active={visible} />
        <path d="M 150 22 H 250" pathLength="100" vectorEffect="non-scaling-stroke" className="note-flow-beam note-flow-beam-second" data-active={visible} />
      </g>
    </svg>
  );
}
