import { notFound } from 'next/navigation';
import { loadExerciseById } from '@/lib/exercises';
import { PublicExerciseView } from '@/components/PublicExerciseView';

interface ExercisePageProps {
  params: Promise<{ id: string }>;
}

export default async function ExercisePage({ params }: ExercisePageProps) {
  const { id } = await params;
  const exercise = await loadExerciseById(id);

  if (!exercise) {
    notFound();
  }

  return <PublicExerciseView exercise={exercise} />;
}
