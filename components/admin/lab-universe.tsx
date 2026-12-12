"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Grid,
  Html,
  Line,
  OrbitControls,
  Sparkles as DreiSparkles,
  useCursor,
  useTexture,
} from "@react-three/drei";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Minus,
  MousePointerClick,
  Plus,
  Rotate3D,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import * as THREE from "three";
import { labs, type Lab } from "@/src/lib/labs";
import { LabModel } from "@/components/campus/lab-models";
import { SceneErrorBoundary, useWebGLAvailable } from "@/components/shared/webgl";
import {
  QUALITY_SETTINGS,
  useDeviceQuality,
  useSceneActivity,
  type SceneQuality,
} from "@/src/lib/use-device-quality";
import { assets } from "@/src/lib/assets";
import { cn } from "@/src/lib/utils";

const RING_RADIUS = 8.1;
const PLATFORM_RADIUS = 1.08;
const LABEL_OFFSET = 3.5;
const LABEL_RADIUS = RING_RADIUS + LABEL_OFFSET;
const CAMERA_FOV = 30;
const CAMERA_AZIMUTH = Math.PI / 4;
const CAMERA_ELEVATION = Math.atan(1 / Math.SQRT2);
const CAMERA_DIRECTION = new THREE.Vector3(
  Math.cos(CAMERA_AZIMUTH) * Math.cos(CAMERA_ELEVATION),
  Math.sin(CAMERA_ELEVATION),
  Math.sin(CAMERA_AZIMUTH) * Math.cos(CAMERA_ELEVATION),
).normalize();

const DEFAULT_ZOOM = 52;
const MIN_ZOOM = 0;
const MAX_ZOOM = 100;

type StationConfig = {
  id: string;
  index: number;
  angle: number;
  position: [number, number, number];
  labelPosition: [number, number, number];
};

const STATIONS: StationConfig[] = labs.map((lab, index) => {
  const angle = -Math.PI / 2 + (index / labs.length) * Math.PI * 2;
  const x = Math.cos(angle) * RING_RADIUS;
  const z = Math.sin(angle) * RING_RADIUS;
  return {
    id: lab.id,
    index,
    angle,
    position: [x, 0, z],
    labelPosition: [
      Math.cos(angle) * LABEL_OFFSET,
      0.68,
      Math.sin(angle) * LABEL_OFFSET,
    ],
  };
});

const STATION_BY_ID = Object.fromEntries(
  STATIONS.map((station) => [station.id, station]),
) as Record<string, StationConfig>;

const ORBIT_LINE_POINTS = Array.from({ length: 180 }, (_, index) => {
  const angle = (index / 180) * Math.PI * 2;
  return [
    Math.cos(angle) * RING_RADIUS,
    -0.01,
    Math.sin(angle) * RING_RADIUS,
  ] as [number, number, number];
});

const OUTER_RING_POINTS = Array.from({ length: 180 }, (_, index) => {
  const angle = (index / 180) * Math.PI * 2;
  return [
    Math.cos(angle) * (RING_RADIUS + 1.1),
    -0.011,
    Math.sin(angle) * (RING_RADIUS + 1.1),
  ] as [number, number, number];
});

const HUB_RING_POINTS = Array.from({ length: 140 }, (_, index) => {
  const angle = (index / 140) * Math.PI * 2;
  return [
    Math.cos(angle) * 2.72,
    0,
    Math.sin(angle) * 2.72,
  ] as [number, number, number];
});

function getFitDistance(size: { width: number; height: number }) {
  const aspect = Math.max(size.width / Math.max(size.height, 1), 0.32);
  const verticalFov = THREE.MathUtils.degToRad(CAMERA_FOV);
  const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect);
  const limitingFov = Math.min(verticalFov, horizontalFov);
  const radius = LABEL_RADIUS + 1.05;
  return (radius * 1.19) / Math.sin(limitingFov / 2);
}

type ControlsLike = {
  target: THREE.Vector3;
  enabled: boolean;
  update: () => void;
};

function easeOutCubic(value: number) {
  return 1 - Math.pow(1 - value, 3);
}

