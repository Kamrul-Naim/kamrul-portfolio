"use client";
import { useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/scroll";

/*
  A glossy black "let's collab" pill that floats at the bottom centre. When the cursor comes close,
  liquid tendrils reach out toward it, grab it, stretch and snap back.
  Built with an SVG goo filter (blur + alpha threshold) and specular lighting for the glossy 3D look.
  It only animates while the cursor is near; on touch screens it stays a still glossy pill.
*/

const W = 680;
const H = 300;
const CX = W / 2;
const CY = 232;
const PILL_W = 176;
const PILL_H = 54;
const REACH = 230; // how close the cursor must be before the liquid reacts

type Blob = { x: number; y: number; r: number; tx: number; ty: number; tr: number };

// three tendrils: one straight at the cursor and two that fan out slightly
const TENDRILS = [
  { angle: 0, len: 1, n: 6 },
  { angle: 0.42, len: 0.62, n: 4 },
  { angle: -0.42, len: 0.62, n: 4 },
];

export default function CollabButton() {
  const svg = useRef<SVGSVGElement>(null);
  const pill = useRef<SVGRectElement>(null);
  const label = useRef<SVGTextElement>(null);
  const blobEls = useRef<(SVGCircleElement | null)[]>([]);
  const [ready, setReady] = useState(false);

  const total = TENDRILS.reduce((s, t) => s + t.n, 0);

  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 2200);
    // phones: wait until the visitor scrolls past the hero buttons; everywhere: step aside at the contact card
    const wide = window.matchMedia("(min-width: 768px)");
    let atContact = false;
    const update = () => setShow(!atContact && (wide.matches || window.scrollY > window.innerHeight * 0.7));
    const contact = document.getElementById("contact");
    const io = new IntersectionObserver(([e]) => {
      atContact = e.isIntersecting;
      update();
    }, { rootMargin: "0px 0px -35% 0px" });
    if (contact) io.observe(contact);
    update();
    window.addEventListener("scroll", update, { passive: true });
    wide.addEventListener("change", update);
    return () => {
      clearTimeout(t);
      io.disconnect();
      window.removeEventListener("scroll", update);
      wide.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    const el = svg.current!;
    const blobs: Blob[] = Array.from({ length: total }, () => ({ x: CX, y: CY, r: 0, tx: CX, ty: CY, tr: 0 }));
    let px = CX,
      py = CY,
      ox = 0,
      oy = 0; // pill offset (stretch toward the cursor)
    let mx = -9999,
      my = -9999;
    let raf = 0;

    const loop = () => {
      const dx = mx - CX;
      const dy = my - CY;
      const dist = Math.hypot(dx, dy);
      const near = Math.max(0, 1 - Math.max(0, dist - PILL_W / 2) / REACH); // 0 far .. 1 touching
      const ang = Math.atan2(dy, dx);
      const grab = dist < PILL_W / 2 + 10;

      // pill leans toward the cursor, more when grabbed
      const pull = grab ? 0.16 : 0.07 * near;
      const tox = Math.max(-22, Math.min(22, dx * pull));
      const toy = Math.max(-16, Math.min(16, dy * pull));
      ox += (tox - ox) * 0.2;
      oy += (toy - oy) * 0.2;
      px = CX + ox;
      py = CY + oy;

      let k = 0;
      for (const t of TENDRILS) {
        const a = ang + t.angle * (1 - near * 0.5);
        const reach = grab ? 0 : Math.min(1, near * 2.2) * Math.min(dist - PILL_W / 2 + 6, REACH) * 0.95 * t.len;
        for (let i = 0; i < t.n; i++) {
          const f = (i + 1) / t.n;
          const b = blobs[k++];
          // start from the pill edge in that direction
          const edgeX = px + Math.cos(a) * (PILL_W / 2 - 18);
          const edgeY = py + Math.sin(a) * (PILL_H / 2 - 8);
          b.tx = edgeX + Math.cos(a) * reach * f;
          b.ty = edgeY + Math.sin(a) * reach * f;
          b.tr = near > 0.02 && !grab ? (30 - f * 13) * Math.min(1, near * 1.8) * (t.len === 1 ? 1 : 0.82) : 0;
          const s = 0.12 + i * 0.025; // tips lag a little more
          b.x += (b.tx - b.x) * s;
          b.y += (b.ty - b.y) * s;
          b.r += (b.tr - b.r) * 0.18;
        }
      }

      pill.current?.setAttribute("x", String(px - PILL_W / 2));
      pill.current?.setAttribute("y", String(py - PILL_H / 2));
      label.current?.setAttribute("x", String(px));
      label.current?.setAttribute("y", String(py + 5.5));
      blobs.forEach((b, i) => {
        const c = blobEls.current[i];
        if (!c) return;
        c.setAttribute("cx", b.x.toFixed(1));
        c.setAttribute("cy", b.y.toFixed(1));
        c.setAttribute("r", Math.max(0, b.r).toFixed(1));
      });

      const settling = blobs.some((b) => Math.abs(b.r - b.tr) > 0.05 || Math.abs(b.x - b.tx) > 0.2) || Math.abs(ox - tox) > 0.05;
      raf = settling || near > 0 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * W;
      my = ((e.clientY - r.top) / r.height) * H;
      const dist = Math.hypot(mx - CX, my - CY);
      if (!raf && dist < REACH + PILL_W) raf = requestAnimationFrame(loop);
    };
    const onHidden = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [total]);

  return (
    <div
      className={`pointer-events-none fixed bottom-0 left-1/2 z-40 origin-bottom -translate-x-1/2 scale-[0.82] transition-[opacity,translate] duration-700 sm:scale-100 ${
        ready && show ? "opacity-100" : "pointer-events-none translate-y-6 opacity-0 [&_a]:pointer-events-none"
      }`}
      style={{ width: W, height: H }}
    >
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        aria-hidden
        className="absolute inset-0 overflow-visible [mask-image:radial-gradient(ellipse_50%_50%_at_50%_55%,#000_62%,transparent_100%)]"
      >
        <defs>
          <filter id="goo" x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
            <feGaussianBlur in="goo" stdDeviation="3.5" result="soft" />
            <feSpecularLighting in="soft" surfaceScale="6" specularConstant="1.05" specularExponent="26" lightingColor="#ffffff" result="spec">
              <fePointLight x={CX - 120} y={CY - 140} z="180" />
            </feSpecularLighting>
            <feComposite in="spec" in2="goo" operator="in" result="gloss" />
            <feComposite in="gloss" in2="goo" operator="arithmetic" k1="0" k2="0.55" k3="1" k4="0" />
          </filter>
          <radialGradient id="spot" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#000" stopOpacity="0.55" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* soft shadow so it sits on the page */}
        <ellipse cx={CX} cy={CY + 34} rx={130} ry={18} fill="url(#spot)" />

        <g filter="url(#goo)">
          <rect ref={pill} x={CX - PILL_W / 2} y={CY - PILL_H / 2} width={PILL_W} height={PILL_H} rx={PILL_H / 2} fill="#141312" />
          {Array.from({ length: total }, (_, i) => (
            <circle key={i} ref={(c) => { blobEls.current[i] = c; }} cx={CX} cy={CY} r={0} fill="#141312" />
          ))}
        </g>
        <text ref={label} x={CX} y={CY + 5.5} textAnchor="middle" className="fill-white font-mono text-[13px] font-medium uppercase tracking-[0.12em]">
          let’s collab
        </text>
      </svg>

      {/* the real, accessible link sits exactly over the pill */}
      <a
        href="#contact"
        onClick={(e) => {
          e.preventDefault();
          scrollToId("contact");
        }}
        className="pointer-events-auto absolute left-1/2 -translate-x-1/2 rounded-full"
        style={{ bottom: H - CY - PILL_H / 2, width: PILL_W, height: PILL_H }}
      >
        <span className="sr-only">Let’s collab: go to the contact section</span>
      </a>
    </div>
  );
}
