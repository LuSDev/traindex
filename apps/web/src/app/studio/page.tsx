import { listExercises } from '@/lib/exercises';
import { StudioWorkbench } from '@/components/StudioWorkbench';

interface StudioPageProps {
  searchParams: Promise<{ exercise?: string }>;
}

export default async function StudioPage({ searchParams }: StudioPageProps) {
  const { exercise } = await searchParams;
  const exercises = await listExercises();

  return (
    <StudioWorkbench
      initialExercises={exercises}
      initialSelectedId={exercise}
    />
  );
}
