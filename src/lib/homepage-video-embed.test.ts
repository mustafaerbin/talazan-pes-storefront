import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedVideoProviderUrl, normalizedVideoEmbedUrl } from "./homepage-video-embed.ts";

test("rejects non-provider video URLs", () => {
  assert.equal(isAllowedVideoProviderUrl("https://evil.example.com/v"), false);
  assert.equal(normalizedVideoEmbedUrl("https://evil.example.com/v"), "");
});

test("normalizes youtube watch URLs", () => {
  const url = normalizedVideoEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  assert.match(url, /^https:\/\/www\.youtube\.com\/embed\//);
});