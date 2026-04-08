"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getToken } from "../lib/auth";
import { ApiError, fetchApi } from "../lib/api";
import type { UserProfile } from "../lib/types";

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export function useAuthGuard(): AuthState {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<AuthState>({ user: null, loading: true, error: null });

  useEffect(() => {
    const token = getToken();

    if (!token) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
      return;
    }

    fetchApi<UserProfile>("/auth/me")
      .then((user) => {
        setState({ user, loading: false, error: null });
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
          return;
        }

        const message =
          error instanceof ApiError
            ? error.message
            : "We couldn't verify your session right now. Please try again.";

        setState({ user: null, loading: false, error: message });
      });
  }, [pathname, router]);

  return state;
}
