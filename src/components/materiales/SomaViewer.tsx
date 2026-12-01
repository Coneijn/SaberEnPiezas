"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  SOMA_PIECES,
  SOMA_PIECE_IDS,
  solutionVoxels,
  type SomaPieceId,
} from "@/lib/soma";

export interface SomaViewerProps {
  /** Cadena de 27 letras de la solución que se muestra. */
  solution: string;
  /** 0..7: cuántas piezas (en orden V, L, T, Z, A, B, P) están armadas. */
  assemblyStep?: number;
  /** Separar las piezas para verlas sueltas. */
  exploded?: boolean;
  /** Girar solo. */
  autoRotate?: boolean;
  /** Mostrar solo esta capa (0 inferior, 1 media, 2 superior) o todas. */
  layer?: number | null;
  /** Mostrar solo esta pieza, atenuando las demás. */
  isolated?: SomaPieceId | null;
  className?: string;
}

/**
 * Visor 3D del Cubo Soma, en el estilo del hero de la página principal:
 * arrastra para girar, giro automático, vista por capas, armado pieza
 * por pieza y pieza aislada. Los colores son los del juego físico.
 */
export function SomaViewer({
  solution,
  assemblyStep = 7,
  exploded = false,
  autoRotate = true,
  layer = null,
  isolated = null,
  className,
}: SomaViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ solution, assemblyStep, exploded, autoRotate, layer, isolated });
  stateRef.current = { solution, assemblyStep, exploded, autoRotate, layer, isolated };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(0.6, 3.4, 7.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xfffbeb, 2.2);
    key.position.set(8, 12, 10);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x99f6e4, 0.85);
    fill.position.set(-8, -2, -4);
    scene.add(fill);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.ShadowMaterial({ opacity: 0.12 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.6;
    floor.receiveShadow = true;
    scene.add(floor);

    const rootGroup = new THREE.Group();
    rootGroup.scale.setScalar(0.85);
    scene.add(rootGroup);

    const cubeSize = 0.94;
    const boxGeo = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
    const centerOffset = new THREE.Vector3(-1, -1, -1);

    interface PieceVisual {
      id: SomaPieceId;
      group: THREE.Group;
      meshes: THREE.Mesh[];
      material: THREE.MeshStandardMaterial;
      explodedOffset: THREE.Vector3;
    }

    const pieceVisuals: PieceVisual[] = SOMA_PIECE_IDS.map((id, index) => {
      const info = SOMA_PIECES[id];
      const material = new THREE.MeshStandardMaterial({
        color: info.color,
        roughness: 0.35,
        metalness: 0.08,
        transparent: true,
      });
      const group = new THREE.Group();
      const meshes: THREE.Mesh[] = [];
      for (let i = 0; i < info.cubes; i++) {
        const mesh = new THREE.Mesh(boxGeo, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        meshes.push(mesh);
      }
      const angle = (index / SOMA_PIECE_IDS.length) * Math.PI * 2;
      const elevation = (index % 2 === 0 ? 1 : -1) * 0.75;
      const explodedOffset = new THREE.Vector3(
        Math.cos(angle) * 2.4,
        elevation * 1.4,
        Math.sin(angle) * 2.4,
      );
      rootGroup.add(group);
      return { id, group, meshes, material, explodedOffset };
    });

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let autoAngle = 0.35;
    let explodeProgress = 0;

    const onPointerDown = (x: number, y: number) => {
      isDragging = true;
      prevX = x;
      prevY = y;
    };
    const onPointerMove = (x: number, y: number) => {
      if (!isDragging) return;
      rootGroup.rotation.y += (x - prevX) * 0.007;
      rootGroup.rotation.x += (y - prevY) * 0.007;
      prevX = x;
      prevY = y;
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onMouseDown = (e: MouseEvent) => onPointerDown(e.clientX, e.clientY);
    const onMouseMove = (e: MouseEvent) => onPointerMove(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    container.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onPointerUp);
    container.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onPointerUp);

    const updateFraming = () => {
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    updateFraming();
    const resizeObserver = new ResizeObserver(updateFraming);
    resizeObserver.observe(container);

    let frameId = 0;
    let lastTime = performance.now();

    const animate = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;
      const s = stateRef.current;

      if (!isDragging && s.autoRotate) {
        autoAngle += dt * 0.28;
        rootGroup.rotation.y = autoAngle;
        rootGroup.rotation.x = Math.sin(autoAngle * 0.4) * 0.1;
      }

      const targetExplode = s.exploded ? 1 : 0;
      explodeProgress += (targetExplode - explodeProgress) * 0.07;

      const voxels = solutionVoxels(s.solution);
      pieceVisuals.forEach((pv, pIdx) => {
        const assembled = pIdx < s.assemblyStep;
        pv.group.visible = assembled;
        if (!assembled) return;
        const targetCubes = voxels[pv.id];
        pv.material.opacity =
          s.isolated === null || s.isolated === pv.id ? 1 : 0.15;
        pv.meshes.forEach((mesh, vIdx) => {
          const target = targetCubes[vIdx];
          if (!target) {
            mesh.visible = false;
            return;
          }
          const inLayer = s.layer === null || target[1] === s.layer;
          mesh.visible = inLayer;
          const assembledPos = new THREE.Vector3(
            target[0] + centerOffset.x,
            target[1] + centerOffset.y,
            target[2] + centerOffset.z,
          );
          const currentPos = assembledPos
            .clone()
            .addScaledVector(pv.explodedOffset, explodeProgress);
          mesh.position.lerp(currentPos, 0.2);
        });
      });

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onPointerUp);
      container.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onPointerUp);
      renderer.dispose();
      boxGeo.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={className ?? "relative h-[420px] w-full select-none"}>
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        title="Arrastra para girar el cubo"
      />
      <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-slate-900/40 px-3 py-1 font-mono text-[10px] text-white/90 backdrop-blur-xs">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-salvia-400" />
        <span>Arrastra para rotar 3D</span>
      </div>
    </div>
  );
}
