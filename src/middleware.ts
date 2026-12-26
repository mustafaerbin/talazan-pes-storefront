import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getInternalApiBase, TENANT_FIRMA_HEADER } from "@/lib/tenant-api";
import {
  VITRIN_ACCENT_HEADER,
  VITRIN_PRIMARY_HEADER,
  VITRIN_SECONDARY_HEADER,
  VITRIN_TEMA_HEADER,
  previewFromSearchParams,
} from "@/lib/vitrin-preview";

function applyVitrinPreviewHeaders(request: NextRequest, requestHeaders: Headers): void {
  const preview = previewFromSearchParams(request.nextUrl.searchParams);
  if (preview.themeCode) {
    requestHeaders.set(VITRIN_TEMA_HEADER, preview.themeCode);
  }
  if (preview.primary) {
    requestHeaders.set(VITRIN_PRIMARY_HEADER, preview.primary);
  }
  if (preview.secondary) {
    requestHeaders.set(VITRIN_SECONDARY_HEADER, preview.secondary);
  }
  if (preview.accent) {
    requestHeaders.set(VITRIN_ACCENT_HEADER, preview.accent);
  }
}

const resolveCache = new Map<string, { firmaId: number; expiresAt: number }>();
const CACHE_TTL_MS = 0;

async function resolveFirmaIdCached(host: string): Promise<number | null> {
  const now = Date.now();
  const cached = resolveCache.get(host);
  if (cached && cached.expiresAt > now) {
    return cached.firmaId;
  }

  const base = getInternalApiBase();
  const response = await fetch(`${base}/public/store/resolve?host=${encodeURIComponent(host)}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    return null;
  }
  const body = (await response.json()) as { data?: { firmaId?: number } };
  const firmaId = body.data?.firmaId;
  if (typeof firmaId !== "number") {
    return null;
  }
  resolveCache.set(host, { firmaId, expiresAt: now + CACHE_TTL_MS });
  return firmaId;
}

const THEME_DEMO_PREFIX = "/tema-onizleme";

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith(THEME_DEMO_PREFIX)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete("x-talazan-theme-demo");
    requestHeaders.delete("x-talazan-fixture-preview");
    requestHeaders.delete(TENANT_FIRMA_HEADER);
    requestHeaders.set("x-talazan-theme-demo", "1");
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (request.nextUrl.pathname === "/icon" || request.nextUrl.pathname === "/apple-icon") {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete("x-talazan-theme-demo");
    requestHeaders.delete("x-talazan-fixture-preview");
    requestHeaders.delete(TENANT_FIRMA_HEADER);
    requestHeaders.set("x-talazan-theme-demo", "1");
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (
    request.nextUrl.pathname.startsWith("/embed/home-preview") ||
    request.nextUrl.pathname.startsWith("/embed/merchant-theme-preview")
  ) {
    const firmaParam = request.nextUrl.searchParams.get("firmaId");
    const parentOrigin = request.nextUrl.searchParams.get("parentOrigin");
    const requestHeaders = new Headers(request.headers);
    if (firmaParam && /^\d+$/.test(firmaParam)) {
      requestHeaders.set(TENANT_FIRMA_HEADER, firmaParam);
    }
    if (parentOrigin) {
      requestHeaders.set("x-talazan-embed-parent", parentOrigin);
    }
    applyVitrinPreviewHeaders(request, requestHeaders);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (process.env.NODE_ENV === "development" && request.nextUrl.pathname.startsWith("/dev/")) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete("x-talazan-theme-demo");
    requestHeaders.delete("x-talazan-fixture-preview");
    requestHeaders.delete(TENANT_FIRMA_HEADER);
    requestHeaders.set("x-talazan-fixture-preview", "1");
    applyVitrinPreviewHeaders(request, requestHeaders);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const rawHost =
    request.headers.get("x-talazan-verified-host") ??
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    "";
  const hostWithPort = rawHost.split(",")[0]?.trim().toLowerCase() ?? "";
  const hostOnly = hostWithPort.split(":")[0] ?? "";

  const method = request.method.toUpperCase();
  if (hostOnly.startsWith("www.") && (method === "GET" || method === "HEAD")) {
    const protoHeader = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
    const proto = protoHeader === "https" || protoHeader === "http"
      ? protoHeader
      : request.nextUrl.protocol.replace(":", "") || "http";
    const publicPort = hostWithPort.includes(":") ? hostWithPort.slice(hostWithPort.indexOf(":")) : "";
    const apexHost = hostOnly.slice(4) + publicPort;
    const location = `${proto}://${apexHost}${request.nextUrl.pathname}${request.nextUrl.search}`;
    return NextResponse.redirect(location, 301);
  }

  const firmaId = await resolveFirmaIdCached(hostWithPort || hostOnly);
  if (firmaId == null) {
    return new NextResponse("Magaza bulunamadi", { status: 404 });
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-talazan-theme-demo");
  requestHeaders.delete("x-talazan-fixture-preview");
  requestHeaders.set(TENANT_FIRMA_HEADER, String(firmaId));
  applyVitrinPreviewHeaders(request, requestHeaders);

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
