"use client";

// WebGL chessboard: smooth lathe-turned pieces with glossy reflections and soft shadows; the board turns so the active step's piece sits front and centre.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useEffect, useRef } from "react";

const TAU = Math.PI * 2;
const STILL = new THREE.Color("#9ea2b0");
const ACTIVE = new THREE.Color("#e8705f");

type Profile = [number, number][];

const profiles: Record<string, Profile> = {
  pawn: [[0, 0], [0.4, 0], [0.41, 0.03], [0.38, 0.09], [0.3, 0.14], [0.22, 0.22], [0.16, 0.34], [0.14, 0.46], [0.15, 0.52], [0.25, 0.55], [0.26, 0.585], [0.17, 0.62], [0.15, 0.68]],
  rook: [[0, 0], [0.44, 0], [0.45, 0.04], [0.4, 0.1], [0.32, 0.16], [0.26, 0.3], [0.24, 0.62], [0.27, 0.7], [0.37, 0.74], [0.38, 0.9], [0.34, 0.92]],
  bishop: [[0, 0], [0.42, 0], [0.43, 0.04], [0.38, 0.1], [0.3, 0.16], [0.2, 0.3], [0.15, 0.55], [0.14, 0.72], [0.25, 0.78], [0.26, 0.82], [0.16, 0.86], [0.17, 0.92], [0.24, 1.02], [0.26, 1.14], [0.2, 1.28], [0.1, 1.38], [0.05, 1.42], [0, 1.43]],
  queen: [[0, 0], [0.45, 0], [0.46, 0.04], [0.41, 0.1], [0.32, 0.18], [0.2, 0.36], [0.15, 0.7], [0.14, 0.9], [0.28, 0.96], [0.29, 1.0], [0.19, 1.04], [0.18, 1.1], [0.26, 1.28], [0.34, 1.44], [0.3, 1.5], [0.2, 1.5], [0.12, 1.48], [0, 1.48]],
  king: [[0, 0], [0.46, 0], [0.47, 0.04], [0.42, 0.1], [0.33, 0.18], [0.2, 0.38], [0.16, 0.78], [0.15, 1.0], [0.3, 1.06], [0.31, 1.1], [0.2, 1.14], [0.2, 1.2], [0.28, 1.38], [0.34, 1.52], [0.26, 1.58], [0.12, 1.6], [0, 1.6]],
  knightBase: [[0, 0], [0.44, 0], [0.45, 0.04], [0.4, 0.1], [0.32, 0.16], [0.26, 0.24], [0.25, 0.3], [0.3, 0.34], [0.3, 0.38], [0, 0.38]],
};

const knightOutline: Profile = [[-0.22, 0.34], [-0.2, 0.62], [-0.1, 0.88], [-0.12, 1.02], [0, 1.16], [0.1, 1.22], [0.2, 1.02], [0.34, 0.84], [0.36, 0.72], [0.2, 0.76], [0.1, 0.7], [0.2, 0.5], [0.24, 0.34]];

