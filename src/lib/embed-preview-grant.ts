import { createHmac, timingSafeEqual } from "node:crypto";

const PURPOSE = "merchant-theme-preview-v1";

export type EmbedPreviewGrantClaims = {
  firmaId: number;
  sessionId: string;
  parentOrigin: string;
  mode: "current" | "recommended" | "sample";
  exp: number;
};

function secret(): string {
  return process.env.WEBSITE_EMBED_PREVIEW_HMAC_SECRET?.trim() ?? "";
}

function signPayload(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

/** Validates grant issued by pes-server `homepage-builder/embed-preview/grant`. */
export function verifyEmbedPreviewGrant(
  token: string | undefined | null,
  expected: {
    firmaId: number;
    sessionId: string;
    parentOrigin: string;
    mode: "current" | "recommended" | "sample";
  },
): boolean {
  const key = secret();
  if (!key || !token?.trim()) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;
  const expectedSig = signPayload(payloadB64, key);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  } catch {
    return false;
  }
  let claims: EmbedPreviewGrantClaims & { purpose?: string };
  try {
    claims = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as EmbedPreviewGrantClaims & {
      purpose?: string;
    };
  } catch {
    return false;
  }
  if (claims.purpose !== PURPOSE) return false;
  if (claims.firmaId !== expected.firmaId) return false;
  if (claims.sessionId !== expected.sessionId) return false;
  if (claims.parentOrigin !== expected.parentOrigin) return false;
  if (claims.mode !== expected.mode) return false;
  if (typeof claims.exp !== "number" || claims.exp < Math.floor(Date.now() / 1000)) return false;
  return true;
}