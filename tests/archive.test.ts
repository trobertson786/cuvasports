import test from "node:test";
import assert from "node:assert/strict";
import {
  archiveHref, competitionOf, competitionOptions, filterArticles, hasFilters,
  pageWindow, paginate, parseFilters, slugify, withFilter,
} from "../src/lib/archive";
import { getAllArticles } from "../src/lib/articles";

const all = getAllArticles();

test("every article lands in the archive exactly once across the pages", () => {
  const { pageCount } = paginate(all, 1);
  const seen = Array.from({ length: pageCount }, (_, i) => paginate(all, i + 1).items).flat();
  assert.deepEqual(seen.map((a) => a.slug), all.map((a) => a.slug));
  assert.equal(new Set(seen.map((a) => a.slug)).size, all.length);
});

test("newest first, always", () => {
  for (let i = 1; i < all.length; i++) assert.ok(all[i - 1].date >= all[i].date);
});

test("competition options cover every article that names one", () => {
  const options = competitionOptions(all);
  assert.equal(new Set(options.map((o) => o.value)).size, options.length);
  const covered = options.reduce(
    (n, o) => n + filterArticles(all, { q: "", page: 1, competition: o.value }).length, 0);
  assert.equal(covered, all.filter((a) => competitionOf(a)).length);
});

test("sponsor and spelling variants group together", () => {
  const name = (competition: string) => competitionOf({ competition });
  assert.equal(name("SkyBet Championship"), name("Sky Bet Championship Play-off Final"));
  assert.equal(name("Skybet League 1"), "League One");
  assert.equal(name("Rothesay County Championship Division 2"), "County Championship");
  assert.equal(name("ICC Women's T20 World Cup Final"), "ICC Women's T20 World Cup");
  assert.equal(name("Some New Cup"), "Some New Cup");
});

test("filters combine", () => {
  const f = parseFilters({ q: "lords", sport: "cricket", year: "2026", month: "6" }, all);
  const hits = filterArticles(all, f);
  assert.ok(hits.length > 0);
  for (const a of hits) {
    assert.equal(a.category, "cricket");
    assert.ok(a.date.startsWith("2026-06"));
  }
});

test("URL round trip, and bad values are ignored", () => {
  const f = parseFilters({ q: "qpr", sport: "football", competition: "championship", year: "2026", month: "12", page: "2" }, all);
  assert.equal(archiveHref(f), "/reports?q=qpr&sport=football&competition=championship&year=2026&month=12&page=2");
  const bad = parseFilters({ sport: "tennis", competition: "nope", year: "abc", month: "13", page: "-4" }, all);
  assert.equal(hasFilters(bad), false);
  assert.equal(bad.page, 1);
  assert.equal(parseFilters({ q: ["a", "b"] }, all).q, "a");
});

test("a competition from the other sport is dropped", () => {
  const f = parseFilters({ sport: "cricket", competition: "championship" }, all);
  assert.equal(f.competition, undefined);
});

test("changing a filter returns to page 1; overshooting clamps", () => {
  const f = parseFilters({ sport: "football", page: "5" }, all);
  assert.equal(withFilter(f, { year: 2026 }).page, 1);
  assert.equal(paginate(all, 9999).page, Math.ceil(all.length / 12));
  assert.deepEqual(paginate([], 3), { page: 1, pageCount: 1, items: [] });
});

test("page window", () => {
  assert.deepEqual(pageWindow(5, 11), [1, null, 4, 5, 6, null, 11]);
  assert.deepEqual(pageWindow(1, 1), [1]);
  assert.equal(slugify("ICC Women's T20 World Cup"), "icc-womens-t20-world-cup");
});
