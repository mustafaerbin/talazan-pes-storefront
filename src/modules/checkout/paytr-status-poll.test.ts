import assert from "node:assert/strict";
import test from "node:test";
import { PAYTR_POLL_INTERVAL_MS, PAYTR_POLL_MAX_TRIES, startPaytrStatusPoll } from "./paytr-status-poll.ts";

test("polling stops at 20 tries without treating payment as failed", async () => {
  const timers: Array<() => void> = [];
  let trackCalls = 0;
  let uncertain = 0;
  const updates: string[] = [];
  const poll = startPaytrStatusPoll({
    siparisNo: "S1",
    takipToken: "t",
    firmaId: 22,
    initial: { siparisNo: "S1", odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", odendi: false } as never,
    track: async () => {
      trackCalls += 1;
      return { siparisNo: "S1", odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", odendi: false } as never;
    },
    onUpdate: (order) => updates.push(order.odemeDurum ?? ""),
    onUncertain: () => {
      uncertain += 1;
    },
    setIntervalFn: ((fn: () => void) => {
      timers.push(fn);
      return 1 as unknown as ReturnType<typeof setInterval>;
    }) as typeof setInterval,
    clearIntervalFn: (() => undefined) as typeof clearInterval,
  });

  for (let i = 0; i < PAYTR_POLL_MAX_TRIES + 3; i += 1) {
    timers[0]?.();
    await Promise.resolve();
    await Promise.resolve();
  }
  poll.stop();
  assert.equal(trackCalls, PAYTR_POLL_MAX_TRIES);
  assert.equal(uncertain, 1);
  assert.equal(updates.at(-1), "BEKLEMEDE");
  assert.equal(PAYTR_POLL_INTERVAL_MS, 2000);
});

test("late pending poll does not revert terminal payment", async () => {
  const updates: string[] = [];
  const timers: Array<() => void> = [];
  const poll = startPaytrStatusPoll({
    siparisNo: "S1",
    firmaId: 22,
    initial: { siparisNo: "S1", odemeYontemi: "PAYTR", odemeDurum: "ODENDI", odendi: true } as never,
    track: async () => ({ siparisNo: "S1", odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", odendi: false }) as never,
    onUpdate: (order) => updates.push(order.odemeDurum ?? ""),
    onUncertain: () => undefined,
    setIntervalFn: ((fn: () => void) => {
      timers.push(fn);
      return 1 as unknown as ReturnType<typeof setInterval>;
    }) as typeof setInterval,
    clearIntervalFn: (() => undefined) as typeof clearInterval,
  });
  timers[0]?.();
  await Promise.resolve();
  await Promise.resolve();
  poll.stop();
  assert.deepEqual(updates, []);
});

test("stale poll result does not apply after stop", async () => {
  let resolveTrack: ((value: never) => void) | undefined;
  const updates: string[] = [];
  const timers: Array<() => void> = [];
  const poll = startPaytrStatusPoll({
    siparisNo: "S1",
    firmaId: 22,
    initial: { siparisNo: "S1", odemeYontemi: "PAYTR", odemeDurum: "BEKLEMEDE", odendi: false } as never,
    track: () => new Promise((resolve) => {
      resolveTrack = resolve as (value: never) => void;
    }),
    onUpdate: (order) => updates.push(order.odemeDurum ?? ""),
    onUncertain: () => undefined,
    setIntervalFn: ((fn: () => void) => {
      timers.push(fn);
      return 1 as unknown as ReturnType<typeof setInterval>;
    }) as typeof setInterval,
    clearIntervalFn: (() => undefined) as typeof clearInterval,
  });
  timers[0]?.();
  poll.stop();
  resolveTrack?.({ siparisNo: "S1", odemeYontemi: "PAYTR", odemeDurum: "ODENDI", odendi: true } as never);
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(updates, []);
});
