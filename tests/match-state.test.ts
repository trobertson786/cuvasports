import test from "node:test";
import assert from "node:assert/strict";
import { resolveMatchState, statsStatusLabel } from "../src/lib/match-state";
import { formatUkDateTime, isTimestamp } from "../src/lib/uk-time";

const base = { category: "football" as const, date: "2026-12-26", homeScore: 1, awayScore: 0 };
const at = (s: string) => new Date(s);

test("UK time follows GMT and BST, including the changeover days", () => {
  assert.equal(formatUkDateTime("2026-12-26T16:52:00Z"), "26 December 2026, 16:52 GMT");
  assert.equal(formatUkDateTime("2026-07-19T20:05:00Z"), "19 July 2026, 21:05 BST");
  assert.equal(formatUkDateTime("2026-03-29T00:59:00Z"), "29 March 2026, 00:59 GMT");
  assert.equal(formatUkDateTime("2026-03-29T01:00:00Z"), "29 March 2026, 02:00 BST");
  assert.equal(formatUkDateTime("2026-10-25T01:00:00Z"), "25 October 2026, 01:00 GMT");
  assert.equal(formatUkDateTime("2026-07-01T00:00:00+01:00"), "1 July 2026, 00:00 BST");
});

test("a timestamp without an offset is refused, not guessed", () => {
  for (const v of ["2026-12-26", "2026-12-26T16:52", "16:52", "", undefined]) {
    assert.equal(isTimestamp(v), false);
    assert.equal(formatUkDateTime(v), undefined);
  }
});

test("the older live flag still works", () => {
  const s = resolveMatchState({ ...base, live: true, updatedAt: "2026-12-26T16:00:00Z" }, at("2026-12-26T16:30:00Z"));
  assert.equal(s.status, "live");
  assert.equal(s.stale, false);
});

test("full time beats a forgotten live flag", () => {
  const s = resolveMatchState({ ...base, live: true, matchStatus: "full-time" });
  assert.equal(s.phase, "complete");
});

test("in-play states expire three hours after the last football update", () => {
  const a = { ...base, matchStatus: "half-time" as const, updatedAt: "2026-12-26T16:00:00Z" };
  assert.equal(resolveMatchState(a, at("2026-12-26T18:59:00Z")).stale, false);
  assert.equal(resolveMatchState(a, at("2026-12-26T19:00:00Z")).stale, true);
});

test("cricket has a longer window, and no update time means match day only", () => {
  const c = { category: "cricket" as const, date: "2026-06-04", matchStatus: "tea" as const, updatedAt: "2026-06-04T10:00:00Z" };
  assert.equal(resolveMatchState(c, at("2026-06-04T17:00:00Z")).stale, false);
  assert.equal(resolveMatchState({ ...base, live: true }, at("2026-12-26T20:00:00Z")).stale, false);
  assert.equal(resolveMatchState({ ...base, live: true }, at("2026-12-27T00:00:00Z")).stale, true);
});

test("older scored reports are complete but never claim final statistics", () => {
  const s = resolveMatchState(base);
  assert.equal(s.status, undefined);
  assert.equal(s.inferred, true);
  assert.equal(statsStatusLabel(s), "As published with the full-time report");
});

test("statistics are never final while a match is in play", () => {
  const live = resolveMatchState({ ...base, live: true }, at("2026-12-26T16:00:00Z"));
  assert.match(statsStatusLabel(live, "final"), /^In play/);
  const ft = resolveMatchState({ ...base, matchStatus: "full-time" });
  assert.equal(statsStatusLabel(ft, "final"), "Final");
  assert.match(statsStatusLabel(ft, "in-play"), /not yet confirmed/);
  assert.equal(statsStatusLabel(ft), "Not confirmed as final");
});
