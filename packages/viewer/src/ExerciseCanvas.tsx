'use client';

import { type ComponentRef, Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type {
  CameraPreset,
  ExerciseDefinition,
  ExercisePhaseKey,
} from '@traindex/core';
import { ProceduralBenchPress } from './ProceduralBenchPress';
import { GltfExerciseScene } from './GltfExerciseScene';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface ExerciseCanvasProps {
  exercise: ExerciseDefinition;
  currentTime: number;
  isPlaying: boolean;
  speed?: number;
  activePhaseLoop?: ExercisePhaseKey | null;
  activeCameraPresetId?: string;
  onTimeUpdate?: (time: number) => void;
  onCameraChange?: (camera: CameraPose) => void;
  className?: string;
}

interface SceneControllerProps {
  exercise: ExerciseDefinition;
  currentTime: number;
  isPlaying: boolean;
  speed: number;
  activePhaseLoop: ExercisePhaseKey | null;
  activePreset?: CameraPreset;
  onTimeUpdate?: (time: number) => void;
  onCameraChange?: (camera: CameraPose) => void;
}

function SceneController({
  exercise,
  currentTime,
  isPlaying,
  speed,
  activePhaseLoop,
  activePreset,
  onTimeUpdate,
  onCameraChange,
}: SceneControllerProps) {
  const { camera } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null);
  const timeRef = useRef(currentTime);
  const isUserInteractingRef = useRef(false);
  const desiredPosRef = useRef<THREE.Vector3 | null>(null);
  const desiredTargetRef = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    timeRef.current = currentTime;
  }, [currentTime]);

  useEffect(() => {
    if (!activePreset) return;
    desiredPosRef.current = new THREE.Vector3(...activePreset.position);
    desiredTargetRef.current = new THREE.Vector3(...activePreset.target);
    isUserInteractingRef.current = false;
  }, [activePreset]);

  useFrame((_, delta) => {
    if (isPlaying && onTimeUpdate) {
      const clampedDelta = Math.min(delta, 0.1) * speed;
      let nextTime = timeRef.current + clampedDelta;

      if (activePhaseLoop === 'initial') {
        nextTime = exercise.phases.initial;
      } else if (activePhaseLoop === 'eccentric') {
        const [start, end] = exercise.phases.eccentric;
        if (nextTime < start || nextTime > end) {
          nextTime = start;
        }
      } else if (activePhaseLoop === 'concentric') {
        const [start, end] = exercise.phases.concentric;
        if (nextTime < start || nextTime > end) {
          nextTime = start;
        }
      } else if (exercise.phases.duration > 0) {
        nextTime = nextTime % exercise.phases.duration;
      }

      timeRef.current = nextTime;
      onTimeUpdate(nextTime);
    }

    if (
      !isUserInteractingRef.current &&
      desiredPosRef.current &&
      desiredTargetRef.current &&
      controlsRef.current
    ) {
      camera.position.lerp(desiredPosRef.current, 0.12);
      controlsRef.current.target.lerp(desiredTargetRef.current, 0.12);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredPosRef.current) < 0.01 &&
        controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.01
      ) {
        desiredPosRef.current = null;
        desiredTargetRef.current = null;
      }
    }
  });

  const emitCameraPose = () => {
    if (!onCameraChange || !controlsRef.current) return;
    const p = camera.position;
    const t = controlsRef.current.target;
    onCameraChange({
      position: [
        Number(p.x.toFixed(2)),
        Number(p.y.toFixed(2)),
        Number(p.z.toFixed(2)),
      ],
      target: [
        Number(t.x.toFixed(2)),
        Number(t.y.toFixed(2)),
        Number(t.z.toFixed(2)),
      ],
    });
  };

  return (
    <>
      <color attach="background" args={['#f8fafc']} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 6, 4]} intensity={1.1} />
      <directionalLight position={[-4, 3, -3]} intensity={0.45} />

      {/* Subtle studio floor & grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[3.2, 48]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.95} />
      </mesh>
      <gridHelper args={[4, 16, '#cbd5e1', '#e2e8f0']} position={[0, 0.002, 0]} />

      {exercise.assets.dollUrl ? (
        <Suspense
          fallback={
            <ProceduralBenchPress
              exercise={exercise}
              currentTime={currentTime}
            />
          }
        >
          <GltfExerciseScene exercise={exercise} currentTime={currentTime} />
        </Suspense>
      ) : (
        <ProceduralBenchPress exercise={exercise} currentTime={currentTime} />
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        minDistance={1.4}
        maxDistance={5.2}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI / 2 - 0.04}
        target={activePreset?.target ?? [0, 0.72, 0]}
        onStart={() => {
          isUserInteractingRef.current = true;
          desiredPosRef.current = null;
          desiredTargetRef.current = null;
        }}
        onEnd={emitCameraPose}
      />
    </>
  );
}

/**
 * Shared interactive 3D exercise viewer built with React Three Fiber.
 */
export function ExerciseCanvas({
  exercise,
  currentTime,
  isPlaying,
  speed = 1,
  activePhaseLoop = null,
  activeCameraPresetId,
  onTimeUpdate,
  onCameraChange,
  className = 'h-[380px] w-full',
}: ExerciseCanvasProps) {
  const activePreset =
    exercise.cameraPresets.find((p) => p.id === activeCameraPresetId) ??
    exercise.cameraPresets[0];

  const initialPos = activePreset?.position ?? [2.4, 1.5, 2.6];

  return (
    <div className={className}>
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 40, position: initialPos }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <SceneController
          exercise={exercise}
          currentTime={currentTime}
          isPlaying={isPlaying}
          speed={speed}
          activePhaseLoop={activePhaseLoop}
          activePreset={activePreset}
          onTimeUpdate={onTimeUpdate}
          onCameraChange={onCameraChange}
        />
      </Canvas>
    </div>
  );
}
