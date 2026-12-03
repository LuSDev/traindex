import fs from 'node:fs/promises';
import path from 'node:path';
import {
  SAMPLE_EXERCISES,
  type ExerciseDefinition,
} from '@traindex/core';

const EXERCISES_DIR = path.join(process.cwd(), 'public', 'exercises');

export async function loadExerciseById(
  id: string,
): Promise<ExerciseDefinition | null> {
  if (!/^[a-z0-9-]+$/.test(id)) {
    return null;
  }

  try {
    const filePath = path.join(EXERCISES_DIR, `${id}.json`);
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as ExerciseDefinition;
  } catch {
    return SAMPLE_EXERCISES[id] ?? null;
  }
}

export async function listExercises(): Promise<ExerciseDefinition[]> {
  const byId = new Map<string, ExerciseDefinition>(
    Object.entries(SAMPLE_EXERCISES),
  );

  try {
    const files = await fs.readdir(EXERCISES_DIR);
    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      const raw = await fs.readFile(path.join(EXERCISES_DIR, file), 'utf-8');
      const parsed = JSON.parse(raw) as ExerciseDefinition;
      if (parsed.id) {
        byId.set(parsed.id, parsed);
      }
    }
  } catch {
    // Directory may not exist in minimal environments; keep sample fallback.
  }

  return Array.from(byId.values());
}