function CameraRig({
  selectedId,
  zoom,
  resetSignal,
  reduceMotion,
  fitDistance,
}: {
  selectedId: string | null;
  zoom: number;
  resetSignal: number;
  reduceMotion: boolean;
  fitDistance: number;
}) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as ControlsLike | null;
  const size = useThree((state) => state.size);
  const transition = useRef<{
    start: number;
    duration: number;
    fromPosition: THREE.Vector3;
    toPosition: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
  } | null>(null);

  useEffect(() => {
    if (!controls) return;

    const station = selectedId ? STATION_BY_ID[selectedId] : null;
    const target = station
      ? new THREE.Vector3(station.position[0], 0.42, station.position[2])
      : new THREE.Vector3(0, 0.72, 0);

    const zoomFactor = THREE.MathUtils.lerp(1.3, 0.56, zoom / 100);
    const closeDistance = size.width < 720 ? 22 : 27;
    const distance = station
      ? THREE.MathUtils.lerp(closeDistance, closeDistance * 1.55, 1 - zoom / 100)
      : fitDistance * zoomFactor;

    const goalPosition = target
      .clone()
      .add(CAMERA_DIRECTION.clone().multiplyScalar(distance));

    transition.current = {
      start: performance.now(),
      duration: reduceMotion ? 0 : station ? 950 : 700,
      fromPosition: camera.position.clone(),
      toPosition: goalPosition,
      fromTarget: controls.target.clone(),
      toTarget: target,
    };
  }, [
    selectedId,
    zoom,
    resetSignal,
    controls,
    camera,
    size.width,
    fitDistance,
    reduceMotion,
  ]);

  useFrame(() => {
    if (!controls || !transition.current) return;
    const { start, duration, fromPosition, toPosition, fromTarget, toTarget } =
      transition.current;
    const raw =
      duration === 0
        ? 1
        : Math.min(1, (performance.now() - start) / duration);
    const eased =
      raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;

    camera.position.lerpVectors(fromPosition, toPosition, eased);
    controls.target.lerpVectors(fromTarget, toTarget, eased);
    controls.update();

    if (raw >= 1) transition.current = null;
  });

  return null;
}

function SceneCleanup() {
  const { scene } = useThree();

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        materials.forEach((material) => material?.dispose());
      });
    };
  }, [scene]);

  return null;
}

