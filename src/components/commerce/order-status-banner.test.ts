import assert from "node:assert/strict";
import test from "node:test";
import { classifyOrderPayment } from "./order-payment-status.ts";

test("classifyOrderPayment distinguishes COD and bank transfer", () => {
  assert.equal(
    classifyOrderPayment({ odemeYontemi: "KAPIDA_ODEME", odemeDurum: "KAPIDA_BEKLIYOR", odendi: false } as never, false),
    "cod",
  );
  assert.equal(
    classifyOrderPayment({ odemeYontemi: "HAVALE_EFT", odemeDurum: "BEKLEMEDE", odendi: false } as never, false),
    "bank-pending",
  );
  assert.equal(
    classifyOrderPayment({ odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", odendi: false } as never, false),
    "payment-pending",
  );
  assert.equal(classifyOrderPayment({ odendi: true } as never, false), "paid");
  assert.equal(classifyOrderPayment({ odemeYontemi: "PAYTR", odendi: false } as never, true), "payment-pending");
});
