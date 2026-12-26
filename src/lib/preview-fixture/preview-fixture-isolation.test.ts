import assert from "node:assert/strict";
import test from "node:test";
import { createInMemoryCart } from "./in-memory-cart.ts";

test("fixture cart mutations do not affect separate in-memory carts", () => {
  const production = createInMemoryCart([
    { urunId: 99, isim: "Gerçek", slug: "gercek", birimFiyat: 10, adet: 2, stokMiktari: 5 },
  ]);
  const fixture = createInMemoryCart();
  fixture.addItem({ urunId: 1, isim: "Önizleme", slug: "onizleme", birimFiyat: 100, stokMiktari: 10 }, 3);

  assert.equal(production.getItemCount(), 2);
  assert.equal(fixture.getItemCount(), 3);
  fixture.clearCart();
  assert.equal(production.getItemCount(), 2);
});

test("fixture session map is isolated storage", () => {
  const session = new Map<string, string>();
  session.set("checkout:guest", "1");
  assert.equal(session.get("checkout:guest"), "1");
  session.delete("checkout:guest");
  assert.equal(session.get("checkout:guest"), undefined);
});