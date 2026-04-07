import Link from "next/link";
import { ExerciseDetailPanel } from "../../../../components/detail/ExerciseDetailPanel";
import { PageFrame } from "../../../../components/ui/PageFrame";

export default function ExercisePage({ params }: { params: { name: string } }) {
  const exerciseName = decodeURIComponent(params.name);

  return (
    <PageFrame>
      <div className="mb-5">
        <Link
          href="/dashboard"
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.2em] text-zinc-300 transition hover:bg-white/10"
        >
          Back To Dashboard
        </Link>
      </div>
      <ExerciseDetailPanel exerciseName={exerciseName} />
    </PageFrame>
  );
}

