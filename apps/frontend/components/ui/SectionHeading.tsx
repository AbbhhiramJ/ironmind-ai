import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: ReactNode;
}

export function SectionHeading({ title, eyebrow, description, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? <p className="text-xs uppercase tracking-[0.4em] text-iron-400">{eyebrow}</p> : null}
        <h2 className="mt-2 text-4xl uppercase leading-none text-zinc-100 md:text-5xl">{title}</h2>
        {description ? <p className="mt-3 max-w-2xl text-sm text-zinc-400">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
