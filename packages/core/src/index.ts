import type { ExercisePhaseKey, ExercisePhases } from './types';

export * from './types';
export * from './muscles';
export * from './sample-exercises';

/**
 * Determines which biomechanical phase corresponds to a given timestamp.
 */
export function getPhaseAtTime(
  phases: ExercisePhases,
  time: number,
): ExercisePhaseKey {
  const epsilon = 0.08;
  if (Math.abs(time - phases.initial) <= epsilon) {
    return 'initial';
  }
  const [eccStart, eccEnd] = phases.eccentric;
  if (time >= eccStart && time <= eccEnd) {
    return 'eccentric';
  }
  return 'concentric';
}