function CentralHub({
  onReset,
  reduceMotion,
}: {
  onReset: () => void;
  reduceMotion: boolean;
}) {
  const [logoTexture, glowTexture] = useTexture([
    "/branding/nano-spark-hub-mark.png",
    "/branding/nano-spark-hub-glow.png",
  ]) as THREE.Texture[];
  const logoGroup = useRef<THREE.Group>(null);
  const logoMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const glowMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const halo = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  useEffect(() => {
    [logoTexture, glowTexture].forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
    });
  }, [logoTexture, glowTexture]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const float = reduceMotion ? 0 : Math.sin(t * 1.15) * 0.055;
    const targetY = 1.36 + float;

    if (logoGroup.current) {
      logoGroup.current.position.y = THREE.MathUtils.damp(
        logoGroup.current.position.y,
        targetY,
        3.2,
        delta,
      );
      const reveal = THREE.MathUtils.clamp(t / 1.25, 0, 1);
      const scale = 0.86 + easeOutCubic(reveal) * 0.14 + (hovered ? 0.035 : 0);
      logoGroup.current.scale.setScalar(
        THREE.MathUtils.damp(logoGroup.current.scale.x, scale, 4, delta),
      );
    }

    if (logoMaterial.current) {
      logoMaterial.current.opacity = THREE.MathUtils.damp(
        logoMaterial.current.opacity,
        1,
        2.5,
        delta,
      );
    }
    if (glowMaterial.current) {
      const wave = reduceMotion ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.5);
      glowMaterial.current.opacity = THREE.MathUtils.damp(
        glowMaterial.current.opacity,
        0.24 + wave * 0.14 + (hovered ? 0.16 : 0),
        3,
        delta,
      );
    }
    if (halo.current && !reduceMotion) {
      halo.current.rotation.y = t * 0.14;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.02, 2.16, 0.28, 80]} />
        <meshStandardMaterial color="#08080a" metalness={0.6} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.3, 0]} receiveShadow>
        <cylinderGeometry args={[1.9, 1.9, 0.04, 80]} />
        <meshStandardMaterial color="#141416" metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.327, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.62, 1.94, 88]} />
        <meshStandardMaterial
          color="#FFC107"
          emissive="#FFC107"
          emissiveIntensity={1.8}
          metalness={0.3}
          roughness={0.28}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.325, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.62, 80]} />
        <meshStandardMaterial color="#0b0b0d" metalness={0.4} roughness={0.5} />
      </mesh>

      <mesh position={[0, 0.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.48, 2.52, 88]} />
        <meshBasicMaterial
          color="#FFC107"
          transparent
          opacity={0.24}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.375, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.05, 3.08, 88]} />
        <meshBasicMaterial
          color="#FFC107"
          transparent
          opacity={0.11}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      <group ref={halo} position={[0, 0.372, 0]}>
        <Line
          points={HUB_RING_POINTS}
          color="#FFC107"
          lineWidth={0.65}
          dashed
          dashSize={0.16}
          gapSize={0.2}
          transparent
          opacity={0.34}
        />
      </group>

      <group ref={logoGroup} position={[0, 1.36, 0]}>
        <BillboardLogo>
          <mesh position={[0, 0, -0.06]}>
            <circleGeometry args={[0.98, 64]} />
            <meshStandardMaterial
              color="#09090b"
              metalness={0.55}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0, -0.052]}>
            <ringGeometry args={[0.9, 0.98, 72]} />
            <meshStandardMaterial
              color="#FFC107"
              emissive="#FFC107"
              emissiveIntensity={2.1}
              metalness={0.2}
              roughness={0.3}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0, -0.045]}>
            <planeGeometry args={[2.65, 2.65]} />
            <meshBasicMaterial
              ref={glowMaterial}
              map={glowTexture}
              transparent
              opacity={0.3}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
          <mesh
            position={[0, 0, 0]}
            onClick={(event) => {
              event.stopPropagation();
              onReset();
            }}
            onPointerOver={(event) => {
              event.stopPropagation();
              setHovered(true);
            }}
            onPointerOut={() => setHovered(false)}
          >
            <planeGeometry args={[1.46, 1.46]} />
            <meshBasicMaterial
              ref={logoMaterial}
              map={logoTexture}
              transparent
              opacity={0}
              alphaTest={0.05}
              depthWrite={false}
              toneMapped={false}
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>
        </BillboardLogo>
      </group>
    </group>
  );
}

function BillboardLogo({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);
  const target = useRef(new THREE.Vector3());
  useFrame(() => {
    if (!group.current) return;
    target.current.copy(camera.position);
    group.current.lookAt(target.current);
  });
  return <group ref={group}>{children}</group>;
}

function StationLabel({
  lab,
  station,
  selected,
  hovered,
  onHover,
  onSelect,
}: {
  lab: Lab;
  station: StationConfig;
  selected: boolean;
  hovered: boolean;
  onHover: (value: boolean) => void;
  onSelect: () => void;
}) {
  return (
    <Html
      center
      position={station.labelPosition}
      zIndexRange={[18, 4]}
      style={{ pointerEvents: "auto" }}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        onPointerEnter={() => onHover(true)}
        onPointerLeave={() => onHover(false)}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
        aria-label={`Select ${lab.name}`}
        aria-pressed={selected}
        title={`Lab ${lab.number}: ${lab.name}`}
        className={cn(
          "flex h-7 w-7 flex-col items-center justify-center rounded-full border font-mono text-[9px] font-bold shadow-[0_8px_24px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors lg:hidden",
          selected
            ? "border-spark-yellow bg-spark-yellow text-ink"
            : "border-spark-yellow/40 bg-[#08080a]/92 text-spark-yellow hover:border-spark-yellow",
          (selected || hovered) && "hidden",
        )}
      >
        {lab.number}
      </button>
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 8, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          delay: 0.55 + station.index * 0.055,
          duration: 0.45,
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={(event) => {
          event.stopPropagation();
          onSelect();
        }}
        onPointerEnter={() => onHover(true)}
        onPointerLeave={() => onHover(false)}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
        className={cn(
          "group/label w-[84px] rounded-lg border px-1.5 py-1.5 text-left shadow-[0_10px_28px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors xl:w-[104px] xl:rounded-xl xl:px-2.5 xl:py-2",
          selected || hovered
            ? "border-spark-yellow/70 bg-[#111]/98 shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
            : "hidden border-white/10 bg-[#08080a]/92 hover:border-spark-yellow/45 lg:block",
        )}
        aria-label={`Select ${lab.name}`}
        aria-pressed={selected}
      >
        <span className="flex items-center justify-between gap-1">
          <span className="font-mono text-[6.5px] font-bold uppercase tracking-[0.16em] text-spark-yellow sm:text-[8px]">
            LAB {lab.number}
          </span>
          <span
            className={cn(
              "h-1 w-1 rounded-full transition-colors sm:h-1.5 sm:w-1.5",
              selected
                ? "bg-spark-yellow shadow-[0_0_8px_#FFC107]"
                : hovered
                  ? "bg-spark-yellow/80"
                  : "bg-white/20",
            )}
          />
        </span>
        <span className="mt-0.5 block text-[7.5px] font-semibold leading-[1.15] text-white/90 sm:mt-1 sm:text-[10px]">
          {lab.name}
        </span>
        <span
          className={cn(
            "block overflow-hidden text-[6.5px] leading-tight text-white/45 transition-all duration-200 sm:text-[8px]",
            hovered || selected ? "mt-0.5 max-h-5 opacity-100" : "max-h-0 opacity-0",
          )}
        >
          {lab.tagline}
        </span>
      </motion.button>
    </Html>
  );
}

