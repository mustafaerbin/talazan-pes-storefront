import assert from "node:assert/strict";
import test from "node:test";
import { checkoutPaytrAction, classifyOrderPayment, confirmationCartDecision, shouldPollPaytrStatus } from "./order-payment-status.ts";

const base = { odendi: false } as const;

test("PAYTR + BEKLEMEDE is card pending, not bank transfer", () => {
  assert.equal(
    classifyOrderPayment({ ...base, odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE" } as never, false),
    "payment-pending",
  );
});

test("HAVALE_EFT + BEKLEMEDE is bank pending", () => {
  assert.equal(
    classifyOrderPayment({ ...base, odemeYontemi: "HAVALE_EFT", odemeDurum: "BEKLEMEDE" } as never, false),
    "bank-pending",
  );
});

test("KAPIDA_ODEME + KAPIDA_BEKLIYOR is COD", () => {
  assert.equal(
    classifyOrderPayment({ ...base, odemeYontemi: "KAPIDA_ODEME", odemeDurum: "KAPIDA_BEKLIYOR" } as never, false),
    "cod",
  );
});

test("paid when odendi true", () => {
  assert.equal(classifyOrderPayment({ odendi: true, odemeYontemi: "PAYTR" } as never, false), "paid");
});

test("backend paid wins over PayTR fail URL", () => {
  assert.equal(
    classifyOrderPayment({ odendi: true, odemeYontemi: "PAYTR", odemeDurum: "ODENDI" } as never, true),
    "paid",
  );
});

test("PayTR fail URL is not a payment result", () => {
  assert.equal(
    classifyOrderPayment({ ...base, odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE" } as never, true),
    "payment-pending",
  );
});

test("failed, expired and review statuses", () => {
  assert.equal(
    classifyOrderPayment({ ...base, odemeYontemi: "PAYTR", odemeDurum: "BASARISIZ" } as never, false),
    "payment-failed",
  );
  assert.equal(
    classifyOrderPayment({ ...base, odemeYontemi: "PAYTR", odemeDurum: "SURESI_DOLDU" } as never, false),
    "payment-expired",
  );
  assert.equal(
    classifyOrderPayment({ ...base, odemeYontemi: "PAYTR", odemeDurum: "INCELEME" } as never, false),
    "payment-review",
  );
});

test("missing payment info yields received", () => {
  assert.equal(classifyOrderPayment({ odendi: false } as never, false), "received");
});

test("conflicting ODENDI status without odendi flag still paid from backend status", () => {
  assert.equal(
    classifyOrderPayment({ odendi: false, odemeDurum: "ODENDI" } as never, false),
    "paid",
  );
});

test("polling stops on terminal PayTR states", () => {
  assert.equal(shouldPollPaytrStatus({ odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", odendi: false } as never), true);
  assert.equal(shouldPollPaytrStatus({ odemeYontemi: "PAYTR", odemeDurum: "ODENDI", odendi: true } as never), false);
  assert.equal(shouldPollPaytrStatus({ odemeYontemi: "PAYTR", odemeDurum: "BASARISIZ", odendi: false } as never), false);
  assert.equal(shouldPollPaytrStatus({ odemeYontemi: "HAVALE_EFT", odemeDurum: "BEKLEMEDE", odendi: false } as never), false);
});

test("checkout PayTR actions distinguish unpaid states", () => {
  assert.equal(checkoutPaytrAction({ odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", paytrIframeUrl: "https://paytr/x" } as never), "show-iframe");
  assert.equal(checkoutPaytrAction({ odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", paytrOdemeBeklemede: true } as never), "keep-pending");
  assert.equal(checkoutPaytrAction({ odemeYontemi: "PAYTR", odemeDurum: "ODENDI", odendi: true } as never), "paid");
  assert.equal(checkoutPaytrAction({ odemeYontemi: "PAYTR", odemeDurum: "BASARISIZ" } as never), "failed-retry");
  assert.equal(checkoutPaytrAction({ odemeYontemi: "PAYTR", odemeDurum: "SURESI_DOLDU" } as never), "expired-retry");
  assert.equal(checkoutPaytrAction({ odemeYontemi: "PAYTR", odemeDurum: "INCELEME" } as never), "review");
  assert.equal(checkoutPaytrAction({ odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", siparisDurum: "IPTAL_EDILDI" } as never), "failed-retry");
  assert.equal(
    checkoutPaytrAction({ odemeYontemi: "PAYTR", odemeDurum: "SURESI_DOLDU", siparisDurum: "IPTAL_EDILDI" } as never),
    "expired-retry",
  );
  assert.equal(
    classifyOrderPayment({ ...base, odemeYontemi: "PAYTR", odemeDurum: "SURESI_DOLDU", siparisDurum: "IPTAL_EDILDI" } as never, true),
    "payment-expired",
  );
});

test("confirmation cart decision follows backend payment status", () => {
  assert.equal(confirmationCartDecision({ odemeYontemi: "PAYTR", odemeDurum: "ODENDI", odendi: true } as never, true), "clear-paid");
  assert.equal(confirmationCartDecision({ odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE" } as never, true), "keep-pending");
  assert.equal(confirmationCartDecision({ odemeYontemi: "PAYTR", odemeDurum: "BASARISIZ" } as never, true), "keep-retry");
  assert.equal(confirmationCartDecision({ odemeYontemi: "PAYTR", odemeDurum: "SURESI_DOLDU", siparisDurum: "IPTAL_EDILDI" } as never, true), "keep-retry");
  assert.equal(confirmationCartDecision({ odemeYontemi: "PAYTR", odemeDurum: "INCELEME" } as never, true), "keep-review");
  assert.equal(confirmationCartDecision({ odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE" } as never, false), "keep-uncertain");
  assert.equal(confirmationCartDecision({ odemeYontemi: "HAVALE_EFT", odemeDurum: "BEKLEMEDE" } as never, true), "clear-offline");
});