function turned(profile: Profile, material: THREE.Material, dispose: (item: { dispose: () => void }) => void) {
  const curve = new THREE.SplineCurve(profile.map(([radius, height]) => new THREE.Vector2(radius, height)));
  const points = curve.getPoints(profile.length * 8).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
  const geometry = new THREE.LatheGeometry(points, 72);
  dispose(geometry);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function Piece(kind: number, material: THREE.Material, dark: THREE.Material, dispose: (item: { dispose: () => void }) => void) {
  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    dispose(geometry);
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const pawnLike = () => {
    group.add(turned(profiles.pawn, material, dispose));
    add(new THREE.SphereGeometry(0.21, 40, 28), material, 0, 0.82, 0);
  };

  if (kind === 0) pawnLike();
  if (kind === 3) {
    pawnLike();
    const band = new THREE.LatheGeometry([[0.66, 0.46], [0.66, 0.54], [0.5, 0.54], [0.5, 0.46], [0.66, 0.46]].map(([r, h]) => new THREE.Vector2(r, h)), 72);
    add(band, material);
  }
  if (kind === 1) {
    group.add(turned(profiles.knightBase, material, dispose));
    const curve = new THREE.CatmullRomCurve3(knightOutline.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "centripetal");
    const shape = new THREE.Shape(curve.getPoints(100).map((p) => new THREE.Vector2(p.x, p.y)));
    const head = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 40 });
    head.translate(0, 0, -0.1);
    add(head, material);
    add(new THREE.SphereGeometry(0.035, 16, 12), dark, 0.13, 0.95, 0.15);
    add(new THREE.SphereGeometry(0.035, 16, 12), dark, 0.13, 0.95, -0.15);
  }
  if (kind === 2) {
    group.add(turned(profiles.bishop, material, dispose));
    add(new THREE.SphereGeometry(0.07, 24, 16), material, 0, 1.48, 0);
    add(new THREE.TorusGeometry(0.2, 0.035, 16, 48), material, 0, 0.76, 0).rotation.x = Math.PI / 2;
  }
  if (kind === 4) {
    group.add(turned(profiles.rook, material, dispose));
    add(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 40), material, 0, 0.93, 0);
    for (let i = 0; i < 4; i += 1) add(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 20, 1, false, i * (Math.PI / 2) + 0.3, 0.95), material, 0, 1.0, 0);
  }
  if (kind === 5) {
    group.add(turned(profiles.queen, material, dispose));
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * TAU;
      add(new THREE.ConeGeometry(0.05, 0.18, 16), material, Math.cos(a) * 0.3, 1.58, Math.sin(a) * 0.3);
    }
    add(new THREE.SphereGeometry(0.09, 24, 16), material, 0, 1.58, 0);
  }
  if (kind === 6) {
    group.add(turned(profiles.king, material, dispose));
    add(new RoundedBoxGeometry(0.11, 0.38, 0.11, 3, 0.03), material, 0, 1.82, 0);
    add(new RoundedBoxGeometry(0.32, 0.11, 0.11, 3, 0.03), material, 0, 1.88, 0);
  }
  return group;
}

