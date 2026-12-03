'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import type { ExerciseDefinition, MuscleId } from '@traindex/core';
import { MUSCLE_CATALOG } from '@traindex/core';
import {
  COLOR_NEUTRAL_MUSCLE,
  COLOR_PRIMARY_MUSCLE,
  COLOR_SECONDARY_MUSCLE,
} from './muscle-colors';

interface GltfExerciseSceneProps {
  exercise: ExerciseDefinition;
  currentTime: number;
}

const KNOWN_MUSCLES = new Set<MuscleId>(MUSCLE_CATALOG.map((m) => m.id));

/**
 * Loads decoupled GLB assets (doll + optional machine + optional animation)
 * and synchronizes animation playback & muscle mesh highlighting.
 */
export function GltfExerciseScene({
  exercise,
  currentTime,
}: GltfExerciseSceneProps) {
  const dollUrl = exercise.assets.dollUrl!;
  const dollGltf = useGLTF(dollUrl);
  const machineGltf = useGLTF(exercise.assets.machineUrl || dollUrl);
  const animGltf = useGLTF(exercise.assets.animationUrl || dollUrl);

  const mixer = useMemo(() => {
    return new THREE.AnimationMixer(dollGltf.scene);
  }, [dollGltf.scene]);

  useEffect(() => {
    const clips =
      animGltf.animations.length > 0
        ? animGltf.animations
        : dollGltf.animations;
    if (clips.length === 0) return;

    const firstClip = clips[0];
    if (!firstClip) return;

    const action = mixer.clipAction(firstClip);
    action.play();
    return () => {
      action.stop();
      mixer.uncacheClip(firstClip);
    };
  }, [animGltf.animations, dollGltf.animations, mixer]);

  useEffect(() => {
    mixer.setTime(currentTime);
  }, [currentTime, mixer]);

  useEffect(() => {
    dollGltf.scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const name = obj.name.toLowerCase();
      for (const muscleId of KNOWN_MUSCLES) {
        if (name.includes(muscleId)) {
          const mat = obj.material;
          if (mat instanceof THREE.MeshStandardMaterial) {
            if (exercise.muscles.primary.includes(muscleId)) {
              mat.color.set(COLOR_PRIMARY_MUSCLE);
            } else if (exercise.muscles.secondary.includes(muscleId)) {
              mat.color.set(COLOR_SECONDARY_MUSCLE);
            } else {
              mat.color.set(COLOR_NEUTRAL_MUSCLE);
            }
          }
        }
      }
    });
  }, [dollGltf.scene, exercise.muscles.primary, exercise.muscles.secondary]);

  return (
    <group>
      <primitive object={dollGltf.scene} />
      {exercise.assets.machineUrl ? (
        <primitive object={machineGltf.scene} />
      ) : null}
    </group>
  );
}
