"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { categories, KEY_COLUMNS, type Skill } from "@/lib/data/skills";

export interface KeyboardSceneProps {
  skills: Skill[];
  activeId: string | null;
  hoveredId: string | null;
  press: { id: string; n: number } | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  running: boolean;
  reduceMotion: boolean;
  compact: boolean;
  /** Called if the browser drops the WebGL context (e.g. memory pressure on phones) */
  onContextLost?: () => void;
}

const PITCH = 1.1; // distance between key centres
const ROWS = 4;

/** Draws the printed top of a keycap: icon, name and key legend. */
function makeKeyTexture(skill: Skill, fontFamily: string): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const cap = categories[skill.category].cap;

  ctx.fillStyle = cap;
  ctx.fillRect(0, 0, size, size);
  // dished highlight
  const g = ctx.createRadialGradient(size * 0.45, size * 0.38, 10, size / 2, size / 2, size * 0.72);
  g.addColorStop(0, "rgba(255,255,255,0.20)");
  g.addColorStop(1, "rgba(0,0,0,0.18)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // icon
  const iconSize = 128;
  ctx.save();
  ctx.translate((size - iconSize) / 2, 40);
  ctx.scale(iconSize / 24, iconSize / 24);
  ctx.fillStyle = "rgba(255,255,255,0.96)";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 2;
  ctx.fill(new Path2D(skill.iconPath));
  ctx.restore();

  // name
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.textAlign = "center";
  ctx.font = `700 ${skill.name.length > 9 ? 26 : 30}px ${fontFamily}`;
  ctx.fillText(skill.name, size / 2, 226);

  // key legend
  ctx.textAlign = "left";
  ctx.font = `500 26px ui-monospace, Consolas, monospace`;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillText(skill.key, 22, 40);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

interface KeyProps {
  skill: Skill;
  position: [number, number, number];
  geometry: THREE.BufferGeometry;
  texture: THREE.Texture;
  hovered: boolean;
  active: boolean;
  pressN: number;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

function Key({ skill, position, geometry, texture, hovered, active, pressN, onHover, onSelect }: KeyProps) {
  const group = useRef<THREE.Group>(null);
  const press = useRef(0);
  const { cap, color } = categories[skill.category];

  const bodyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: cap,
        roughness: 0.38,
        metalness: 0.05,
        clearcoat: 0.6,
        clearcoatRoughness: 0.3,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0,
      }),
    [cap, color],
  );
  const topMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: texture,
        roughness: 0.45,
        clearcoat: 0.4,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0,
      }),
    [texture, color],
  );
  useEffect(() => () => { bodyMat.dispose(); topMat.dispose(); }, [bodyMat, topMat]);

  useEffect(() => {
    if (pressN > 0) press.current = 1;
  }, [pressN]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    press.current = Math.max(0, press.current - dt * 3.2);
    const dip = press.current > 0 ? Math.sin((1 - press.current) * Math.PI) * 0.24 : 0;
    const target = (hovered ? 0.14 : 0) + (active ? 0.05 : 0) - dip;
    g.position.y = THREE.MathUtils.damp(g.position.y, position[1] + target, 16, dt);
    const glow = hovered ? 0.55 : active ? 0.35 : 0;
    bodyMat.emissiveIntensity = THREE.MathUtils.damp(bodyMat.emissiveIntensity, glow * 0.6, 10, dt);
    topMat.emissiveIntensity = THREE.MathUtils.damp(topMat.emissiveIntensity, glow * 0.25, 10, dt);
  });

  return (
    <group
      ref={group}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(skill.id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(skill.id);
      }}
    >
      <mesh geometry={geometry} material={bodyMat} />
      <mesh position={[0, 0.281, 0]} rotation={[-Math.PI / 2, 0, 0]} material={topMat}>
        <planeGeometry args={[0.8, 0.8]} />
      </mesh>
    </group>
  );
}

/** Board pose for the current canvas: wide canvases show it at an angle with pointer tilt. */
function useBoardPose(compact: boolean, reduceMotion: boolean) {
  const { size } = useThree();
  const wide = !compact && size.width / size.height > 1.15;
  return { rotY: wide ? -0.32 : 0, tilt: wide && !reduceMotion };
}