function boardTexture() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const cell = size / 8;
    for (let i = 0; i < 8; i += 1) {
      for (let j = 0; j < 8; j += 1) {
        context.fillStyle = (i + j) & 1 ? "#17131b" : "#2a242f";
        context.fillRect(i * cell, j * cell, cell, cell);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function glowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,150,130,1)");
    gradient.addColorStop(1, "rgba(255,150,130,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

export default function ChessScene({ active, className = "" }: { active: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;

    const disposables: { dispose: () => void }[] = [];
    const track = (item: { dispose: () => void }) => {
      disposables.push(item);
    };

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    scene.environmentIntensity = 0.45;
    pmrem.dispose();
    room.dispose();

    const key = new THREE.DirectionalLight(0xfff1e6, 1.9);
    key.position.set(-5, 9, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -7;
    key.shadow.camera.right = 7;
    key.shadow.camera.top = 7;
    key.shadow.camera.bottom = -7;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 24;
    key.shadow.radius = 5;
    key.shadow.bias = -0.0004;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x6f8cff, 0.9);
    rim.position.set(6, 4, -6);
    scene.add(rim);
    scene.add(new THREE.HemisphereLight(0x6a6a90, 0x120d16, 0.35));

    const board = new THREE.Group();
    scene.add(board);
    const surface = boardTexture();
    track(surface);
    const surfaceMaterial = new THREE.MeshPhysicalMaterial({ map: surface, roughness: 0.32, metalness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.3 });
    track(surfaceMaterial);
    const surfaceGeometry = new THREE.PlaneGeometry(8, 8);
    track(surfaceGeometry);
    const top = new THREE.Mesh(surfaceGeometry, surfaceMaterial);
    top.rotation.x = -Math.PI / 2;
    top.receiveShadow = true;
    board.add(top);
    const frameGeometry = new RoundedBoxGeometry(8.5, 0.4, 8.5, 4, 0.06);
    track(frameGeometry);
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x0a080d, roughness: 0.5, metalness: 0.3 });
    track(frameMaterial);
    const frame = new THREE.Mesh(frameGeometry, frameMaterial);
    frame.position.y = -0.201;
    frame.receiveShadow = true;
    board.add(frame);

    const dark = new THREE.MeshStandardMaterial({ color: 0x0a0a0e, roughness: 0.4 });
    track(dark);
    const glow = glowTexture();
    track(glow);
    const glowGeometry = new THREE.PlaneGeometry(2.4, 2.4);
    track(glowGeometry);

    const count = 7;
    const slots = Array.from({ length: count }, (_, i) => {
      const material = new THREE.MeshPhysicalMaterial({ color: STILL.clone(), roughness: 0.26, metalness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.18, emissive: new THREE.Color("#e8776a"), emissiveIntensity: 0 });
      track(material);
      const piece = Piece(i, material, dark, track);
      const angle = (i / count) * TAU;
      const home = new THREE.Group();
      home.position.set(Math.sin(angle) * 2.7, 0.002, Math.cos(angle) * 2.7);
      home.add(piece);
      const glowMaterial = new THREE.MeshBasicMaterial({ map: glow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      track(glowMaterial);
      const spot = new THREE.Mesh(glowGeometry, glowMaterial);
      spot.rotation.x = -Math.PI / 2;
      spot.position.y = 0.012;
      home.add(spot);
      board.add(home);
      return { piece, material, glowMaterial, spot, scale: 1.3, mix: 0 };
    });

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    const goalFor = (i: number) => (activeRef.current < 0 ? 1.3 : i === activeRef.current ? 2.1 : 1.05);
    const pitchFor = () => (activeRef.current < 0 ? 1.1 : 0.62);
    const targetYaw = () => (activeRef.current < 0 ? 0 : (-activeRef.current / count) * TAU);
    let yaw = targetYaw();
    let pitch = pitchFor();
    let width = 0;
    let height = 0;
    let frame_ = 0;
    let visible = true;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const focal = Math.min(width * 1.05, height * 1.5);
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 2 / focal));
      camera.updateProjectionMatrix();
    };

    const draw = () => {
      frame_ = requestAnimationFrame(draw);
      if (!visible || !width) return;
      const target = targetYaw();
      const delta = ((((target - yaw + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
      yaw += reduced ? delta : delta * 0.07;
      pitch += reduced ? pitchFor() - pitch : (pitchFor() - pitch) * 0.07;
      board.rotation.y = yaw;
      camera.position.set(0, 13 * Math.sin(pitch), 13 * Math.cos(pitch));
      camera.lookAt(0, 0.3, 0);

      slots.forEach((slot, i) => {
        const isActive = i === activeRef.current;
        slot.scale += reduced ? goalFor(i) - slot.scale : (goalFor(i) - slot.scale) * 0.08;
        slot.mix += reduced ? (isActive ? 1 : 0) - slot.mix : ((isActive ? 1 : 0) - slot.mix) * 0.1;
        slot.piece.scale.setScalar(slot.scale);
        slot.piece.rotation.y = -yaw + (i === 1 ? -0.55 : 0);
        slot.material.color.copy(STILL).lerp(ACTIVE, slot.mix);
        slot.material.emissiveIntensity = slot.mix * 0.2;
        slot.glowMaterial.opacity = slot.mix * 0.75;
        slot.spot.scale.setScalar(slot.scale * 0.9);
      });
      renderer.render(scene, camera);
    };

    resize();
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    frame_ = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame_);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      disposables.forEach((item) => item.dispose());
      scene.environment?.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