function LabStation({
  lab,
  station,
  selected,
  reduceMotion,
  onSelect,
}: {
  lab: Lab;
  station: StationConfig;
  selected: boolean;
  reduceMotion: boolean;
  onSelect: (id: string | null) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const model = useRef<THREE.Group>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const underglow = useRef<THREE.MeshBasicMaterial>(null);
  const [platformHovered, setPlatformHovered] = useState(false);
  const [labelHovered, setLabelHovered] = useState(false);
  const hovered = platformHovered || labelHovered;
  const active = hovered || selected;
  useCursor(hovered);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const t = clock.elapsedTime;
    const reveal = reduceMotion
      ? 1
      : THREE.MathUtils.clamp((t - station.index * 0.055) / 0.65, 0, 1);
    const appeared = easeOutCubic(reveal);

    const targetY = active ? (selected ? 0.2 : 0.14) : 0;
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      targetY,
      5.5,
      delta,
    );
    group.current.scale.setScalar(
      reduceMotion ? 1 : Math.max(0.001, appeared),
    );

    if (model.current) {
      const float = reduceMotion
        ? 0
        : Math.sin(t * 0.85 + station.index * 1.7) * 0.018;
      model.current.position.y = THREE.MathUtils.damp(
        model.current.position.y,
        0.225 + float + (active ? 0.02 : 0),
        4,
        delta,
      );
      if (!reduceMotion) {
        model.current.rotation.y += delta * (active ? 0.48 : 0.075);
      }
    }

    if (ring.current) {
      ring.current.emissiveIntensity = THREE.MathUtils.damp(
        ring.current.emissiveIntensity,
        1.25 + appeared * 0.4 + (active ? 1.6 : 0),
        5,
        delta,
      );
    }

    if (underglow.current) {
      underglow.current.opacity = THREE.MathUtils.damp(
        underglow.current.opacity,
        (active ? 0.3 : 0.09) * appeared,
        5,
        delta,
      );
    }
  });

  return (
    <group
      ref={group}
      position={station.position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(lab.id);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setPlatformHovered(true);
      }}
      onPointerOut={() => setPlatformHovered(false)}
    >
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <cylinderGeometry
          args={[PLATFORM_RADIUS, PLATFORM_RADIUS * 1.06, 0.18, 64]}
        />
        <meshStandardMaterial color="#0a0a0c" metalness={0.58} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.19, 0]} receiveShadow>
        <cylinderGeometry
          args={[PLATFORM_RADIUS * 0.98, PLATFORM_RADIUS * 0.98, 0.025, 64]}
        />
        <meshStandardMaterial color="#161618" metalness={0.38} roughness={0.46} />
      </mesh>
      <mesh
        position={[0, 0.205, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[PLATFORM_RADIUS * 0.84, 64]} />
        <meshStandardMaterial color="#0f0f11" metalness={0.3} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.214, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[PLATFORM_RADIUS * 0.84, PLATFORM_RADIUS, 80]} />
        <meshStandardMaterial
          ref={ring}
          color="#FFC107"
          emissive="#FFC107"
          emissiveIntensity={1.3}
          metalness={0.3}
          roughness={0.3}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[PLATFORM_RADIUS * 1.3, 64]} />
        <meshBasicMaterial
          ref={underglow}
          color="#FFC107"
          transparent
          opacity={0.1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <Line
        points={[
          [
            Math.cos(station.angle) * (PLATFORM_RADIUS + 0.04),
            0.26,
            Math.sin(station.angle) * (PLATFORM_RADIUS + 0.04),
          ],
          [
            Math.cos(station.angle) * (LABEL_OFFSET * 0.9),
            0.48,
            Math.sin(station.angle) * (LABEL_OFFSET * 0.9),
          ],
        ]}
        color="#FFC107"
        lineWidth={0.7}
        transparent
        opacity={active ? 0.5 : 0.18}
      />
      <mesh
        position={[
          Math.cos(station.angle) * (PLATFORM_RADIUS + 0.04),
          0.26,
          Math.sin(station.angle) * (PLATFORM_RADIUS + 0.04),
        ]}
      >
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshBasicMaterial
          color="#FFD54F"
          transparent
          opacity={active ? 0.95 : 0.5}
          toneMapped={false}
        />
      </mesh>

      {selected && (
        <mesh position={[0, 0.225, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry
            args={[PLATFORM_RADIUS * 1.12, 0.014, 8, 88]}
          />
          <meshBasicMaterial color="#FFD54F" toneMapped={false} />
        </mesh>
      )}

      <group ref={model} position={[0, 0.225, 0]} scale={0.72}>
        <LabModel id={lab.id} />
      </group>

      {active && (
        <pointLight
          position={[0, 1.2, 0]}
          color="#FFC107"
          intensity={selected ? 9 : 5}
          distance={3.6}
          decay={2}
        />
      )}

      <StationLabel
        lab={lab}
        station={station}
        selected={selected}
        hovered={hovered}
        onHover={setLabelHovered}
        onSelect={() => onSelect(lab.id)}
      />
    </group>
  );
}

function Pathways() {
  return (
    <group>
      {STATIONS.map((station) => (
        <Line
          key={station.id}
          points={[
            [0, 0.045, 0],
            [station.position[0] * 0.93, 0.045, station.position[2] * 0.93],
          ]}
          color="#FFC107"
          lineWidth={0.65}
          transparent
          opacity={0.2}
          dashed
          dashSize={0.2}
          gapSize={0.16}
        />
      ))}
      <Line
        points={ORBIT_LINE_POINTS}
        color="#FFC107"
        lineWidth={0.7}
        transparent
        opacity={0.2}
        dashed
        dashSize={0.26}
        gapSize={0.22}
      />
      <Line
        points={OUTER_RING_POINTS}
        color="#FFC107"
        lineWidth={0.5}
        transparent
        opacity={0.09}
      />
    </group>
  );
}

function Ground({ quality }: { quality: SceneQuality }) {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.035, 0]}
        receiveShadow
      >
        <circleGeometry args={[36, 96]} />
        <meshStandardMaterial color="#070708" roughness={0.92} metalness={0.08} />
      </mesh>
      {quality !== "low" && (
        <Grid
          position={[0, -0.028, 0]}
          args={[42, 42]}
          cellSize={0.8}
          cellThickness={0.4}
          cellColor="#1d1d1f"
          sectionSize={4}
          sectionThickness={0.65}
          sectionColor="#332b16"
          fadeDistance={26}
          fadeStrength={2.2}
          fadeFrom={0}
          followCamera={false}
          infiniteGrid={false}
        />
      )}
    </group>
  );
}

