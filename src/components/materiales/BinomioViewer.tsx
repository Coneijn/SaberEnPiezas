"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  BINOMIO_BLOCKS,
  BINOMIO_LADO,
  BINOMIO_TYPES_INFO,
  blockLayer,
  type BinomioPieceType,
} from "@/lib/binomio";

export interface BinomioViewerProps {
  /** 0..8: cuántas piezas (en orden de armado) están colocadas. */
  assemblyStep?: number;
  /** Separar las piezas para verlas sueltas. */
  exploded?: boolean;
  /** Girar solo. */
  autoRotate?: boolean;
  /** Mostrar solo esta capa (0 inferior, 1 superior) o todas. */
  layer?: number | null;
  /** Mostrar solo este tipo, atenuando los demás. */
  isolated?: BinomioPieceType | null;
  className?: string;
}

/**
 * Visor 3D del Cubo del Binomio, en el estilo del visor del Cubo Soma:
 * arrastra para girar, giro automático, vista por capas, armado pieza
 * por pieza y tipo aislado. Los colores son ilustrativos por tipo de
 * pieza (a³ rojo, a²b naranja, ab² verde, b³ azul): los colores físicos
 * varían por lote y lo que siempre se respeta es un color por tipo.
 */
export function BinomioViewer({
  assemblyStep = 8,
  exploded = false,
  autoRotate = true,
  layer = null,
  isolated = null,
  className,
}: BinomioViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ assemblyStep, exploded, autoRotate, layer, isolated });
  stateRef.current = { assemblyStep, exploded, autoRotate, layer, isolated };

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
    floor.position.y = -1.7;
    floor.receiveShadow = true;
    scene.add(floor);

    const rootGroup = new THREE.Group();
    rootGroup.scale.setScalar(0.6);
    scene.add(rootGroup);

    const half = BINOMIO_LADO / 2; // 2.5

    interface PieceVisual {
      block: (typeof BINOMIO_BLOCKS)[number];
      mesh: THREE.Mesh;
      material: THREE.MeshStandardMaterial;
      assembledPos: THREE.Vector3;
      explodedOffset: THREE.Vector3;
    }

    const pieceVisuals: PieceVisual[] = BINOMIO_BLOCKS.map((block) => {
      const info = BINOMIO_TYPES_INFO[block.type];
      const size = new THREE.Vector3(
        block.max[0] - block.min[0],
        block.max[1] - block.min[1],
        block.max[2] - block.min[2],
      );
      // Un poco menos que el tamaño real para que se distingan las piezas.
      const geo = new THREE.BoxGeometry(size.x * 0.96, size.y * 0.96, size.z * 0.96);
      const material = new THREE.MeshStandardMaterial({
        color: info.color,
        roughness: 0.35,
        metalness: 0.08,
        transparent: true,
      });
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const center = new THREE.Vector3(
        (block.min[0] + block.max[0]) / 2 - half,
        (block.min[1] + block.max[1]) / 2 - half,
        (block.min[2] + block.max[2]) / 2 - half,
      );
      const explodedOffset = center.clone().normalize().multiplyScalar(2.4);
      rootGroup.add(mesh);
      return { block, mesh, material, assembledPos: center, explodedOffset };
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

      pieceVisuals.forEach((pv) => {
        const assembled = pv.block.index < s.assemblyStep;
        const inLayer = s.layer === null || blockLayer(pv.block) === s.layer;
        pv.mesh.visible = assembled && inLayer;
        if (!pv.mesh.visible) return;
        pv.material.opacity =
          s.isolated === null || s.isolated === pv.block.type ? 1 : 0.15;
        const currentPos = pv.assembledPos
          .clone()
          .addScaledVector(pv.explodedOffset, explodeProgress);
        pv.mesh.position.lerp(currentPos, 0.2);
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
      pieceVisuals.forEach((pv) => pv.mesh.geometry.dispose());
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
