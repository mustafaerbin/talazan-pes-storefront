import assert from "node:assert/strict";
import test from "node:test";
import {
  createTenantScopedStorage,
  scopedStorageKey,
  resetTenantStorageScope,
  setTenantStorageFirmaId,
} from "./tenant-storage.ts";
import { CART_STORAGE_KEY } from "../config/constants.ts";

const memory = new Map<string, string>();

test.beforeEach(() => {
  memory.clear();
  globalThis.localStorage = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => {
      memory.set(key, value);
    },
    removeItem: (key) => {
      memory.delete(key);
    },
    clear: () => memory.clear(),
    key: () => null,
    length: 0,
  } as Storage;
  setTenantStorageFirmaId(10);
});

test("scopedStorageKey firmaId ile anahtar üretir", () => {
  assert.equal(scopedStorageKey(CART_STORAGE_KEY, 42), `${CART_STORAGE_KEY}:42`);
});

test("kiracı storage yalnızca aktif firmaId anahtarına yazar", () => {
  const storage = createTenantScopedStorage(CART_STORAGE_KEY);
  storage.setItem("state", '{"items":[]}');
  assert.equal(memory.get(`${CART_STORAGE_KEY}:10`), '{"items":[]}');
  assert.equal(memory.get(CART_STORAGE_KEY), undefined);

  setTenantStorageFirmaId(20);
  storage.setItem("state", '{"items":[{"urunId":1}]}');
  assert.equal(memory.get(`${CART_STORAGE_KEY}:20`), '{"items":[{"urunId":1}]}');
  assert.equal(memory.get(`${CART_STORAGE_KEY}:10`), '{"items":[]}');
});

test("firmaId yokken okuma null döner", () => {
  setTenantStorageFirmaId(5);
  const storage = createTenantScopedStorage(CART_STORAGE_KEY);
  storage.setItem("x", "1");
  resetTenantStorageScope();
  assert.equal(storage.getItem("x"), null);
});

test("legacy tek anahtar yeni kiracı anahtarına otomatik taşınmaz", () => {
  memory.set(CART_STORAGE_KEY, '{"legacy":true}');
  setTenantStorageFirmaId(99);
  const storage = createTenantScopedStorage(CART_STORAGE_KEY);
  assert.equal(storage.getItem("state"), null);
  assert.equal(memory.get(CART_STORAGE_KEY), '{"legacy":true}');
});