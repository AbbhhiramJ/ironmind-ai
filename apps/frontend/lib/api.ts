"use client";

import { clearToken, getToken } from "./auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

interface FetchApiOptions extends RequestInit {
  withAuth?: boolean;
  timeoutMs?: number;
}

export async function fetchApi<T>(path: string, options: FetchApiOptions = {}) {
  const token = getToken();
  const headers = new Headers(options.headers);
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 15000;
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (options.withAuth !== false && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      cache: "no-store",
      signal: controller.signal
    });

    const isJson = response.headers.get("content-type")?.includes("application/json");
    const payload = isJson ? await response.json() : null;

    if (!response.ok) {
      if (response.status === 401) {
        clearToken();
      }

      throw new ApiError(
        (payload as { message?: string } | null)?.message ?? "Request failed.",
        response.status,
        payload
      );
    }

    return payload as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("The server is taking too long to respond. It may still be waking up.", 408, null);
    }

    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
