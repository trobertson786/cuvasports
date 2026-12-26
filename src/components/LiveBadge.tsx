"use client";

/**
 * Shown while an article has `live: true` in its frontmatter. Pressing it
 * reloads the page to pick up the latest published version. Remove the
 * `live` field at full time and the badge disappears everywhere.
 */
export default function LiveBadge({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      aria-label="Live report, updating. Refresh for the latest version"
      className={`font-ui target-44 inline-flex cursor-pointer items-center gap-2.5 bg-[#166534] px-4 text-[0.8125rem] font-bold uppercase tracking-[0.08em] text-white hover:bg-[#14532d] ${className}`}
    >
      <span aria-hidden="true" className="live-dot" />
      Live - updating
    </button>
  );
}
