import type { NextRequest } from "next/server";

function getInternalApiOrigin() {
  if (process.env.INTERNAL_API_HOSTPORT) {
    return `http://${process.env.INTERNAL_API_HOSTPORT}`;
  }

  if (process.env.INTERNAL_API_BASE_URL) {
    return process.env.INTERNAL_API_BASE_URL;
  }

  return "http://localhost:4000";
}

async function proxyRequest(
  request: NextRequest,
  context: {
    params: {
      path: string[];
    };
  }
) {
  const internalOrigin = getInternalApiOrigin();
  const joinedPath = context.params.path.join("/");
  const targetUrl = new URL(`/api/${joinedPath}`, internalOrigin);
  targetUrl.search = request.nextUrl.search;

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("connection");
  headers.delete("content-length");

  const proxiedResponse = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer(),
    redirect: "manual",
    cache: "no-store"
  });

  const responseHeaders = new Headers(proxiedResponse.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");

  return new Response(proxiedResponse.body, {
    status: proxiedResponse.status,
    headers: responseHeaders
  });
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PATCH = proxyRequest;
export const PUT = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
export const HEAD = proxyRequest;

