import assert from "node:assert/strict";
import test from "node:test";
import { MANDATORY_ROBOTS_DISALLOW, mergeRobotsDisallow } from "./robots-private-paths.ts";

test("mergeRobotsDisallow keeps mandatory private paths", () => {
  const merged = mergeRobotsDisallow(["/custom-block"]);
  for (const path of MANDATORY_ROBOTS_DISALLOW) {
    assert.ok(merged.includes(path));
  }
  assert.ok(merged.includes("/custom-block"));
});