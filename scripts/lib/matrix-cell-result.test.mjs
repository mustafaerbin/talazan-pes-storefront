import test from "node:test";
import assert from "node:assert/strict";
import { aggregateMatrixCellResult, aggregateNegativeControlResult } from "./matrix-cell-result.mjs";

test("aggregateMatrixCellResult keeps false when eval ok is overwritten by spread bug pattern", () => {
  const out = aggregateMatrixCellResult({
    documentOk: true,
    reasons: [],
    mainStatus: 200,
    finalUrl: "http://localhost/tema-onizleme/modern?cerceve=1",
    theme: "modern",
    failedResponses: [{ status: 404, url: "http://localhost/api/public/store/config" }],
    consoleErrors: [],
  });
  assert.equal(out.accepted, false);
  assert.ok(out.reasons.some((r) => r.startsWith("failed-responses-404")));
});

test("aggregateMatrixCellResult fails on dom reasons even with HTTP 200", () => {
  const out = aggregateMatrixCellResult({
    documentOk: false,
    reasons: ["horizontal-overflow:52"],
    mainStatus: 200,
    finalUrl: "http://localhost/tema-onizleme/mega-market?cerceve=1",
    theme: "mega-market",
    failedResponses: [],
    consoleErrors: [],
  });
  assert.equal(out.accepted, false);
});

test("negative control does not pass on thrown errors", () => {
  const out = aggregateNegativeControlResult(
    { id: "x", expectPassWhen: false },
    false,
    "navigation failed",
  );
  assert.equal(out.ok, false);
});