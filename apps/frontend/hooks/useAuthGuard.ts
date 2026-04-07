"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getToken } from "../lib/auth";
import { ApiError, fetchApi } from "../lib/api";
import type { UserProfile } from "../lib/types";

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
}

export function useAuthGuard(): AuthState {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    const token = getToken();

    if (!token) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
      return;
    }

    fetchApi<UserProfile>("/auth/me")
      .then((user) => {
        setState({ user, loading: false });
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
          return;
        }

        setState({ user: null, loading: false });
      });
  }, [pathname, router]);

  return state;
}

