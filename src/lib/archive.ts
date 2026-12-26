import { matchesQuery, type SearchFields } from "./search";

/** Filtering, pagination and URL state for /reports. No React, no file system. */

export const PAGE_SIZE = 12;

export type Sport = "football" | "cricket";

export interface ArchiveFilters {
  q: string;
  sport?: Sport;
  /** Slug of a competition name, see `competitionOf`. */
  competition?: string;
  year?: number;
  /** 1 to 12. Works with or without a year. */
  month?: number;
  page: number;
}

export interface ArchiveItem extends SearchFields {
  slug: string;
  date: string;
  category: Sport;
}

export interface Option {
  value: string;
  label: string;
}

/**
 * Articles record the same competition many ways ("SkyBet Championship",
 * "Sky Bet Championship Play-off Final", "Championship"). The filter groups
 * them here so the journalists' own wording in each article is untouched.
 * A competition with no rule still appears, under its own name.
 */
const COMPETITION_RULES: [RegExp, string][] = [
  [/women.*t20 world cup/i, "ICC Women's T20 World Cup"],
  [/fifa world cup/i, "FIFA World Cup"],
  [/champions league/i, "Champions League"],
  [/carabao cup|efl league cup/i, "Carabao Cup"],
  [/efl trophy|vertu trophy/i, "EFL Trophy"],
  [/emirates cup/i, "Emirates Cup"],
  [/fa cup/i, "FA Cup"],
  [/southern league/i, "Southern League"],
  [/national league/i, "National League"],
  [/county championship/i, "County Championship"],
  [/vitality blast/i, "T20 Vitality Blast"],
  [/one-day international|\bodi\b/i, "One-Day Internationals"],
  [/it20|t20 international/i, "T20 Internationals"],
  [/test match|test cricket|new zealand tour/i, "Test cricket"],
  [/premier league/i, "Premier League"],
  [/championship/i, "Championship"],
  [/league (one|1)\b/i, "League One"],
  [/league (two|2)\b/i, "League Two"],
  [/^efl\b/i, "EFL"],
];

/** Subcategories that describe a format rather than a competition. */
const NOT_COMPETITIONS = /^predictions$/i;

export function competitionOf(item: {
  competition?: string;
  subcategory?: string;
}): string | undefined {
  const raw = item.competition?.trim() || item.subcategory?.trim();
  if (!raw || NOT_COMPETITIONS.test(raw)) return undefined;
  return COMPETITION_RULES.find(([test]) => test.test(raw))?.[1] ?? raw;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

type RawParams = Record<string, string | string[] | undefined>;

/** Reads the URL. Anything malformed or unknown is ignored, never an error. */
export function parseFilters(params: RawParams, items: ArchiveItem[]): ArchiveFilters {
  const get = (key: string) => {
    const v = params[key];
    return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
  };
  const int = (key: string, min: number, max: number) => {
    const raw = get(key);
    const n = /^\d{1,6}$/.test(raw) ? Number(raw) : NaN;
    return n >= min && n <= max ? n : undefined;
  };

  const sport = get("sport");
  const filters: ArchiveFilters = {
    q: get("q").slice(0, 200),
    sport: sport === "football" || sport === "cricket" ? sport : undefined,
    year: int("year", 1900, 2999),
    month: int("month", 1, 12),
    page: int("page", 1, 999_999) ?? 1,
  };
  const competition = get("competition");
  if (competitionOptions(items, filters.sport).some((o) => o.value === competition)) {
    filters.competition = competition;
  }
  return filters;
}

export function hasFilters(f: ArchiveFilters): boolean {
  return !!(f.q || f.sport || f.competition || f.year || f.month);
}

export function archiveHref(f: ArchiveFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.sport) p.set("sport", f.sport);
  if (f.competition) p.set("competition", f.competition);
  if (f.year) p.set("year", String(f.year));
  if (f.month) p.set("month", String(f.month));
  if (f.page > 1) p.set("page", String(f.page));
  const qs = p.toString();
  return qs ? `/reports?${qs}` : "/reports";
}

/** Changing any filter starts again at page 1. */
export function withFilter(
  f: ArchiveFilters,
  change: Partial<Omit<ArchiveFilters, "page">>
): ArchiveFilters {
  return { ...f, ...change, page: 1 };
}

export function filterArticles<T extends ArchiveItem>(items: T[], f: ArchiveFilters): T[] {
  return items.filter((item) => {
    const [year, month] = item.date.split("-").map(Number);
    if (f.sport && item.category !== f.sport) return false;
    if (f.year && year !== f.year) return false;
    if (f.month && month !== f.month) return false;
    if (f.competition && slugify(competitionOf(item) ?? "") !== f.competition) return false;
    return matchesQuery(item, f.q);
  });
}

export function competitionOptions(items: ArchiveItem[], sport?: Sport): Option[] {
  const names = new Set<string>();
  for (const item of items) {
    if (sport && item.category !== sport) continue;
    const name = competitionOf(item);
    if (name) names.add(name);
  }
  return [...names]
    .sort((a, b) => a.localeCompare(b, "en-GB"))
    .map((label) => ({ value: slugify(label), label }));
}

export function yearOptions(items: ArchiveItem[]): number[] {
  return [...new Set(items.map((i) => Number(i.date.slice(0, 4))))].sort((a, b) => b - a);
}

export function paginate<T>(items: T[], requested: number, size = PAGE_SIZE) {
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const page = Math.min(Math.max(1, requested), pageCount);
  return { page, pageCount, items: items.slice((page - 1) * size, page * size) };
}

/** Page numbers to print, with null for a gap: 1 ... 4 5 6 ... 11. */
export function pageWindow(page: number, pageCount: number): (number | null)[] {
  const out: (number | null)[] = [];
  for (let n = 1; n <= pageCount; n++) {
    if (n === 1 || n === pageCount || Math.abs(n - page) <= 1) out.push(n);
    else if (out[out.length - 1] !== null) out.push(null);
  }
  return out;
}
