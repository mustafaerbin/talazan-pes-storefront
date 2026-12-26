import assert from "node:assert/strict";
import test from "node:test";
import { COMMERCE_READY_ATTR, PREVIEW_READY_ATTR, PREVIEW_READY_VALUE } from "./scenario-readiness.ts";

test("readiness attribute contract is stable", () => {
  assert.equal(PREVIEW_READY_ATTR, "data-preview-ready");
  assert.equal(PREVIEW_READY_VALUE, "true");
  assert.equal(COMMERCE_READY_ATTR, "data-commerce-ready");
});