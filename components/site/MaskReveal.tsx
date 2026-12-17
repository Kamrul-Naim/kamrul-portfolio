"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { maskReveal, site } from "@/lib/data/site";

/**
 * The normal photo at the bottom, the masked version on top, revealed through a round lens that eases
 * toward the cursor (lerp 0.18). Lens radius: 20% of the frame on hover, 32% while pressed, 0 on leave.
 * Until the AI-edited photo is supplied (maskReveal.maskImage), a drawn placeholder cowl stands in.
 */
export default function MaskReveal() {
  const frame = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = frame.current!;
    const layer = top.current!;
    const lens = ring.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const k = reduce ? 1 : 0.18;
    let x = 0.5,
      y = 0.35,
      r = 0;
    let tx = x,
      ty = y,
      tr = 0;
    let raf = 0;

    const render = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const rp = r * w;
      const mask = `radial-gradient(circle ${rp}px at ${x * w}px ${y * h}px, #000 98%, transparent 100%)`;
      layer.style.maskImage = mask;
      layer.style.webkitMaskImage = mask;
      lens.style.transform = `translate3d(${x * w - rp}px, ${y * h - rp}px, 0)`;
      lens.style.width = lens.style.height = `${rp * 2}px`;
      lens.style.opacity = r > 0.01 ? "1" : "0";
    };
    const loop = () => {
      x += (tx - x) * k;
      y += (ty - y) * k;
      r += (tr - r) * k;
      render();
      if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tr - r) > 0.0005) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const aim = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width;
      ty = (e.clientY - b.top) / b.height;
    };
    const onEnter = (e: PointerEvent) => {
      aim(e);
      if (r < 0.01) {
        x = tx;
        y = ty;
      }
      if (e.pointerType === "mouse") tr = 0.2;
      kick();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !el.hasPointerCapture(e.pointerId)) return;
      aim(e);
      kick();
    };
    const onDown = (e: PointerEvent) => {
      aim(e);
      if (e.pointerType !== "mouse") {
        el.setPointerCapture(e.pointerId);
        x = tx;
        y = ty;
      }
      tr = 0.32;
      kick();
    };
    const onUp = (e: PointerEvent) => {
      tr = e.pointerType === "mouse" ? 0.2 : 0;
      kick();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        tr = 0;
        kick();
      }
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    render();
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <figure>
      <div
        ref={frame}
        data-cursor="hide"
        className="relative aspect-[720/897] touch-none select-none overflow-hidden rounded-[28px] border border-line bg-panel"
      >
        <Image src={site.portrait} alt={`${site.name}, smiling, in a dark suit and tie`} width={720} height={897} className="h-full w-full object-cover" draggable={false} />

        {/* the masked version, revealed through the lens */}
        <div ref={top} aria-hidden className="absolute inset-0 bg-panel [mask-image:radial-gradient(circle_0px_at_50%_35%,#000,transparent)]">
          {maskReveal.maskImage ? (
            <Image src={maskReveal.maskImage} alt="" width={720} height={897} className="h-full w-full object-cover" draggable={false} />
          ) : (
            <PlaceholderCowl />
          )}
        </div>

        <div ref={ring} aria-hidden className="pointer-events-none absolute left-0 top-0 rounded-full border border-white/70 opacity-0 shadow-[0_0_0_1px_rgba(0,0,0,0.25)] transition-opacity duration-300" />
      </div>
      <figcaption className="label-mono mt-4 text-[11px] text-body">
        <span className="hidden [@media(hover:hover)]:inline">Hover the photo</span>
        <span className="[@media(hover:hover)]:hidden">Touch and drag on the photo</span>
      </figcaption>
    </figure>
  );
}

/** A simple drawn cowl in the hero's colours, lined up with the portrait, until the real image arrives. */
function PlaceholderCowl() {
  return (
    <div className="relative h-full w-full">
      <Image src={site.portrait} alt="" width={720} height={897} className="h-full w-full object-cover grayscale-[0.35] brightness-[0.82]" draggable={false} />
      <svg viewBox="0 0 720 897" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="cowl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3a3a42" />
            <stop offset="0.45" stopColor="#1c1c21" />
            <stop offset="1" stopColor="#0c0c0f" />
          </linearGradient>
        </defs>
        <path
          fill="url(#cowl)"
          fillRule="evenodd"
          d="M200 352 C192 250 206 150 246 104 L232 6 L296 78 Q340 64 386 78 L452 6 L436 104 C476 150 490 250 482 352
             L476 398 L424 356 Q398 330 372 342 Q340 358 308 342 Q282 330 258 356 L206 398 Z
             M252 268 Q286 244 328 266 Q290 284 252 268 Z
             M362 264 Q402 242 438 264 Q402 282 362 264 Z"
        />
        <path d="M258 120 Q300 92 340 96" stroke="rgba(255,255,255,0.18)" strokeWidth="5" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}
