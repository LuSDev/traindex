import type { MuscleId } from '@traindex/core';

export const COLOR_PRIMARY_MUSCLE = '#dc2626';
export const COLOR_SECONDARY_MUSCLE = '#f97316';
export const COLOR_NEUTRAL_MUSCLE = '#d4d4d8';

/**
 * Resolves the highlight color for a given muscle based on active primary/secondary lists.
 */
export function getMuscleColor(
  muscleId: MuscleId,
  primary: MuscleId[],
  secondary: MuscleId[],
): string {
  if (primary.includes(muscleId)) return COLOR_PRIMARY_MUSCLE;
  if (secondary.includes(muscleId)) return COLOR_SECONDARY_MUSCLE;
  return COLOR_NEUTRAL_MUSCLE;
}
