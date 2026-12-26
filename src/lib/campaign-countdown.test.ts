import test from "node:test";
import assert from "node:assert/strict";
import {
  formatCountdownRemaining,
  isValidCalendarDate,
  parseCampaignEndInstant,
  tryNormalizeCountdownTimezone,
  validateCampaignEndInput,
} from "./campaign-countdown.ts";

test("parseCampaignEndInstant respects Europe/Istanbul wall time", () => {
  const ms = parseCampaignEndInstant("2026-06-01T12:00", "Europe/Istanbul");
  assert.ok(ms);
  const utc = new Date(ms!);
  assert.equal(utc.toISOString(), "2026-06-01T09:00:00.000Z");
});

test("reject impossible calendar dates", () => {
  assert.equal(parseCampaignEndInstant("2027-02-30T12:00", "Europe/Istanbul"), null);
  assert.equal(validateCampaignEndInput("2027-02-30T12:00", "Europe/Istanbul").ok, false);
  assert.equal(isValidCalendarDate(2027, 2, 30), false);
});

test("reject invalid time components", () => {
  assert.equal(parseCampaignEndInstant("2026-12-31T25:00", "Europe/Istanbul"), null);
  assert.equal(validateCampaignEndInput("2026-12-31T25:00", "Europe/Istanbul").ok, false);
});

test("reject invalid explicit timezone", () => {
  assert.equal(tryNormalizeCountdownTimezone("Not/A_Real_Zone"), null);
  assert.equal(validateCampaignEndInput("2026-12-31T12:00", "Not/A_Real_Zone").ok, false);
});

test("default timezone when absent", () => {
  const v = validateCampaignEndInput("2026-12-31T12:00", "");
  assert.equal(v.ok && v.timeZone, "Europe/Istanbul");
});

test("future and expired relative to fixed now", () => {
  const end = parseCampaignEndInstant("2030-01-01T00:00", "UTC");
  assert.ok(end && end > Date.now());
  const past = parseCampaignEndInstant("2020-01-01T00:00", "UTC");
  assert.ok(past && past < Date.now());
});

test("formatCountdownRemaining", () => {
  assert.match(formatCountdownRemaining(90_000), /01:30/);
});