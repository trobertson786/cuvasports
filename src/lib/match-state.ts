import type { ArticleFrontmatter } from "./types";
import { isTimestamp } from "./uk-time";

/**
 * One vocabulary for the state of a match, extending the original
 * `live: true` flag rather than replacing it.
 *
 * Nothing here updates by itself. A journalist sets `matchStatus` and
 * `updatedAt`; the site only decides how to present them, and when to stop
 * trusting an "in play" flag that nobody came back to clear.
 */
type Phase = "scheduled" | "in-play" | "paused" | "complete" | "off";

const STATUSES = {
  upcoming: { label: "Upcoming", phase: "scheduled", sports: ["football", "cricket"] },
  live: { label: "Live", phase: "in-play", sports: ["football", "cricket"] },
  "half-time": { label: "Half-time", phase: "in-play", sports: ["football"] },
  lunch: { label: "Lunch", phase: "in-play", sports: ["cricket"] },
  tea: { label: "Tea", phase: "in-play", sports: ["cricket"] },
  "innings-break": { label: "Innings break", phase: "in-play", sports: ["cricket"] },
  "rain-delay": { label: "Rain delay", phase: "in-play", sports: ["cricket"] },
  "close-of-play": { label: "Close of play", phase: "paused", sports: ["cricket"] },
  "full-time": { label: "Full time", phase: "complete", sports: ["football"] },
  completed: { label: "Match completed", phase: "complete", sports: ["cricket"] },
  postponed: { label: "Postponed", phase: "off", sports: ["football", "cricket"] },
  abandoned: { label: "Abandoned", phase: "off", sports: ["football", "cricket"] },
} as const satisfies Record<string, { label: string; phase: Phase; sports: readonly string[] }>;

export type MatchStatus = keyof typeof STATUSES;
export type StatsStatus = "in-play" | "final";

export function isMatchStatus(value: unknown): value is MatchStatus {
  return typeof value === "string" && Object.hasOwn(STATUSES, value);
}

export function statusLabel(status: MatchStatus): string {
  return STATUSES[status].label;
}

export function statusFitsSport(status: MatchStatus, sport: string): boolean {
  return (STATUSES[status].sports as readonly string[]).includes(sport);
}

/** How long an in-play state is believed after its last recorded update. */
const TRUST_HOURS = { football: 3, cricket: 8 } as const;

type StateFields = Pick<
  ArticleFrontmatter,
  "category" | "date" | "live" | "matchStatus" | "updatedAt" | "homeScore" | "awayScore"
>;

export interface MatchState {
  /** Undefined when the article never recorded a state. */
  status?: MatchStatus;
  phase?: Phase;
  /**
   * True when completion is read from an older report's published score, not
   * from a recorded status. Such reports get no status badge.
   */
  inferred: boolean;
  /** In play on paper, but not updated for so long that it cannot be. */
  stale: boolean;
  /** When an in-play state stops being believed. */
  expiresAt?: string;
}

export function resolveMatchState(article: StateFields, now = new Date()): MatchState {
  const status: MatchStatus | undefined = isMatchStatus(article.matchStatus)
    ? article.matchStatus
    : article.live === true
      ? "live"
      : undefined;

  if (!status) {
    const scored =
      article.category === "football" &&
      article.homeScore != null &&
      article.awayScore != null;
    return { phase: scored ? "complete" : undefined, inferred: scored, stale: false };
  }

  const phase = STATUSES[status].phase;
  if (phase !== "in-play") return { status, phase, inferred: false, stale: false };

  // No usable update time: trust it to the end of the match date, no longer.
  const expires = isTimestamp(article.updatedAt)
    ? Date.parse(article.updatedAt) + TRUST_HOURS[article.category] * 3_600_000
    : Date.parse(`${article.date}T23:59:59Z`);
  // An unreadable date cannot support a claim that a match is in play.
  if (Number.isNaN(expires)) return { status, phase, inferred: false, stale: true };

  return {
    status,
    phase,
    inferred: false,
    stale: now.getTime() >= expires,
    expiresAt: new Date(expires).toISOString(),
  };
}

/** The line under a statistics table saying what the figures represent. */
export function statsStatusLabel(state: MatchState, statsStatus?: StatsStatus): string {
  if (state.phase === "in-play") {
    return state.stale
      ? "Captured in play, final figures not yet confirmed"
      : "In play, figures will change";
  }
  if (statsStatus === "final") return "Final";
  if (statsStatus === "in-play") return "Captured in play, final figures not yet confirmed";
  if (state.inferred) return "As published with the full-time report";
  return "Not confirmed as final";
}
