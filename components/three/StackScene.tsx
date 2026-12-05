"use client";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { stackLayers, type StackLayer } from "@/lib/data/stack";

/**
 * Hero scene: the full stack as three glowing glass layers (Frontend / Backend / Database)
 * that assemble on load, with data packets travelling between them like requests and responses.
 */

export interface StackSceneProps {
  /** 0 → 1 as the hero scrolls out of view */
  scrollRef: RefObject<number>;
  running: boolean;
  reduceMotion: boolean;
  compact: boolean;
  active: number | null;
  onActive: (i: number | null) => void;
}

const W = 3.3; // slab width / depth
const H = 0.2; // slab thickness
const GAP = 1.55; // vertical distance between layers
const TEX = 768;

/* ---------- canvas textures ---------- */

function cssFont(varName: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function alpha(hex: string, a: number) {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
}

function makeFaceTexture(layer: StackLayer, i: number, display: string, mono: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = TEX;
  const ctx = canvas.getContext("2d")!;
  const c = layer.color;
  const S = TEX;

  // panel + fine grid
  roundRect(ctx, 8, 8, S - 16, S - 16, 44);
  ctx.fillStyle = alpha(c, 0.06);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = alpha(c, 0.55);
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = alpha(c, 0.08);
  ctx.lineWidth = 2;
  for (let g = 48; g < S; g += 48) {
    ctx.beginPath();
    ctx.moveTo(g, 0);
    ctx.lineTo(g, S);
    ctx.moveTo(0, g);
    ctx.lineTo(S, g);
    ctx.stroke();
  }
  ctx.restore();

  // header
  ctx.fillStyle = alpha(c, 0.9);
  ctx.font = `500 30px ${mono}`;
  ctx.fillText(`${layer.index} /`, 60, 92);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 64px ${display}`;
  ctx.fillText(layer.title.toUpperCase(), 140, 98);

  // footer: tech
  ctx.font = `500 30px ${mono}`;
  ctx.fillStyle = alpha("#ffffff", 0.7);
  ctx.fillText(layer.tech.join(" · "), 60, S - 60);

  const top = 150;
  const bottom = S - 120;
  ctx.lineWidth = 3;

  if (i === 0) {
    // browser wireframe
    const x = 60, y = top, w = S - 120, h = bottom - top;
    roundRect(ctx, x, y, w, h, 22);
    ctx.fillStyle = "rgba(4,5,13,0.55)";
    ctx.fill();
    ctx.strokeStyle = alpha(c, 0.6);
    ctx.stroke();
    ["#f87171", "#fbbf24", "#34d399"].forEach((col, k) => {
      ctx.beginPath();
      ctx.arc(x + 34 + k * 30, y + 32, 9, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    roundRect(ctx, x + 140, y + 18, w - 180, 28, 14);
    ctx.fillStyle = alpha(c, 0.12);
    ctx.fill();
    // nav
    ctx.fillStyle = alpha("#ffffff", 0.85);
    roundRect(ctx, x + 30, y + 80, 90, 18, 9);
    ctx.fill();
    ctx.fillStyle = alpha("#ffffff", 0.3);
    for (let k = 0; k < 3; k++) {
      roundRect(ctx, x + w - 230 + k * 70, y + 82, 50, 14, 7);
      ctx.fill();
    }
    // hero block
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, x + 30, y + 135, 300, 30, 10);
    ctx.fill();
    ctx.fillStyle = alpha(c, 0.9);
    roundRect(ctx, x + 30, y + 178, 220, 30, 10);
    ctx.fill();
    ctx.fillStyle = alpha("#ffffff", 0.3);
    roundRect(ctx, x + 30, y + 224, 260, 14, 7);
    ctx.fill();
    ctx.fillStyle = c;
    roundRect(ctx, x + 30, y + 256, 130, 38, 19);
    ctx.fill();
    // image
    roundRect(ctx, x + w - 250, y + 130, 220, 165, 16);
    const grad = ctx.createLinearGradient(x + w - 250, y + 130, x + w - 30, y + 295);
    grad.addColorStop(0, alpha(c, 0.55));
    grad.addColorStop(1, alpha("#8b5cf6", 0.5));
    ctx.fillStyle = grad;
    ctx.fill();
    // cards
    const cw = (w - 60 - 40) / 3;
    for (let k = 0; k < 3; k++) {
      roundRect(ctx, x + 30 + k * (cw + 20), y + 320, cw, h - 345, 14);
      ctx.fillStyle = alpha(c, 0.1);
      ctx.fill();
      ctx.strokeStyle = alpha(c, 0.35);
      ctx.stroke();
    }
  } else if (i === 1) {
    // API terminal
    const x = 60, y = top, w = S - 120, h = bottom - top;
    roundRect(ctx, x, y, w, h, 22);
    ctx.fillStyle = "rgba(4,5,13,0.6)";
    ctx.fill();
    ctx.strokeStyle = alpha(c, 0.6);
    ctx.stroke();
    const lines: [string, string][][] = [
      [["GET  ", c], ["/api/products", "#ffffff"]],
      [["  → 200 OK", alpha(c, 0.8)], ["   18ms", alpha("#ffffff", 0.35)]],
      [["POST ", "#fbbf24"], ["/api/auth/login", "#ffffff"]],
      [["  → JWT issued", alpha(c, 0.8)]],
      [["POST ", "#fbbf24"], ["/api/orders", "#ffffff"]],
      [["  → 201 Created", alpha(c, 0.8)]],
      [["auth", "#c084fc"], [" · ", "#ffffff"], ["validate", "#c084fc"], [" · ", "#ffffff"], ["handler", "#c084fc"]],
    ];
    ctx.font = `500 33px ${mono}`;
    lines.forEach((parts, row) => {
      let cx = x + 34;
      parts.forEach(([t, col]) => {
        ctx.fillStyle = col;
        ctx.fillText(t, cx, y + 62 + row * 56);
        cx += ctx.measureText(t).width;
      });
    });
  } else {
    // database: cylinder + documents
    const x = 60, y = top, w = S - 120;
    const cx = x + 95, cy = y + 55, rx = 70, ry = 22, ch = 150;
    ctx.strokeStyle = c;
    ctx.fillStyle = alpha(c, 0.15);
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + k * (ch / 3) + ch / 3, rx, ry, 0, 0, Math.PI);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx - rx, cy + ch);
    ctx.moveTo(cx + rx, cy);
    ctx.lineTo(cx + rx, cy + ch);
    ctx.stroke();
    ctx.font = `500 28px ${mono}`;
    ctx.fillStyle = alpha("#ffffff", 0.75);
    ctx.fillText("db.products", cx - 82, cy + ch + 62);

    const docs = [
      ["_id", "ObjectId(…)"],
      ["name", '"Farm eggs"'],
      ["price", "12"],
      ["seller", "ref(User)"],
    ];
    for (let d = 0; d < 2; d++) {
      const dx = x + 220 + d * 22, dy = y + d * 175 + 4;
      roundRect(ctx, dx, dy, w - 230 - d * 22, 205, 18);
      ctx.fillStyle = "rgba(4,5,13,0.65)";
      ctx.fill();
      ctx.strokeStyle = alpha(c, d === 0 ? 0.35 : 0.7);
      ctx.stroke();
      ctx.font = `500 27px ${mono}`;
      docs.forEach(([k, v], row) => {
        ctx.fillStyle = c;
        ctx.fillText(k + ":", dx + 26, dy + 48 + row * 44);
        ctx.fillStyle = alpha("#ffffff", 0.85);
        ctx.fillText(v, dx + 160, dy + 48 + row * 44);
      });
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function makeBadgeTexture(label: string, color: string, font: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = `600 44px ${font}`;
  const tw = ctx.measureText(label).width;
  canvas.width = Math.ceil(tw + 110);
  canvas.height = 96;
  ctx.font = `600 44px ${font}`;
  roundRect(ctx, 3, 3, canvas.width - 6, 90, 45);
  ctx.fillStyle = "rgba(10,13,30,0.85)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = alpha(color, 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(46, 48, 10, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 70, 50);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, aspect: canvas.width / canvas.height };
}

/* ---------- scene ---------- */

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const layerY = (i: number, gap: number) => (1 - i) * gap;

const BADGES = [
  { label: "React", color: "#22d3ee", angle: 0.3, y: 1.7 },
  { label: "Node.js", color: "#34d399", angle: 2.4, y: 0.3 },
  { label: "Express", color: "#34d399", angle: 4.3, y: -0.2 },
  { label: "MongoDB", color: "#a78bfa", angle: 1.3, y: -0.9 },
  { label: "TypeScript", color: "#60a5fa", angle: 3.3, y: 1.4 },
  { label: "C++", color: "#f472b6", angle: 5.4, y: 1.0 },
];

const COLUMNS: [number, number][] = [
  [-1.05, -1.05],
  [1.05, -1.05],
  [1.05, 1.05],
  [-1.05, 1.05],
];

function Stack({ scrollRef, reduceMotion, compact, active, onActive }: Omit<StackSceneProps, "running">) {
  const root = useRef<THREE.Group>(null);
  const layerRefs = useRef<(THREE.Group | null)[]>([]);
  const packetRefs = useRef<(THREE.Group | null)[]>([]);
  const beamRefs = useRef<(THREE.Mesh | null)[]>([]);
  const badgeGroup = useRef<THREE.Group>(null);
  const dust = useRef<THREE.Points>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const clock = useRef(reduceMotion ? 10 : 0);
  const { camera } = useThree();

  const assets = useMemo(() => {
    const display = cssFont("--font-sora", "ui-sans-serif, system-ui, sans-serif");
    const mono = cssFont("--font-jetbrains", "ui-monospace, Consolas, monospace");
    const slabGeo = new RoundedBoxGeometry(W, H, W, 4, 0.08);
    const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, W));
    const faceGeo = new THREE.PlaneGeometry(W - 0.08, W - 0.08);
    const glow = makeGlowTexture();
    const layers = stackLayers.map((layer, i) => ({
      face: new THREE.MeshBasicMaterial({
        map: makeFaceTexture(layer, i, display, mono),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
      slab: new THREE.MeshPhysicalMaterial({
        color: "#0a0f22",
        emissive: new THREE.Color(layer.color),
        emissiveIntensity: 0.06,
        metalness: 0.3,
        roughness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.2,
        transparent: true,
        opacity: 0.9,
      }),
      edge: new THREE.LineBasicMaterial({ color: layer.color, transparent: true, toneMapped: false }),
      halo: new THREE.MeshBasicMaterial({
        map: glow,
        color: layer.color,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    }));
    const badges = BADGES.map((b) => {
      const { tex, aspect } = makeBadgeTexture(b.label, b.color, display);
      return {
        ...b,
        aspect,
        material: new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }),
      };
    });
    const packetMats = Array.from(
      { length: compact ? 6 : 10 },
      () =>
        new THREE.SpriteMaterial({
          map: glow,
          color: "#ffffff",
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
        }),
    );
    const beam = new THREE.MeshBasicMaterial({
      color: "#a5b4fc",
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    // ambient dust
    const n = compact ? 220 : 500;
    const pos = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) {
      const r = 4 + Math.random() * 5;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(p) * Math.cos(t), r * Math.cos(p) * 0.6, r * Math.sin(p) * Math.sin(t)], k * 3);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { slabGeo, edgeGeo, faceGeo, glow, layers, badges, packetMats, beam, dustGeo };
  }, [compact]);

  useEffect(
    () => () => {
      const a = assets;
      [a.slabGeo, a.edgeGeo, a.faceGeo, a.glow, a.beam, a.dustGeo, ...a.packetMats].forEach((x) => x.dispose());
      a.layers.forEach((l) => {
        l.face.map?.dispose();
        [l.face, l.slab, l.edge, l.halo].forEach((m) => m.dispose());
      });
      a.badges.forEach((b) => {
        b.material.map?.dispose();
        b.material.dispose();
      });
    },
    [assets],
  );

  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduceMotion]);

  useEffect(() => {
    camera.lookAt(0, -0.15, 0);
  }, [camera]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    if (!reduceMotion) clock.current += dt;
    const t = clock.current;
    const scroll = scrollRef.current ?? 0;
    const gap = GAP * (1 + scroll * 0.9);
    const g = root.current;
    if (!g) return;

    // whole-stack motion: idle spin + pointer parallax + scroll
    const px = pointer.current.x;
    const py = pointer.current.y;
    const intro = easeOut(t / 1.6);
    const spin = reduceMotion ? 0 : Math.sin(t * 0.25) * 0.12;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, -0.62 + spin + px * 0.5 + scroll * 1.2 - (1 - intro) * 1.4, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, py * 0.12, 4, dt);
    g.position.y = reduceMotion ? 0 : Math.sin(t * 0.8) * 0.08;

    // layers: fly in from above, staggered; the active one lifts
    stackLayers.forEach((_, i) => {
      const lg = layerRefs.current[i];
      if (!lg) return;
      const p = easeOut((t - 0.15 - i * 0.22) / 1.1);
      const lift = active === i ? 0.32 : active !== null ? -0.04 : 0;
      const target = layerY(i, gap) + (1 - p) * (4.5 + i * 1.2) + lift;
      lg.position.y = p < 1 ? target : THREE.MathUtils.damp(lg.position.y, target, 8, dt);
      const m = assets.layers[i];
      const dim = active !== null && active !== i ? 0.45 : 1;
      m.face.opacity = p * dim;
      m.slab.opacity = 0.9 * p;
      m.edge.opacity = p * (active === i ? 1 : 0.55 * dim + 0.1);
      m.halo.opacity = p * (active === i ? 0.75 : 0.3 * dim);
      m.slab.emissiveIntensity = THREE.MathUtils.damp(m.slab.emissiveIntensity, active === i ? 0.22 : 0.06, 6, dt);
    });

    // beams + packets travel between the top and bottom layer
    const yTop = layerY(0, gap);
    const yBot = layerY(2, gap);
    const ready = easeOut((t - 1.2) / 0.8);
    assets.beam.opacity = 0.14 * ready;
    beamRefs.current.forEach((b) => {
      if (!b) return;
      b.position.y = (yTop + yBot) / 2;
      b.scale.y = yTop - yBot;
    });
    const colTop = new THREE.Color(stackLayers[0].color);
    const colBot = new THREE.Color(stackLayers[2].color);
    packetRefs.current.forEach((pk, k) => {
      if (!pk) return;
      const col = k % COLUMNS.length;
      const down = k % 2 === 0;
      const phase = (t * 0.32 + k * 0.37) % 1;
      const s = down ? phase : 1 - phase;
      pk.position.set(COLUMNS[col][0], THREE.MathUtils.lerp(yTop, yBot, s), COLUMNS[col][1]);
      const fade = Math.sin(phase * Math.PI);
      pk.scale.setScalar(0.32 * fade * ready + 0.0001);
      assets.packetMats[k].color.copy(colTop).lerp(colBot, s);
    });

    // orbiting tech badges
    const bg = badgeGroup.current;
    if (bg) {
      bg.rotation.y = -t * 0.12;
      const bIntro = easeOut((t - 0.9) / 1.2);
      bg.scale.setScalar(0.6 + 0.4 * bIntro);
      assets.badges.forEach((b) => (b.material.opacity = bIntro * (1 - scroll)));
    }
    if (dust.current) dust.current.rotation.y = t * 0.02;
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 5]} intensity={1.6} />
      <pointLight position={[-4, 1, 3]} intensity={30} color="#22d3ee" />
      <pointLight position={[4, -2, 2]} intensity={25} color="#8b5cf6" />

      <points ref={dust} geometry={assets.dustGeo}>
        <pointsMaterial size={0.035} color="#c7d2fe" transparent opacity={0.6} depthWrite={false} />
      </points>

      <group ref={root}>
        {stackLayers.map((layer, i) => (
          <group key={layer.id}>
            <group ref={(el) => void (layerRefs.current[i] = el)} position={[0, 8, 0]}>
              <mesh geometry={assets.slabGeo} material={assets.layers[i].slab} />
              <lineSegments geometry={assets.edgeGeo} material={assets.layers[i].edge} />
              <mesh
                geometry={assets.faceGeo}
                material={assets.layers[i].face}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, H / 2 + 0.006, 0]}
              />
              <mesh
                material={assets.layers[i].halo}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, -H / 2 - 0.02, 0]}
                scale={W * 1.9}
                renderOrder={-1}
              >
                <planeGeometry />
              </mesh>
            </group>
            {/* static hit area so the lift animation never steals the hover */}
            <mesh
              position={[0, (1 - i) * GAP, 0]}
              visible={false}
              onPointerOver={(e) => {
                e.stopPropagation();
                onActive(i);
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                onActive(null);
                document.body.style.cursor = "";
              }}
              onClick={(e) => {
                e.stopPropagation();
                onActive(active === i ? null : i);
              }}
            >
              <boxGeometry args={[W, GAP * 0.9, W]} />
            </mesh>
          </group>
        ))}

        {COLUMNS.map(([x, z], k) => (
          <mesh key={k} ref={(el) => void (beamRefs.current[k] = el)} position={[x, 0, z]} material={assets.beam}>
            <cylinderGeometry args={[0.012, 0.012, 1, 6, 1, true]} />
          </mesh>
        ))}
        {assets.packetMats.map((m, k) => (
          <group key={k} ref={(el) => void (packetRefs.current[k] = el)}>
            <sprite material={m} />
          </group>
        ))}
      </group>

      <group ref={badgeGroup}>
        {assets.badges.map((b) => {
          const r = compact ? 2.7 : 2.95;
          return (
            <sprite
              key={b.label}
              material={b.material}
              position={[Math.cos(b.angle) * r, b.y, Math.sin(b.angle) * r]}
              scale={[0.32 * b.aspect, 0.32, 1]}
            />
          );
        })}
      </group>
    </>
  );
}

export default function StackScene({ running, ...props }: StackSceneProps) {
  const [dprMax, setDprMax] = useState(props.compact ? 1.5 : 2);
  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={[1, dprMax]}
      camera={{ fov: 32, position: [0, 5.4, 12.6], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onPointerMissed={() => props.onActive(null)}
    >
      <PerformanceMonitor onDecline={() => setDprMax(1)} />
      <Stack {...props} />
    </Canvas>
  );
}
