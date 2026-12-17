"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { hero, site } from "@/lib/data/site";

/*
  A crew-pass ID card on a lanyard. Verlet rope, 12 segments:
  gravity 0.55, damping 0.982, max speed 16 px/frame, and a constraint that only pulls (never pushes),
  so the strap is firm rather than rubbery. Visitors can grab, pull and throw the card.
*/

const SEGMENTS = 12;
const GRAVITY = 0.55;
const DAMPING = 0.982;
const MAX_SPEED = 16;
const ITERATIONS = 16;

type P = { x: number; y: number; px: number; py: number };

// deterministic barcode widths
const BARS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 2];

export default function IdCard() {
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const textPath = useRef<SVGPathElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const host = wrap.current!;
    const el = card.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let pts: P[] = [];
    let seg = 20;
    let anchorX = 0;
    let cardW = 250;
    let cardH = 360;
    let drop = 0; // extra offset used only for the drop-in on load
    let dropV = 0;
    let dropping = false;
    let drag: { id: number; ox: number; oy: number; x: number; y: number } | null = null;
    let raf = 0;
    let still = 0;
    let running = false;
    let shown = reduce;

    function layout(keep: boolean) {
      const w = host.clientWidth;
      const mobile = w < 768;
      cardW = el.offsetWidth;
      cardH = el.offsetHeight;
      anchorX = mobile ? w / 2 : Math.min(w * 0.76, w - cardW / 2 - 48);
      const rope = mobile ? 110 : Math.max(150, Math.min(240, window.innerHeight * 0.24));
      seg = rope / SEGMENTS;
      if (keep && pts.length) {
        pts[0].x = pts[0].px = anchorX;
        return;
      }
      pts = Array.from({ length: SEGMENTS + 1 }, (_, i) => ({ x: anchorX, y: i * seg, px: anchorX, py: i * seg }));
      if (caption.current) {
        caption.current.style.left = `${anchorX}px`;
        caption.current.style.top = `${rope + cardH + 28}px`;
      }
    }

    function step() {
      const last = pts.length - 1;
      for (let i = 1; i <= last; i++) {
        const p = pts[i];
        if (drag && i === last) continue;
        let vx = (p.x - p.px) * DAMPING;
        let vy = (p.y - p.py) * DAMPING;
        const sp = Math.hypot(vx, vy);
        if (sp > MAX_SPEED) {
          vx *= MAX_SPEED / sp;
          vy *= MAX_SPEED / sp;
        }
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + GRAVITY;
      }
      if (drag) {
        const p = pts[last];
        p.px = p.x;
        p.py = p.y;
        p.x = drag.x - drag.ox;
        p.y = drag.y - drag.oy;
      }
      // constraints: only pull when stretched
      for (let k = 0; k < ITERATIONS; k++) {
        pts[0].x = anchorX;
        pts[0].y = 0;
        for (let i = 0; i < last; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          if (d <= seg) continue;
          const diff = (d - seg) / d;
          const aFixed = i === 0;
          const bFixed = !!drag && i + 1 === last;
          if (aFixed && bFixed) continue;
          if (aFixed) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else if (bFixed) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }
      // keep the card on screen
      const p = pts[last];
      const maxY = host.clientHeight - cardH * 0.6;
      if (p.y > maxY) p.y = maxY;
      p.x = Math.max(cardW / 2 + 8, Math.min(host.clientWidth - cardW / 2 - 8, p.x));

      if (dropping) {
        dropV += -drop * 0.05;
        dropV *= 0.88;
        drop += dropV;
        if (Math.abs(drop) < 0.3 && Math.abs(dropV) < 0.3) {
          drop = 0;
          dropping = false;
        }
      }
    }

    function draw() {
      const last = pts.length - 1;
      const shifted = pts.map((p, i) => ({ x: p.x, y: i === 0 ? p.y : p.y + drop * (i / last) }));
      // smooth curve through the rope points, extended above the screen
      let d = `M ${shifted[0].x} -40 L ${shifted[0].x} ${shifted[0].y}`;
      for (let i = 1; i < shifted.length - 1; i++) {
        const mx = (shifted[i].x + shifted[i + 1].x) / 2;
        const my = (shifted[i].y + shifted[i + 1].y) / 2;
        d += ` Q ${shifted[i].x} ${shifted[i].y} ${mx} ${my}`;
      }
      const end = shifted[last];
      d += ` L ${end.x} ${end.y}`;
      path.current?.setAttribute("d", d);
      textPath.current?.setAttribute("d", d);

      const prev = shifted[last - 1];
      const angle = Math.atan2(end.x - prev.x, end.y - prev.y);
      el.style.transform = `translate3d(${end.x - cardW / 2}px, ${end.y}px, 0) rotate(${(-angle * 180) / Math.PI}deg)`;
      el.style.opacity = shown ? "1" : "0";
      if (caption.current) caption.current.style.opacity = shown ? "1" : "0";
    }

    function frame() {
      step();
      draw();
      const moving = pts.some((p) => Math.abs(p.x - p.px) + Math.abs(p.y - p.py) > 0.03);
      still = moving || drag || dropping ? 0 : still + 1;
      if (still > 40) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function wake() {
      if (running || reduce) return;
      running = true;
      still = 0;
      raf = requestAnimationFrame(frame);
    }

    layout(false);
    draw();

    let startTimer = 0;
    if (!reduce) {
      // start above the screen by rope length + card height + 60px, then drop and bounce after the loader
      drop = -(seg * SEGMENTS + cardH + 60);
      draw();
      startTimer = window.setTimeout(() => {
        dropping = true;
        shown = true;
        // a small sideways nudge so it swings a little on landing
        const last = pts[pts.length - 1];
        last.px = last.x - 3;
        wake();
      }, 1000);
    }

    // dragging
    const toLocal = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      e.preventDefault();
      const { x, y } = toLocal(e);
      const end = pts[pts.length - 1];
      drag = { id: e.pointerId, ox: x - end.x, oy: y - end.y, x, y };
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
      dropping = false;
      drop = 0;
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { x, y } = toLocal(e);
      drag.x = x;
      drag.y = y;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      el.style.cursor = "";
      // scale the throw down so the card can't fly off the screen
      const end = pts[pts.length - 1];
      end.px = end.x - (end.x - end.px) * 0.35;
      end.py = end.y - (end.y - end.py) * 0.35;
      wake();
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    const ro = new ResizeObserver(() => {
      layout(true);
      if (reduce) {
        layout(false);
        draw();
      }
      wake();
    });
    ro.observe(host);

    // pause while the hero is off screen
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) {
        cancelAnimationFrame(raf);
        running = false;
      } else wake();
    });
    io.observe(host);

    return () => {
      clearTimeout(startTimer);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <path ref={path} fill="none" stroke="#ff3b2f" strokeWidth={15} strokeLinecap="round" />
        <path ref={textPath} id="strap-path" fill="none" stroke="none" />
        <text className="fill-white/90 font-mono text-[8.5px] font-medium tracking-[0.18em]" dy={3}>
          <textPath href="#strap-path" startOffset="40">
            {hero.strap.repeat(6)}
          </textPath>
        </text>
      </svg>

      <div
        ref={card}
        data-cursor="grab"
        role="img"
        aria-label={`ID card: ${site.name}, ${site.role}. You can drag it.`}
        className="pointer-events-auto absolute left-0 top-0 w-[184px] origin-top cursor-grab touch-none select-none opacity-0 md:w-[250px]"
      >
        {/* metal clip and slot */}
        <div aria-hidden className="absolute -top-[18px] left-1/2 h-[26px] w-[34px] -translate-x-1/2 rounded-[6px] bg-[linear-gradient(180deg,#e8e6e1,#9c9a95_55%,#d6d3cd)] shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
          <div className="absolute inset-x-[7px] top-[6px] h-[5px] rounded-full bg-[#3a3835]" />
        </div>
        <div className="relative rounded-[18px] bg-cream p-3 text-cream-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.85),0_2px_0_rgba(255,255,255,0.6)_inset] md:p-4">
          {/* perforated edge */}
          <div aria-hidden className="pointer-events-none absolute inset-[6px] rounded-[13px] border border-dashed border-black/15" />
          <div aria-hidden className="mx-auto mb-2 h-[7px] w-[46px] rounded-full bg-black/80 md:mb-3" />
          <div className="flex items-center justify-between font-mono text-[8.5px] tracking-[0.14em] md:text-[10px]">
            <span>DEV PASS</span>
            <span className="text-accent">● LIVE</span>
          </div>
          <div className="relative mt-2 aspect-[4/4.2] overflow-hidden rounded-[8px] bg-[#d9d6d0] md:mt-3">
            <Image
              src={site.portrait}
              alt=""
              width={360}
              height={448}
              priority
              draggable={false}
              className="h-full w-full object-cover object-[50%_22%]"
            />
            {/* viewfinder corners */}
            {["left-2 top-2 border-l-2 border-t-2", "right-2 top-2 border-r-2 border-t-2", "bottom-2 left-2 border-b-2 border-l-2", "bottom-2 right-2 border-b-2 border-r-2"].map((c) => (
              <span key={c} aria-hidden className={`absolute h-3.5 w-3.5 border-white/90 ${c}`} />
            ))}
          </div>
          <p className="mt-3 font-mono text-[8.5px] tracking-[0.14em] text-accent md:text-[10px]">{site.role.toUpperCase()}</p>
          <p className="mt-0.5 text-[20px] font-semibold leading-tight tracking-[-0.04em] md:text-[26px]">{site.name}</p>
          <div className="mt-2 flex items-end justify-between gap-2">
            <span className="font-mono text-[8px] tracking-[0.1em] text-black/55 md:text-[9px]">{hero.cardId}</span>
            <span aria-hidden className="flex h-5 items-stretch gap-[1.5px] md:h-6">
              {BARS.map((w, i) => (
                <span key={i} className="bg-cream-ink" style={{ width: w }} />
              ))}
            </span>
          </div>
        </div>
      </div>

      <p ref={caption} aria-hidden className="label-mono absolute -translate-x-1/2 whitespace-nowrap text-[10px] text-body/70 opacity-0 transition-opacity duration-700 delay-700">
        Grab the card ↑
      </p>
    </div>
  );
}