function Scene({
  selectedId,
  onSelect,
  onReset,
  zoom,
  resetSignal,
  explore,
  rotateMode,
  reduceMotion,
  quality,
}: {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onReset: () => void;
  zoom: number;
  resetSignal: number;
  explore: boolean;
  rotateMode: boolean;
  reduceMotion: boolean;
  quality: SceneQuality;
}) {
  const settings = QUALITY_SETTINGS[quality];
  const size = useThree((state) => state.size);
  const fitDistance = getFitDistance(size);

  return (
    <>
      <color attach="background" args={["#050506"]} />
      <fog attach="fog" args={["#050506", 42, 86]} />

      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#fff4d0", "#080808", 0.75]} />
      <directionalLight
        position={[12, 18, 10]}
        intensity={2.6}
        color="#fff1cf"
        castShadow={settings.shadows}
        shadow-mapSize={[settings.shadowMap, settings.shadowMap]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
        shadow-bias={-0.0002}
        shadow-radius={3}
      />
      <directionalLight
        position={[-14, 9, -12]}
        intensity={0.85}
        color="#7bc8ff"
      />
      <pointLight
        position={[0, 4.5, 0]}
        intensity={28}
        distance={14}
        decay={2}
        color="#FFC107"
      />

      <Ground quality={quality} />
      <Pathways />

      <CentralHub onReset={onReset} reduceMotion={reduceMotion} />

      {STATIONS.map((station) => {
        const lab = labs.find((item) => item.id === station.id);
        if (!lab) return null;
        return (
          <LabStation
            key={station.id}
            lab={lab}
            station={station}
            selected={selectedId === station.id}
            reduceMotion={reduceMotion}
            onSelect={onSelect}
          />
        );
      })}

      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.58}
        scale={30}
        blur={2.4}
        far={4.5}
        resolution={quality === "low" ? 128 : 512}
        frames={1}
      />

      {quality !== "low" && (
        <DreiSparkles
          count={quality === "ultra" ? 82 : quality === "high" ? 60 : 38}
          scale={[23, 7, 23]}
          size={1.35}
          speed={0.22}
          opacity={0.28}
          color="#FFD54F"
          position={[0, 2.8, 0]}
        />
      )}

      <OrbitControls
        makeDefault
        enabled
        enableRotate={rotateMode}
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        minDistance={8}
        maxDistance={fitDistance * 1.55}
        minPolarAngle={0.38}
        maxPolarAngle={1.24}
        rotateSpeed={0.62}
        zoomSpeed={0.7}
        autoRotate={explore && !selectedId && !reduceMotion}
        autoRotateSpeed={0.55}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_ROTATE,
        }}
      />
      <CameraRig
        selectedId={selectedId}
        zoom={zoom}
        resetSignal={resetSignal}
        reduceMotion={reduceMotion}
        fitDistance={fitDistance}
      />
      <SceneCleanup />
    </>
  );
}

