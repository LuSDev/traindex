'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import type { ExerciseDefinition } from '@traindex/core';
import { getMuscleColor } from './muscle-colors';

interface ProceduralBenchPressProps {
  exercise: ExerciseDefinition;
  currentTime: number;
}

/**
 * Computes normalized press depth (0 = locked out at top, 1 = bottom at chest)
 * smoothly mapped to the exercise's eccentric and concentric phase windows.
 */
function getPressDepth(
  time: number,
  phases: ExerciseDefinition['phases'],
): number {
  const [eccStart, eccEnd] = phases.eccentric;
  const [conStart, conEnd] = phases.concentric;
  const clamped = Math.max(0, Math.min(phases.duration, time));

  const smoothstep = (t: number) => t * t * (3 - 2 * t);

  if (clamped <= eccEnd && eccEnd > eccStart) {
    const t = Math.max(0, Math.min(1, (clamped - eccStart) / (eccEnd - eccStart)));
    return smoothstep(t);
  }

  if (clamped >= conStart && conEnd > conStart) {
    const t = Math.max(0, Math.min(1, (clamped - conStart) / (conEnd - conStart)));
    return 1 - smoothstep(t);
  }

  return 0;
}

interface LimbSegmentProps {
  start: THREE.Vector3;
  end: THREE.Vector3;
  radiusTop: number;
  radiusBottom: number;
  color: string;
}

function LimbSegment({
  start,
  end,
  radiusTop,
  radiusBottom,
  color,
}: LimbSegmentProps) {
  const { midpoint, quaternion, length } = useMemo(() => {
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    return { midpoint: mid, quaternion: quat, length: len };
  }, [start, end]);

  return (
    <mesh position={midpoint} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radiusTop, radiusBottom, length, 16]} />
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.08} />
    </mesh>
  );
}

interface DumbbellProps {
  position: THREE.Vector3;
}

function Dumbbell({ position }: DumbbellProps) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      {/* Handle */}
      <mesh>
        <cylinderGeometry args={[0.02, 0.02, 0.28, 12]} />
        <meshStandardMaterial color="#71717a" roughness={0.35} metalness={0.75} />
      </mesh>
      {/* Left plates */}
      <mesh position={[0, -0.095, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.045, 20]} />
        <meshStandardMaterial color="#18181b" roughness={0.65} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.135, 0]}>
        <cylinderGeometry args={[0.072, 0.072, 0.028, 20]} />
        <meshStandardMaterial color="#27272a" roughness={0.65} metalness={0.2} />
      </mesh>
      {/* Right plates */}
      <mesh position={[0, 0.095, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.045, 20]} />
        <meshStandardMaterial color="#18181b" roughness={0.65} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.135, 0]}>
        <cylinderGeometry args={[0.072, 0.072, 0.028, 20]} />
        <meshStandardMaterial color="#27272a" roughness={0.65} metalness={0.2} />
      </mesh>
    </group>
  );
}

/**
 * Stylized anatomical mannequin performing a flat dumbbell bench press.
 * Used as the zero-asset fallback and default PoC reference scene.
 */
