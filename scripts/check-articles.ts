/**
 * Read-only check of every article's metadata. Run before publishing:
 *
 *   npm run check-articles
 *
 * Errors would show readers something wrong and exit with code 1. Warnings
 * need a person to look at them.
 */
import fs from "fs";
import path from "path";
import { getAllArticles } from "../src/lib/articles";
import { getAuthor } from "../src/lib/authors";
import { isMatchStatus, resolveMatchState, statusFitsSport } from "../src/lib/match-state";
import { isTimestamp } from "../src/lib/uk-time";

const errors: string[] = [];
const warnings: string[] = [];

for (const a of getAllArticles()) {
  const error = (m: string) => errors.push(`${a.slug}: ${m}`);
  const warn = (m: string) => warnings.push(`${a.slug}: ${m}`);
  const state = resolveMatchState(a);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(a.date))) error(`date "${a.date}" is not YYYY-MM-DD`);
  if (a.category !== "football" && a.category !== "cricket") error(`unknown category "${a.category}"`);
  if (!a.author) error("no author");
  else if (!getAuthor(a.author)) error(`author "${a.author}" is not in src/lib/authors.ts`);
  if (a.image && !fs.existsSync(path.join("public", a.image))) error(`image not found: ${a.image}`);

  if (a.matchStatus !== undefined) {
    if (!isMatchStatus(a.matchStatus)) error(`unknown matchStatus "${a.matchStatus}"`);
    else if (!statusFitsSport(a.matchStatus, a.category))
      error(`matchStatus "${a.matchStatus}" does not apply to ${a.category}`);
  }
  if (a.live && state.phase !== "in-play")
    error("live: true is left over from an earlier state, remove it");
  if (state.stale) error("still marked as in play but not updated recently, set the final state");
  if (state.status && !a.updatedAt) error("has a match state but no updatedAt");
  if (state.phase === "in-play" && a.statsStatus === "final") error("statistics cannot be final during play");
  if (state.phase === "complete" && a.statsStatus === "in-play") warn("match is over but statistics are still in-play");
  if (a.statsStatus && !["in-play", "final"].includes(a.statsStatus)) error(`unknown statsStatus "${a.statsStatus}"`);
  if (a.statsStatus && !a.statsSource) error("statsStatus set without statsSource");

  for (const key of ["updatedAt", "correctedAt", "statsVerifiedAt"] as const) {
    const value = a[key];
    if (!value) continue;
    if (!isTimestamp(value)) error(`${key} "${value}" needs a date, time and offset, e.g. 2026-12-26T16:52:00Z`);
    else if (Date.parse(value) > Date.now() + 300_000) error(`${key} is in the future`);
  }

  if (/\[[A-Z][A-Z' -]{2,}\]/.test(a.content + a.title + a.excerpt + (a.statsSource ?? "") + (a.venue ?? "")))
    error("contains an unfilled [PLACEHOLDER]");
}

const privacy = fs.readFileSync("src/app/privacy/page.tsx", "utf8").match(/<ToConfirm>/g)?.length ?? 0;
if (privacy) warnings.push(`/privacy: ${privacy} [TO CONFIRM] items still to be answered`);

for (const w of warnings) console.warn(`warning  ${w}`);
for (const e of errors) console.error(`error    ${e}`);
console.log(`\n${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
