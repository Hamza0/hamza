"use client";

import { useEffect, useRef } from "react";

// Inspired by Magic UI's Flickering Grid. A small, independently implemented
// top-of-page canvas; motion is intentionally limited to the opening moments.
export function TopFlickeringGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cellSize = 4;
    const squareSize = 2;
    const duration = 4800;
    let cols = 0, rows = 0;
    let cells = new Float32Array(0);
    let frame = 0, start = 0, last = 0;
    let inView = true;
    let disposed = false;

    function paintCell(i: number) {
      if (!ctx || !cols) return;
      const x = (i % cols) * cellSize;
      const y = Math.floor(i / cols) * cellSize;
      ctx.clearRect(x, y, cellSize, cellSize);
      ctx.globalAlpha = cells[i];
      ctx.fillRect(x, y, squareSize, squareSize);
    }

    function repaint() {
      if (!canvas || !ctx) return;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = window.getComputedStyle(canvas).color;
      cols = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);
      cells = new Float32Array(cols * rows);
      for (let i = 0; i < cells.length; i++) {
        cells[i] = Math.random() * 0.23;
        paintCell(i);
      }
      ctx.globalAlpha = 1;
    }

    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    function tick(time: number) {
      frame = 0;
      if (disposed || reducedMotion.matches || !inView || document.hidden) return;
      if (!start) start = time;
      if (time - start >= duration) return;
      if (time - last >= 100 && ctx && cells.length) {
        last = time;
        const updates = Math.ceil(cells.length * 0.035);
        for (let i = 0; i < updates; i++) {
          const index = Math.floor(Math.random() * cells.length);
          cells[index] = Math.random() * 0.23;
          paintCell(index);
        }
        ctx.globalAlpha = 1;
      }
      frame = requestAnimationFrame(tick);
    }

    function syncMotion() {
      stop();
      if (!disposed && inView && !document.hidden && !reducedMotion.matches &&
          (!start || performance.now() - start < duration)) {
        frame = requestAnimationFrame(tick);
      }
    }

    const sizeObserver = new ResizeObserver(repaint);
    sizeObserver.observe(canvas);
    const themeObserver = new MutationObserver(repaint);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    });
    visibilityObserver.observe(canvas);
    document.addEventListener("visibilitychange", syncMotion);
    reducedMotion.addEventListener("change", syncMotion);
    repaint();
    syncMotion();

    return () => {
      disposed = true;
      stop();
      sizeObserver.disconnect();
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", syncMotion);
      reducedMotion.removeEventListener("change", syncMotion);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[88px] overflow-hidden sm:h-[112px]"
      style={{ maskImage: "linear-gradient(to bottom, black, transparent)", WebkitMaskImage: "linear-gradient(to bottom, black, transparent)" }}
    >
      <canvas ref={canvasRef} className="block h-full w-full text-foreground" />
    </div>
  );
}
