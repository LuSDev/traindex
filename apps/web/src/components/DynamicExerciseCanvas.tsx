'use client';

import dynamic from 'next/dynamic';
import type { ExerciseCanvasProps } from '@traindex/viewer';

const DynamicCanvas = dynamic(
  () => import('@traindex/viewer').then((mod) => mod.ExerciseCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-sm text-slate-500">
        Cargando visor 3D...
      </div>
    ),
  },
);

export function DynamicExerciseCanvas(props: ExerciseCanvasProps) {
  return <DynamicCanvas {...props} />;
}
