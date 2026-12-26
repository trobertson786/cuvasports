import type { StatRow } from "@/lib/article-sections";
import { formatUkDateTime } from "@/lib/uk-time";

interface MatchStatsTableProps {
  home: string;
  away: string;
  rows: StatRow[];
  category?: string;
  /**
   * Who supplied the figures, from frontmatter `statsSource`. When it is
   * missing the table says so. It must never fall back to a claim about how
   * the figures were gathered.
   */
  source?: string;
  /** In play or final, from `statsStatusLabel`. */
  status: string;
  /** ISO timestamp of the last check against the source. */
  verifiedAt?: string;
}

export default function MatchStatsTable({
  home,
  away,
  rows,
  category = "football",
  source,
  status,
  verifiedAt,
}: MatchStatsTableProps) {
  const sectionColour =
    category === "cricket" ? "text-cuva-cricket" : "text-cuva-football";

  const verified = formatUkDateTime(verifiedAt);

  return (
    <section className="my-10">
      <h2 className="font-heading text-[1.75rem] font-bold text-cuva-ink">
        Match statistics
      </h2>
      <div className="mt-2 border-b-2 border-cuva-ink" />

      <div className="overflow-x-auto">
        <table className="mt-5 w-full border-collapse text-left">
          <caption className="mb-3 text-left text-[0.8125rem] text-cuva-muted">
            {home} and {away} compared.
          </caption>
          <thead>
            <tr className="border-b border-cuva-rule">
              <th
                scope="col"
                className="font-ui pb-2 text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-cuva-muted"
              >
                Metric
              </th>
              {/* Distinguished by colour AND by position and label, never
                  by colour alone. */}
              <th
                scope="col"
                className={`font-ui pb-2 text-right text-[0.625rem] font-semibold uppercase tracking-[0.12em] ${sectionColour}`}
              >
                {home}
              </th>
              <th
                scope="col"
                className="font-ui pb-2 text-right text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-cuva-navy-800"
              >
                {away}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.metric} className="border-b border-cuva-rule">
                <th
                  scope="row"
                  className="font-ui py-3 pr-4 text-[0.9375rem] font-semibold text-cuva-ink"
                >
                  {row.metric}
                </th>
                <td className="figure-mono py-3 text-right text-[0.9375rem] text-cuva-ink">
                  {row.home}
                </td>
                <td className="figure-mono py-3 text-right text-[0.9375rem] text-cuva-ink">
                  {row.away}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-xs leading-relaxed text-cuva-muted">
        <dt className="mono-label pt-0.5">Source</dt>
        <dd>{source?.trim() || "Not recorded for this report"}</dd>
        <dt className="mono-label pt-0.5">Status</dt>
        <dd>{status}</dd>
        {verified ? (
          <>
            <dt className="mono-label pt-0.5">Last verified</dt>
            <dd>
              <time dateTime={verifiedAt}>{verified}</time>
            </dd>
          </>
        ) : null}
      </dl>
    </section>
  );
}