function UniverseFallback({
  selectedId,
  onSelect,
  onReset,
}: {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onReset: () => void;
}) {
  const radius = 34;
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#050506]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,193,7,0.16),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.55)_70%)]" />
      <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 sm:h-32 sm:w-32">
        <div className="absolute inset-0 rounded-full border border-spark-yellow/40 bg-ink shadow-[0_0_60px_rgba(255,193,7,0.35)]" />
        <button
          type="button"
          onClick={onReset}
          className="absolute inset-2 overflow-hidden rounded-full bg-white/5 p-2"
          aria-label="Reset the laboratory universe"
        >
          <Image
            src={assets.branding.mark}
            alt="Nano Spark"
            fill
            sizes="128px"
            className="object-contain p-3"
          />
        </button>
        <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] font-bold uppercase tracking-[0.22em] text-spark-yellow/70">
          Nano Spark hub
        </span>
      </div>

      {STATIONS.map((station) => {
        const lab = labs.find((item) => item.id === station.id);
        if (!lab) return null;
        const left = 50 + Math.cos(station.angle) * radius;
        const top = 50 + Math.sin(station.angle) * radius;
        const selected = selectedId === station.id;
        return (
          <button
            key={lab.id}
            type="button"
            onClick={() => onSelect(lab.id)}
            style={{ left: `${left}%`, top: `${top}%` }}
            className={cn(
              "absolute w-[92px] -translate-x-1/2 -translate-y-1/2 rounded-xl border px-2 py-1.5 text-left shadow-[0_14px_36px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors sm:w-[122px]",
              selected
                ? "border-spark-yellow bg-[#171510]"
                : "border-white/10 bg-[#0b0b0d]/90 hover:border-spark-yellow/50",
            )}
          >
            <span className="block font-mono text-[7px] font-bold uppercase tracking-[0.16em] text-spark-yellow sm:text-[8px]">
              LAB {lab.number}
            </span>
            <span className="mt-0.5 block text-[8px] font-semibold leading-tight text-white/90 sm:text-[10px]">
              {lab.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function LabUniverseStage({ className }: { className?: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [explore, setExplore] = useState(false);
  const [rotateMode, setRotateMode] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const webgl = useWebGLAvailable();
  const reduceMotion = useReducedMotion() ?? false;
  const quality = useDeviceQuality();
  const settings = QUALITY_SETTINGS[quality];
  const active = useSceneActivity(containerRef);

  const selectedLab = useMemo(
    () => labs.find((lab) => lab.id === selectedId) ?? null,
    [selectedId],
  );

  function reset() {
    setSelectedId(null);
    setZoom(DEFAULT_ZOOM);
    setExplore(false);
    setRotateMode(true);
    setResetSignal((value) => value + 1);
  }

  function setZoomSafe(value: number) {
    setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, value)));
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative h-full w-full select-none overflow-hidden bg-[#050506] text-white",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,193,7,0.13),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,transparent_30%,rgba(0,0,0,0.58)_100%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,193,7,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(255,193,7,0.22)_1px,transparent_1px)] [background-size:54px_54px]" />

      <div
        className="absolute inset-0 [touch-action:none]"
        onWheel={(event) => event.stopPropagation()}
      >
        {webgl === true ? (
          <SceneErrorBoundary
            fallback={
              <UniverseFallback
                selectedId={selectedId}
                onSelect={setSelectedId}
                onReset={reset}
              />
            }
          >
            <Canvas
              className="!absolute inset-0"
              shadows={
                settings.shadows ? { type: THREE.PCFSoftShadowMap } : false
              }
              dpr={settings.dpr}
              frameloop={active ? "always" : "demand"}
              performance={{ min: 0.45 }}
              camera={{
                position: [22, 19, 26],
                fov: CAMERA_FOV,
                near: 0.1,
                far: 220,
              }}
              gl={{
                antialias: true,
                powerPreference: "high-performance",
              }}
              onPointerMissed={() => setSelectedId(null)}
            >
              <Suspense fallback={null}>
                <Scene
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onReset={reset}
                  zoom={zoom}
                  resetSignal={resetSignal}
                  explore={explore}
                  rotateMode={rotateMode}
                  reduceMotion={reduceMotion}
                  quality={quality}
                />
              </Suspense>
            </Canvas>
          </SceneErrorBoundary>
        ) : webgl === false ? (
          <UniverseFallback
            selectedId={selectedId}
            onSelect={setSelectedId}
            onReset={reset}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-spark-yellow/30 bg-spark-yellow/10">
              <Sparkles className="h-5 w-5 animate-pulse text-spark-yellow" />
            </span>
            <p className="font-display text-sm font-semibold text-white">
              Booting the lab universe…
            </p>
            <p className="text-[9px] uppercase tracking-[0.24em] text-white/35">
              Thirteen labs
            </p>
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4 lg:p-5">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-black/55 px-2.5 py-1.5 shadow-lg backdrop-blur-xl sm:gap-2.5 sm:px-3">
          <span className="relative flex h-6 w-6 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-white/5 sm:h-7 sm:w-7">
            <Image
              src={assets.branding.mark}
              alt=""
              fill
              sizes="28px"
              className="object-contain p-1"
            />
          </span>
          <span>
            <span className="block font-mono text-[7px] font-bold uppercase tracking-[0.22em] text-spark-yellow sm:text-[8px]">
              Nano Spark
            </span>
            <span className="block text-[8.5px] font-semibold leading-tight text-white/80 sm:text-[10px]">
              Laboratory universe
            </span>
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-black/55 px-2.5 py-1.5 shadow-lg backdrop-blur-xl sm:gap-2 sm:px-3">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          <span className="text-[7.5px] font-semibold uppercase tracking-[0.16em] text-white/65 sm:text-[8.5px]">
            13 labs available
          </span>
        </div>
      </div>

      <AnimatePresence>
        {!selectedLab && (
          <motion.div
            key="universe-copy"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              delay: 0.45,
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none absolute left-3 top-[68px] z-20 max-w-[228px] sm:left-4 sm:top-[74px] sm:max-w-[286px]"
          >
            <p className="font-mono text-[8.5px] font-bold uppercase tracking-[0.24em] text-spark-yellow/85 sm:text-[9.5px]">
              Build. Experiment. Innovate.
            </p>
            <p className="mt-1.5 font-display text-[14px] font-semibold leading-snug text-white sm:text-[16px]">
              13 interactive labs.{" "}
              <span className="text-white/50">One engineering playground.</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedLab && (
          <motion.aside
            key={selectedLab.id}
            initial={{ opacity: 0, x: -12, y: 8 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: -12, y: 8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-3 top-16 z-30 w-[min(272px,calc(100%-1.5rem))] rounded-2xl border border-spark-yellow/25 bg-[#0a0a0c]/92 p-3.5 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:left-4 sm:top-[72px] sm:p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-spark-yellow/40 bg-spark-yellow/10 font-mono text-[11px] font-bold text-spark-yellow">
                  {selectedLab.number}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[7.5px] font-bold uppercase tracking-[0.2em] text-spark-yellow/80">
                    Lab {selectedLab.number}
                  </p>
                  <h3 className="mt-0.5 font-display text-[15px] font-bold leading-tight text-white">
                    {selectedLab.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close lab details"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2.5 text-[10.5px] leading-relaxed text-white/55">
              {selectedLab.description}
            </p>

            <div className="mt-3 flex flex-wrap gap-1">
              {selectedLab.skills.slice(0, 3).map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[8px] text-white/45"
                >
                  {skill}
                </span>
              ))}
            </div>

            <Link
              href={`/playground?lab=${selectedLab.id}`}
              className="mt-3 flex w-full items-center justify-between rounded-xl bg-spark-yellow px-3 py-2 text-[10.5px] font-bold text-ink transition-colors hover:bg-spark-light"
            >
              Explore this lab
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center p-3 sm:p-4">
        <div className="pointer-events-auto flex max-w-full items-center gap-0.5 rounded-2xl border border-white/10 bg-black/70 p-1.5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setExplore((value) => !value)}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-2 py-2 text-[9px] font-semibold transition-colors sm:px-2.5 sm:text-[10px]",
              explore
                ? "bg-spark-yellow text-ink"
                : "text-white/60 hover:bg-white/10 hover:text-white",
            )}
            aria-pressed={explore}
            title="Explore mode"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Explore</span>
          </button>
          <span className="h-4 w-px bg-white/10" />
          <button
            type="button"
            onClick={reset}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Reset camera"
            title="Reset camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setRotateMode((value) => !value)}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-xl transition-colors",
              rotateMode
                ? "bg-spark-yellow/15 text-spark-yellow"
                : "text-white/40 hover:bg-white/10 hover:text-white",
            )}
            aria-pressed={rotateMode}
            aria-label="Toggle drag rotation"
            title="Rotate / interaction mode"
          >
            <Rotate3D className="h-3.5 w-3.5" />
          </button>
          <span className="h-4 w-px bg-white/10" />
          <button
            type="button"
            onClick={() => setZoomSafe(zoom - 10)}
            disabled={zoom <= MIN_ZOOM}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
            aria-label="Zoom out"
            title="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={1}
            value={zoom}
            onChange={(event) => setZoomSafe(Number(event.target.value))}
            className="w-14 accent-[#FFC107] sm:w-24"
            aria-label="Camera zoom"
            title="Camera zoom"
          />
          <span className="w-8 text-center text-[9px] font-semibold tabular-nums text-white/50">
            {Math.round(zoom)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomSafe(zoom + 10)}
            disabled={zoom >= MAX_ZOOM}
            className="flex h-8 w-8 items-center justify-center rounded-xl text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30"
            aria-label="Zoom in"
            title="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

      </div>

      <div className="pointer-events-none absolute bottom-[74px] right-3 z-30 hidden items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-3 py-1.5 text-[9px] text-white/45 backdrop-blur-md sm:flex">
        <MousePointerClick className="h-3 w-3" />
        Drag to rotate · Scroll to zoom · Click a lab
      </div>
    </div>
  );
}
