import assert from "node:assert/strict";
import test from "node:test";
import { remainingCartAfterCheckout } from "./checkout-cart-snapshot.ts";

test("paid checkout removes only snapshot quantities", () => {
  const remaining = remainingCartAfterCheckout(
    [
      { urunId: 1, adet: 2, birimFiyat: 10, isim: "A" },
      { urunId: 2, adet: 1, birimFiyat: 20, isim: "B" },
    ] as never,
    { siparisNo: "S1", istemAnahtari: "k1", items: [{ urunId: 1, adet: 1 }] },
    "S1",
  );
  assert.deepEqual(remaining?.map((item) => ({ urunId: item.urunId, adet: item.adet })), [
    { urunId: 1, adet: 1 },
    { urunId: 2, adet: 1 },
  ]);
});

test("old confirmation does not clear a later cart", () => {
  const remaining = remainingCartAfterCheckout(
    [{ urunId: 9, adet: 1, birimFiyat: 10, isim: "Yeni" }] as never,
    { siparisNo: "S1", istemAnahtari: "k1", items: [{ urunId: 1, adet: 1 }] },
    "S2",
  );
  assert.equal(remaining, null);
});
