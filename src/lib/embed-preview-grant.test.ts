import { createHmac } from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import { verifyEmbedPreviewGrant } from "./embed-preview-grant.ts";

function issue(secret: string, claims: Record<string, unknown>) {
  const payloadB64 = Buffer.from(JSON.stringify({ purpose: "merchant-theme-preview-v1", ...claims })).toString(
    "base64url",
  );
  const sig = createHmac("sha256", secret).update(payloadB64).digest("base64url");
  return `${payloadB64}.${sig}`;
}

test("verifyEmbedPreviewGrant accepts valid token", () => {
  process.env.WEBSITE_EMBED_PREVIEW_HMAC_SECRET = "unit-test-secret";
  delete process.env.JWT_SECRET;
  const token = issue("unit-test-secret", {
    firmaId: 22,
    sessionId: "s1",
    parentOrigin: "http://127.0.0.1:24200",
    mode: "recommended",
    exp: Math.floor(Date.now() / 1000) + 120,
  });
  assert.equal(
    verifyEmbedPreviewGrant(token, {
      firmaId: 22,
      sessionId: "s1",
      parentOrigin: "http://127.0.0.1:24200",
      mode: "recommended",
    }),
    true,
  );
});

test("verifyEmbedPreviewGrant rejects wrong firma", () => {
  process.env.WEBSITE_EMBED_PREVIEW_HMAC_SECRET = "unit-test-secret";
  delete process.env.JWT_SECRET;
  const token = issue("unit-test-secret", {
    firmaId: 22,
    sessionId: "s1",
    parentOrigin: "http://127.0.0.1:24200",
    mode: "recommended",
    exp: Math.floor(Date.now() / 1000) + 120,
  });
  assert.equal(
    verifyEmbedPreviewGrant(token, {
      firmaId: 1,
      sessionId: "s1",
      parentOrigin: "http://127.0.0.1:24200",
      mode: "recommended",
    }),
    false,
  );
});