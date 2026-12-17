"use client";
import { useEffect, useRef } from "react";

/*
  Cursor follower: a 5px dot exactly on the mouse, a 34px ring that trails (lerp 0.2)
  and a faint 40px halo that trails more (lerp 0.12). Over links, buttons and the ID card the ring
  grows to 56px and turns the accent colour. The real cursor stays visible.
  Off on touch devices and with reduced motion.
*/
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    const d = dot.current!;
    const r = ring.current!;
    const h = halo.current!;
    let mx = -100,
      my = -100,
      rx = mx,
      ry = my,
      hx = mx,
      hy = my;
    let raf = 0;
    let seen = false;

    const loop = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      hx += (mx - hx) * 0.12;
      hy += (my - hy) * 0.12;
      d.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      h.style.transform = `translate3d(${hx}px, ${hy}px, 0)`;
      if (Math.abs(mx - hx) + Math.abs(my - hy) > 0.1) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!seen) {
        seen = true;
        rx = hx = mx;
        ry = hy = my;
        document.documentElement.dataset.cursor = "on";
      }
      const t = e.target as Element | null;
      const zone = t?.closest?.("[data-cursor]")?.getAttribute("data-cursor");
      const active = !!t?.closest?.("a, button, label, input, textarea, select, [data-cursor='grab'], [data-cursor='view']");
      const hidden = zone === "hide";
      for (const el of [d, r, h]) el.dataset.state = hidden ? "hidden" : active ? "active" : "idle";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onLeave = () => {
      for (const el of [d, r, h]) el.dataset.state = "hidden";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const base = "pointer-events-none fixed left-0 top-0 z-[90] hidden [html[data-cursor=on]_&]:block data-[state=hidden]:opacity-0";
  return (
    <div aria-hidden>
      <div ref={halo} data-state="hidden" className={base}>
        <span className="block h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.05] transition-[opacity] duration-300" />
      </div>
      <div ref={ring} data-state="hidden" className={`${base} group transition-opacity duration-200`}>
        <span className="block h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 transition-[width,height,border-color,box-shadow] duration-300 ease-out group-data-[state=active]:h-14 group-data-[state=active]:w-14 group-data-[state=active]:border-accent group-data-[state=active]:shadow-[0_0_24px_rgba(255,59,47,0.45)]" />
      </div>
      <div ref={dot} data-state="hidden" className={`${base} transition-opacity duration-200`}>
        <span className="block h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
      </div>
    </div>
  );
}
