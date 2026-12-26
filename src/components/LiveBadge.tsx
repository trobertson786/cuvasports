"use client";

import { useSyncExternalStore } from "react";
import { statusLabel, type MatchState } from "@/lib/match-state";
import { formatUkDateTime } from "@/lib/uk-time";

const everyMinute = (onChange: () => void) => {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
};

/**
 * The recorded state of a match, with the time it was last updated.
 *
 * Nothing on the page refreshes by itself, so an in-play badge is a button
 * that says "Refresh". Pages are built ahead of time, so the badge also
 * checks the clock in the reader's browser: once an in-play state is too old
 * to be true it stops saying so, even if nobody has republished the report.
 *
 * Older reports that never recorded a state show nothing.
 */
export default function LiveBadge({
  state,
  updatedAt,
  className = "",
}: {
  state: MatchState;
  updatedAt?: string;
  className?: string;
}) {
  const { expiresAt } = state;
  const expired = useSyncExternalStore(
    everyMinute,
    () => !!expiresAt && Date.now() >= Date.parse(expiresAt),
    () => false
  );

  if (!state.status) return null;

  const inPlay = state.phase === "in-play";
  const stale = state.stale || expired;
  const updated = formatUkDateTime(updatedAt);
  const label = statusLabel(state.status);
  const box =
    "font-ui target-44 inline-flex items-center gap-2.5 px-4 text-[0.8125rem] font-bold uppercase tracking-[0.08em]";

  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}>
      {inPlay && !stale ? (
        <button
          type="button"
          onClick={() => window.location.reload()}
          aria-label={`${label}. Refresh the page for the latest version`}
          className={`${box} cursor-pointer bg-[#166534] text-white hover:bg-[#14532d]`}
        >
          {state.status === "live" ? <span aria-hidden="true" className="live-dot" /> : null}
          {label}
          <span className="border-l border-white/40 pl-2.5 font-semibold">Refresh</span>
        </button>
      ) : (
        <span className={`${box} border border-cuva-ink bg-white text-cuva-ink`}>
          {inPlay ? "Awaiting final update" : label}
        </span>
      )}
      <span className="font-ui text-[0.8125rem] text-cuva-muted">
        {updated ? (
          <>
            Last updated <time dateTime={updatedAt}>{updated}</time>
          </>
        ) : (
          "Update time not recorded"
        )}
      </span>
    </div>
  );
}