const BOARD_W = KEY_COLUMNS * PITCH + 0.55;
const BOARD_D = ROWS * PITCH + 0.55;

/**
 * Keeps the whole keyboard in frame for any canvas size: projects the board's real corners
 * (for every rotation the tilt and float can reach) and moves the camera until all of them sit
 * inside the canvas with a margin, then centres the result.
 */
function CameraRig({ compact, reduceMotion }: { compact: boolean; reduceMotion: boolean }) {
  const { camera, size } = useThree();
  const { rotY, tilt } = useBoardPose(compact, reduceMotion);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.aspect = size.width / size.height;
    cam.updateProjectionMatrix();

    // all corners of the case + key tops, for every pose the board can reach
    const local: THREE.Vector3[] = [];
    for (const x of [-BOARD_W / 2, BOARD_W / 2])
      for (const z of [-BOARD_D / 2, BOARD_D / 2])
        for (const y of [-0.68, 0.62]) local.push(new THREE.Vector3(x, y, z));
    const rys = tilt ? [rotY - 0.18, rotY, rotY + 0.18] : [rotY];
    const rxs = tilt ? [-0.1, 0, 0.1] : [0];
    const pts: THREE.Vector3[] = [];
    const m = new THREE.Matrix4();
    for (const ry of rys)
      for (const rx of rxs)
        for (const fy of reduceMotion ? [0] : [-0.07, 0.07]) {
          m.makeRotationFromEuler(new THREE.Euler(rx, ry, 0)).setPosition(0, fy, 0);
          local.forEach((v) => pts.push(v.clone().applyMatrix4(m)));
        }

    // portrait canvases look a little more top-down so the board fills the width
    const portrait = cam.aspect < 1.1;
    const MARGIN = portrait ? 0.03 : 0.06; // fraction of the canvas kept free on every side
    const dir = new THREE.Vector3(0, portrait ? 1.45 : 1.05, 1).normalize();
    const target = new THREE.Vector3(0, 0, 0);
    const ndc = new THREE.Vector3();
    const place = (dist: number) => {
      cam.position.copy(target).addScaledVector(dir, dist);
      cam.lookAt(target);
      cam.updateMatrixWorld();
    };
    const bounds = () => {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of pts) {
        ndc.copy(p).project(cam);
        minX = Math.min(minX, ndc.x); maxX = Math.max(maxX, ndc.x);
        minY = Math.min(minY, ndc.y); maxY = Math.max(maxY, ndc.y);
      }
      return { minX, maxX, minY, maxY };
    };
    const limit = 1 - MARGIN * 2;
    let dist = 12;
    for (let pass = 0; pass < 4; pass++) {
      // binary-search the closest distance where every corner fits
      let lo = 2, hi = 80;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2;
        place(mid);
        const b = bounds();
        const fits = b.minX >= -limit && b.maxX <= limit && b.minY >= -limit && b.maxY <= limit;
        if (fits) hi = mid; else lo = mid;
      }
      dist = hi;
      place(dist);
      // recentre: shift the target so the projected board sits in the middle of the canvas
      const b = bounds();
      const halfH = dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      target.addScaledVector(right, ((b.minX + b.maxX) / 2) * halfH * cam.aspect);
      target.addScaledVector(up, ((b.minY + b.maxY) / 2) * halfH);
    }
    place(dist);
  }, [camera, size, rotY, tilt, reduceMotion]);
  return null;
}

