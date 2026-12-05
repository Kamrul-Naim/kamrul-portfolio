"use client";
import { useEffect, useRef } from "react";

/**
 * Fixed, full-screen star field drawn on a 2D canvas.
 * Three depth layers drift with scroll and pointer for a subtle parallax.
 * Cheap enough for mobile and works without WebGL.
 */
export default function StarField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, running = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    type Star = { x: number; y: number; r: number; z: number; tw: number; hue: number };
    let stars: Star[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(220, Math.round((w * h) / 7000));
      stars = Array.from({ length: count }, () => {
        const z = Math.random();
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.3 + z * 1.2,
          z,
          tw: Math.random() * Math.PI * 2,
          hue: Math.random() < 0.15 ? (Math.random() < 0.5 ? 190 : 265) : 220,
        };
      });
    };

    const draw = (t: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const scroll = window.scrollY;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const depth = 0.2 + s.z * 0.8;
        let y = (s.y - scroll * 0.06 * depth) % h;
        if (y < 0) y += h;
        const x = s.x + pointer.x * 14 * depth;
        const py = y + pointer.y * 14 * depth;
        const alpha = reduce ? 0.6 : 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.0012 + s.tw));
        ctx.beginPath();
        ctx.arc(x, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, 90%, 85%, ${alpha * (0.4 + s.z * 0.6)})`;
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      if (!running) return;
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      pointer.tx = e.clientX / w - 0.5;
      pointer.ty = e.clientY / h - 0.5;
    };
    const onVisibility = () => {
      running = !document.hidden && !reduce;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(loop);
    };

    resize();
    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (reduce) window.addEventListener("scroll", () => draw(0), { passive: true });
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#0d1330_0%,#04050d_60%)]" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="absolute -left-40 top-1/3 h-[32rem] w-[32rem] rounded-full bg-violet-600/10 blur-[120px]" />
      <div className="absolute -right-40 top-0 h-[28rem] w-[28rem] rounded-full bg-cyan-500/10 blur-[120px]" />
    </div>
  );
}