export function ProceduralBenchPress({
  exercise,
  currentTime,
}: ProceduralBenchPressProps) {
  const depth = getPressDepth(currentTime, exercise.phases);

  const primary = exercise.muscles.primary;
  const secondary = exercise.muscles.secondary;

  const pecColor = getMuscleColor('pectoralis_major', primary, secondary);
  const tricepsColor = getMuscleColor('triceps_brachii', primary, secondary);
  const deltColor = getMuscleColor('anterior_deltoid', primary, secondary);
  const bicepsColor = getMuscleColor('biceps_brachii', primary, secondary);
  const absColor = getMuscleColor('abdominals', primary, secondary);
  const quadColor = getMuscleColor('quadriceps', primary, secondary);
  const calfColor = getMuscleColor('calves', primary, secondary);
  const neutralColor = '#d4d4d8';

  const armGeometry = useMemo(() => {
    const buildSide = (side: -1 | 1) => {
      const shoulder = new THREE.Vector3(side * 0.21, 0.57, -0.24);
      const hand = new THREE.Vector3(
        THREE.MathUtils.lerp(side * 0.18, side * 0.31, depth),
        THREE.MathUtils.lerp(1.16, 0.72, depth),
        THREE.MathUtils.lerp(-0.22, -0.2, depth),
      );
      const elbow = new THREE.Vector3(
        THREE.MathUtils.lerp(side * 0.25, side * 0.42, depth),
        THREE.MathUtils.lerp(0.86, 0.44, depth),
        THREE.MathUtils.lerp(-0.23, -0.15, depth),
      );
      const upperMid = new THREE.Vector3().addVectors(shoulder, elbow).multiplyScalar(0.5);
      return { shoulder, elbow, hand, upperMid };
    };
    return {
      left: buildSide(-1),
      right: buildSide(1),
    };
  }, [depth]);

  const legGeometry = useMemo(() => {
    const buildLeg = (side: -1 | 1) => {
      const hip = new THREE.Vector3(side * 0.11, 0.55, 0.24);
      const knee = new THREE.Vector3(side * 0.19, 0.51, 0.63);
      const ankle = new THREE.Vector3(side * 0.21, 0.06, 0.66);
      return { hip, knee, ankle };
    };
    return {
      left: buildLeg(-1),
      right: buildLeg(1),
    };
  }, []);

  return (
    <group>
      {/* Flat Bench */}
      <group>
        {/* Pad */}
        <mesh position={[0, 0.44, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.09, 1.24]} />
          <meshStandardMaterial color="#18181b" roughness={0.7} metalness={0.1} />
        </mesh>
        {/* Front & Rear Support Uprights */}
        <mesh position={[0, 0.22, -0.44]}>
          <boxGeometry args={[0.07, 0.42, 0.07]} />
          <meshStandardMaterial color="#a1a1aa" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.22, 0.38]}>
          <boxGeometry args={[0.07, 0.42, 0.07]} />
          <meshStandardMaterial color="#a1a1aa" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Base Feet */}
        <mesh position={[0, 0.03, -0.44]}>
          <boxGeometry args={[0.48, 0.05, 0.09]} />
          <meshStandardMaterial color="#71717a" roughness={0.45} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.03, 0.38]}>
          <boxGeometry args={[0.48, 0.05, 0.09]} />
          <meshStandardMaterial color="#71717a" roughness={0.45} metalness={0.55} />
        </mesh>
      </group>

      {/* Anatomical Doll (Supine on Bench) */}
      <group>
        {/* Head & Neck */}
        <mesh position={[0, 0.56, -0.58]}>
          <sphereGeometry args={[0.105, 24, 24]} />
          <meshStandardMaterial color={neutralColor} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.54, -0.46]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.06, 0.14, 16]} />
          <meshStandardMaterial color={neutralColor} roughness={0.55} />
        </mesh>

        {/* Torso Core */}
        <mesh position={[0, 0.55, -0.14]} scale={[1.15, 0.68, 1]}>
          <boxGeometry args={[0.3, 0.22, 0.58]} />
          <meshStandardMaterial color={neutralColor} roughness={0.6} />
        </mesh>

        {/* Pectorals (Left & Right) */}
        <mesh position={[-0.085, 0.625, -0.25]} scale={[1.15, 0.55, 0.95]}>
          <sphereGeometry args={[0.085, 20, 20]} />
          <meshStandardMaterial color={pecColor} roughness={0.5} />
        </mesh>
        <mesh position={[0.085, 0.625, -0.25]} scale={[1.15, 0.55, 0.95]}>
          <sphereGeometry args={[0.085, 20, 20]} />
          <meshStandardMaterial color={pecColor} roughness={0.5} />
        </mesh>

        {/* Abdominals */}
        <mesh position={[0, 0.615, -0.02]} scale={[1, 0.45, 1.35]}>
          <boxGeometry args={[0.18, 0.11, 0.2]} />
          <meshStandardMaterial color={absColor} roughness={0.55} />
        </mesh>

        {/* Pelvis / Shorts */}
        <mesh position={[0, 0.54, 0.22]} scale={[1.12, 0.72, 1]}>
          <boxGeometry args={[0.26, 0.18, 0.2]} />
          <meshStandardMaterial color="#3f3f46" roughness={0.75} />
        </mesh>

        {/* Shoulders (Anterior Deltoid) & Arms */}
        {(['left', 'right'] as const).map((sideKey) => {
          const arm = armGeometry[sideKey];
          const sideSign = sideKey === 'left' ? -1 : 1;
          return (
            <group key={sideKey}>
              {/* Deltoid */}
              <mesh position={arm.shoulder}>
                <sphereGeometry args={[0.072, 18, 18]} />
                <meshStandardMaterial color={deltColor} roughness={0.5} />
              </mesh>
              {/* Upper Arm Core (Biceps side) */}
              <LimbSegment
                start={arm.shoulder}
                end={arm.elbow}
                radiusTop={0.056}
                radiusBottom={0.048}
                color={bicepsColor}
              />
              {/* Triceps accent pad along back of upper arm */}
              <mesh
                position={[
                  arm.upperMid.x + sideSign * 0.012,
                  arm.upperMid.y - 0.028,
                  arm.upperMid.z + 0.015,
                ]}
              >
                <sphereGeometry args={[0.046, 16, 16]} />
                <meshStandardMaterial color={tricepsColor} roughness={0.5} />
              </mesh>
              {/* Elbow */}
              <mesh position={arm.elbow}>
                <sphereGeometry args={[0.047, 14, 14]} />
                <meshStandardMaterial color={neutralColor} roughness={0.55} />
              </mesh>
              {/* Forearm */}
              <LimbSegment
                start={arm.elbow}
                end={arm.hand}
                radiusTop={0.044}
                radiusBottom={0.034}
                color={neutralColor}
              />
              {/* Hand */}
              <mesh position={arm.hand}>
                <sphereGeometry args={[0.038, 12, 12]} />
                <meshStandardMaterial color={neutralColor} roughness={0.6} />
              </mesh>
              {/* Dumbbell */}
              <Dumbbell position={arm.hand} />
            </group>
          );
        })}

        {/* Legs */}
        {(['left', 'right'] as const).map((sideKey) => {
          const leg = legGeometry[sideKey];
          return (
            <group key={sideKey}>
              <LimbSegment
                start={leg.hip}
                end={leg.knee}
                radiusTop={0.088}
                radiusBottom={0.068}
                color={quadColor}
              />
              <mesh position={leg.knee}>
                <sphereGeometry args={[0.064, 14, 14]} />
                <meshStandardMaterial color={neutralColor} roughness={0.55} />
              </mesh>
              <LimbSegment
                start={leg.knee}
                end={leg.ankle}
                radiusTop={0.06}
                radiusBottom={0.04}
                color={calfColor}
              />
              {/* Foot */}
              <mesh position={[leg.ankle.x, 0.035, leg.ankle.z + 0.07]}>
                <boxGeometry args={[0.085, 0.06, 0.2]} />
                <meshStandardMaterial color={neutralColor} roughness={0.65} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