function Board(props: KeyboardSceneProps) {
  const { skills, activeId, hoveredId, press, onHover, onSelect, reduceMotion, compact } = props;
  const root = useRef<THREE.Group>(null);
  const strip = useRef<THREE.MeshBasicMaterial>(null);

  const keyGeometry = useMemo(() => {
    const geo = new RoundedBoxGeometry(0.96, 0.56, 0.96, 4, 0.13);
    return geo;
  }, []);
  const caseGeometry = useMemo(
    () => new RoundedBoxGeometry(KEY_COLUMNS * PITCH + 0.55, 0.6, ROWS * PITCH + 0.55, 6, 0.24),
    [],
  );
  const textures = useMemo(() => {
    const font = getComputedStyle(document.body).fontFamily || "sans-serif";
    return Object.fromEntries(skills.map((s) => [s.id, makeKeyTexture(s, font)]));
  }, [skills]);
  useEffect(
    () => () => {
      keyGeometry.dispose();
      caseGeometry.dispose();
      Object.values(textures).forEach((t) => t.dispose());
    },
    [keyGeometry, caseGeometry, textures],
  );

  const { rotY: baseRotY, tilt } = useBoardPose(compact, reduceMotion);

  useFrame((state, dt) => {
    const g = root.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const still = !tilt;
    const px = still ? 0 : state.pointer.x;
    const py = still ? 0 : state.pointer.y;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, baseRotY + px * 0.18, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -py * 0.1, 4, dt);
    g.position.y = reduceMotion ? 0 : Math.sin(t * 0.8) * 0.07;
    if (strip.current) {
      const hue = 0.52 + Math.sin(t * 0.5) * 0.12; // cyan <-> violet
      strip.current.color.setHSL(hue, 0.9, 0.6);
    }
  });

  return (
    <group ref={root} rotation={[0, baseRotY, 0]}>
      {/* case */}
      <mesh geometry={caseGeometry} position={[0, -0.32, 0]}>
        <meshPhysicalMaterial color="#121731" metalness={0.75} roughness={0.32} clearcoat={0.5} />
      </mesh>
      {/* inner plate */}
      <mesh position={[0, -0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[KEY_COLUMNS * PITCH + 0.12, ROWS * PITCH + 0.12]} />
        <meshStandardMaterial color="#05070f" roughness={0.9} />
      </mesh>
      {/* underglow strip */}
      <mesh position={[0, -0.6, (ROWS * PITCH + 0.55) / 2 - 0.02]}>
        <boxGeometry args={[KEY_COLUMNS * PITCH - 0.2, 0.04, 0.04]} />
        <meshBasicMaterial ref={strip} color="#22d3ee" toneMapped={false} />
      </mesh>

      {skills.map((skill, i) => {
        const col = i % KEY_COLUMNS;
        const row = Math.floor(i / KEY_COLUMNS);
        const x = (col - (KEY_COLUMNS - 1) / 2) * PITCH;
        const z = (row - (ROWS - 1) / 2) * PITCH;
        return (
          <Key
            key={skill.id}
            skill={skill}
            position={[x, 0.26, z]}
            geometry={keyGeometry}
            texture={textures[skill.id]}
            hovered={hoveredId === skill.id}
            active={activeId === skill.id}
            pressN={press?.id === skill.id ? press.n : 0}
            onHover={onHover}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}

export default function KeyboardScene(props: KeyboardSceneProps) {
  const { running, compact } = props;
  const [dpr, setDpr] = useState<number>(compact ? 1.25 : 1.6);

  useEffect(() => () => { document.body.style.cursor = ""; }, []);

  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={dpr}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 9, 9] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onPointerMissed={() => props.onHover(null)}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          props.onContextLost?.();
        });
      }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(compact ? 1.4 : 1.75)} />
      <CameraRig compact={compact} reduceMotion={props.reduceMotion} />

      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 8, 6]} intensity={1.8} />
      <pointLight position={[-5, 2.5, 3]} intensity={30} distance={14} color="#22d3ee" />
      <pointLight position={[5, 2, -3]} intensity={30} distance={14} color="#8b5cf6" />

      <Environment resolution={128} frames={1}>
        <Lightformer intensity={1.6} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer intensity={2.5} color="#22d3ee" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
        <Lightformer intensity={2.5} color="#a855f7" position={[6, 1, -2]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
      </Environment>

      <Board {...props} />

      <ContactShadows position={[0, -0.72, 0]} opacity={0.55} scale={14} blur={2.6} far={3} frames={1} color="#000000" />
    </Canvas>
  );
}
