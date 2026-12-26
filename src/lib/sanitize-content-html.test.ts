import assert from "node:assert/strict";
import test from "node:test";
import { isSafeMediaUrl, sanitizeContentHtml } from "./sanitize-content-html.ts";

test("sanitizeContentHtml strips scripts, handlers and unsafe urls", () => {
  const dirty = `<p onclick="alert(1)">Merhaba</p><script>alert(1)</script><a href="javascript:alert(1)">x</a><img src="data:text/html,x">`;
  const clean = sanitizeContentHtml(dirty);
  assert.equal(clean.toLowerCase().includes("<script"), false);
  assert.equal(clean.toLowerCase().includes("onclick"), false);
  assert.equal(clean.toLowerCase().includes("javascript:"), false);
  assert.equal(clean.toLowerCase().includes("data:"), false);
  assert.equal(clean.includes("Merhaba"), true);
});

test("isSafeMediaUrl allows relative and https media", () => {
  assert.equal(isSafeMediaUrl("/api/website/media/file/abc"), true);
  assert.equal(isSafeMediaUrl("https://cdn.example/a.jpg"), true);
  assert.equal(isSafeMediaUrl("javascript:alert(1)"), false);
});
