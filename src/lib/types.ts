import type { MatchStatus, StatsStatus } from "./match-state";

export interface ArticleFrontmatter {
  title: string;
  date: string;
  category: "football" | "cricket";
  subcategory?: string;
  standfirst?: string;
  excerpt: string;
  format?: "Match Report" | "Preview" | "Analysis" | "Column" | "Predictions" | "Video";
  /** YouTube video ID. When set, the video replaces the photograph on the lead and the article page. */
  video?: string;
  image?: string;
  /** Photographer. Never assumed to be the author: missing or `false` prints no credit. */
  photoCredit?: string | false;
  featured?: boolean;
  /**
   * The state of the match, see src/lib/match-state.ts for every value.
   * Takes precedence over `live`.
   */
  matchStatus?: MatchStatus;
  /** Older flag, still honoured: `live: true` means `matchStatus: live`. */
  live?: boolean;
  gameweek?: number;
  tags?: string[];
  author?: string;
  homeTeam?: string;
  awayTeam?: string;
  homeScore?: number;
  awayScore?: number;
  homeScorers?: string[];
  awayScorers?: string[];
  competition?: string;
  venue?: string;

  /* ── Trust components ──
     All opt-in. A provenance or accreditation claim printed automatically
     on every report would be false on the reports where it does not hold,
     so nothing here renders unless the field is set. */

  /** "How this report was made" note, e.g. attended, filed from the press box. */
  provenance?: string;
  /** Shows the "Reported from the ground" flag in the byline row. */
  fromTheGround?: boolean;
  /** ISO timestamp, with offset, of the last update, plus what changed. */
  updatedAt?: string;
  updateNote?: string;
  /** A published correction, shown on the report it affects. */
  correction?: string;
  correctedAt?: string;
  /** Who supplied the figures in the stats table. Never assumed when absent. */
  statsSource?: string;
  /** Whether those figures are still moving or are the final ones. */
  statsStatus?: StatsStatus;
  /** ISO timestamp, with offset, of the last check against the source. */
  statsVerifiedAt?: string;

}

export interface Article extends ArticleFrontmatter {
  slug: string;
  content: string;
  readingTime: string;
}
