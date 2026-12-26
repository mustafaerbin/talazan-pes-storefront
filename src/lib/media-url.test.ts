import assert from "node:assert/strict";
import test from "node:test";
import { resolveStoreMediaUrl } from "./media-url.ts";

test("localhost tam URL api yoluna indirgenir", () => {
  const raw = "https://localhost/api/auth/path/images/files/abc/WEBSITE_LOGO";
  assert.equal(resolveStoreMediaUrl(raw), "/api/auth/path/images/files/abc/WEBSITE_LOGO");
});

test("göreli api yolu korunur", () => {
  assert.equal(resolveStoreMediaUrl("/api/public/x"), "/api/public/x");
});

test("boş değer null", () => {
  assert.equal(resolveStoreMediaUrl(""), null);
});