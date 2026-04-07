import Link from "next/link";
import { PlannerPanel } from "../../../components/detail/PlannerPanel";
import { PageFrame } from "../../../components/ui/PageFrame";

export default function PlannerPage() {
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
      <PlannerPanel />
    </PageFrame>
  );
}

