interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="glass-card flex min-h-[180px] flex-col items-center justify-center px-6 py-10 text-center">
      <p className="font-heading text-2xl uppercase tracking-[0.12em] text-zinc-100">{title}</p>
      <p className="mt-3 max-w-md text-sm text-zinc-400">{description}</p>
    </div>
  );
}

