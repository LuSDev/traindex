import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import type { ExerciseDefinition } from '@traindex/core';

export async function POST(request: Request) {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Studio export is only available in development.' },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const exercise = body as Partial<ExerciseDefinition>;
  if (!exercise.id || !/^[a-z0-9-]+$/.test(exercise.id)) {
    return NextResponse.json(
      {
        error:
          'El campo "id" es obligatorio y solo puede contener minúsculas, números y guiones.',
      },
      { status: 400 },
    );
  }

  if (!exercise.name || !exercise.phases || !exercise.muscles) {
    return NextResponse.json(
      { error: 'Faltan campos obligatorios (name, phases o muscles).' },
      { status: 400 },
    );
  }

  // Strip ephemeral blob: URLs before writing persistent JSON
  const sanitized: ExerciseDefinition = {
    ...(exercise as ExerciseDefinition),
    assets: {
      dollUrl: exercise.assets?.dollUrl?.startsWith('blob:')
        ? undefined
        : exercise.assets?.dollUrl,
      machineUrl: exercise.assets?.machineUrl?.startsWith('blob:')
        ? undefined
        : exercise.assets?.machineUrl,
      animationUrl: exercise.assets?.animationUrl?.startsWith('blob:')
        ? undefined
        : exercise.assets?.animationUrl,
      posterUrl: exercise.assets?.posterUrl?.startsWith('blob:')
        ? undefined
        : exercise.assets?.posterUrl,
    },
  };

  const exercisesDir = path.join(process.cwd(), 'public', 'exercises');
  await fs.mkdir(exercisesDir, { recursive: true });

  const targetPath = path.join(exercisesDir, `${sanitized.id}.json`);
  const content = JSON.stringify(sanitized, null, 2) + '\n';
  await fs.writeFile(targetPath, content, 'utf-8');

  return NextResponse.json({
    ok: true,
    path: `public/exercises/${sanitized.id}.json`,
    bytes: Buffer.byteLength(content, 'utf-8'),
  });
}
