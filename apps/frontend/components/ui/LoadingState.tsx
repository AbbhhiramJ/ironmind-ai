export function LoadingState({ label = "Loading IronMind AI..." }: { label?: string }) {
  return (
    <div className="flex min-h-[240px] items-center justify-center">
      <div className="flex items-center gap-3 rounded-full border border-iron-500/30 bg-black/40 px-5 py-3 text-sm text-zinc-200">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-iron-500" />
        {label}
      </div>
    </div>
  );
}

