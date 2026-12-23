import { NextRequest, NextResponse } from "next/server";
import { SERVER_API_URL } from "@/lib/apiConfig";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FORWARD_REQUEST_HEADERS = [
  "accept",
  "accept-language",
  "authorization",
  "content-type",
  "cookie",
  "user-agent",
  "x-requested-with",
];

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await context.params;
    const joinedPath = (path || []).join("/");
    const targetUrl = `${SERVER_API_URL}/${joinedPath}${req.nextUrl.search}`;

    const headers = new Headers();
    for (const name of FORWARD_REQUEST_HEADERS) {
      const value = req.headers.get(name);
      if (value) headers.set(name, value);
    }

    const init: RequestInit = {
      method: req.method,
      headers,
      cache: "no-store",
    };

    if (req.method !== "GET" && req.method !== "HEAD") {
      const bodyBuffer = await req.arrayBuffer();
      if (bodyBuffer.byteLength > 0) {
        init.body = bodyBuffer;
      }
    }

    const upstreamRes = await fetch(targetUrl, init);

    const resHeaders = new Headers();
    const contentType = upstreamRes.headers.get("content-type");
    if (contentType) {
      resHeaders.set("content-type", contentType);
    }
    resHeaders.set("cache-control", "no-store");

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const setCookies: string[] =
      typeof (upstreamRes.headers as unknown as { getSetCookie?: () => string[] })
        .getSetCookie === "function"
        ? (
            upstreamRes.headers as unknown as { getSetCookie: () => string[] }
          ).getSetCookie()
        : upstreamRes.headers.get("set-cookie")
        ? [upstreamRes.headers.get("set-cookie") as string]
        : [];

    for (const rawCookie of setCookies) {
      let cleaned = rawCookie.replace(/;\s*Domain=[^;]+/gi, "");
      if (!isHttps) {
        cleaned = cleaned
          .replace(/;\s*Secure/gi, "")
          .replace(/;\s*SameSite=None/gi, "; SameSite=Lax");
      }
      resHeaders.append("set-cookie", cleaned);
    }

    if (upstreamRes.status === 204 || upstreamRes.status === 304) {
      return new NextResponse(null, {
        status: upstreamRes.status,
        headers: resHeaders,
      });
    }

    const responseBuffer = await upstreamRes.arrayBuffer();
    return new NextResponse(responseBuffer, {
      status: upstreamRes.status,
      headers: resHeaders,
    });
  } catch (error) {
    console.error("[api/backend proxy] Upstream request failed:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to reach backend service",
      },
      { status: 502 }
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
export const HEAD = proxyRequest;

