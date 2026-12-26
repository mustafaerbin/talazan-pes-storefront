import { ImageResponse } from "next/og";
import { isIsolatedStorefrontRoute } from "@/lib/isolated-route";
import { resolveFirmaId } from "@/lib/tenant";
import { getFaviconDataUrl } from "@/modules/store/store.server";
import { storeService } from "@/services/store.service";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

/** 32×32 düz renk PNG — kiracı yokken veya OG başarısızken. */
const FALLBACK_PNG = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAOElEQVR42u3OMQEAAAgDoNm/9K4hHwQAAAAAAAAAAAAAAAAAAADgSQM9AAGe2NGPAAAAAElFTkSuQmCC",
  ),
  (c) => c.charCodeAt(0),
);

function fallbackIconResponse() {
  return new Response(FALLBACK_PNG, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=300",
    },
  });
}

async function faviconDataUrl(): Promise<string | null> {
  try {
    if (await isIsolatedStorefrontRoute()) return null;
    let firmaId = 0;
    try {
      firmaId = await resolveFirmaId();
    } catch {
      return null;
    }
    if (firmaId <= 0) return null;
    const config = await storeService.getConfig(firmaId);
    const src = config.ayarlar?.faviconUrl?.trim().replace("://localhost", "://127.0.0.1");
    if (!src) return null;
    return await getFaviconDataUrl(src);
  } catch {
    return null;
  }
}

export default async function Icon() {
  try {
    const src = await faviconDataUrl();
    if (!src) {
      return fallbackIconResponse();
    }
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" width={32} height={32} style={{ objectFit: "contain" }} />
        </div>
      ),
      { ...size },
    );
  } catch {
    return fallbackIconResponse();
  }
}