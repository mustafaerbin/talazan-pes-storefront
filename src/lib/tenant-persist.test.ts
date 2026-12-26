import assert from "node:assert/strict";
import test from "node:test";
import { shouldResetTenantScopedState } from "./tenant-persist.ts";

test("ilk kiracı bağlamında sepet sıfırlanmaz", () => {
  assert.equal(shouldResetTenantScopedState(null, 1), false);
  assert.equal(shouldResetTenantScopedState(undefined, 1), false);
});

test("aynı kiracıda sepet sıfırlanmaz", () => {
  assert.equal(shouldResetTenantScopedState(1, 1), false);
});

test("kiracı değişince scoped state sıfırlanır", () => {
  assert.equal(shouldResetTenantScopedState(1, 2), true);
});