"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function RouteOverlay({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        router.back();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          router.back();
        }
      }}
      role="presentation"
    >
      <div
        className={`h-full w-full overflow-y-auto border-l border-white/10 bg-[#070707]/95 shadow-[0_30px_80px_rgba(0,0,0,0.6)] transition duration-300 lg:w-[70vw] ${
          mounted ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
        }`}
      >
        <div className="min-h-full p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

