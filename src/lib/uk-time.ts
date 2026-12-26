/**
 * Every clock time on the site is UK local time. Vercel builds in UTC and
 * readers can be anywhere, so the zone is always named explicitly and the
 * GMT/BST suffix comes from the date itself, never from a hardcoded string.
 */
const ZONE = "Europe/London";

/** True for an ISO timestamp that states its offset, e.g. 2026-12-26T16:52:00Z. */
export function isTimestamp(value?: string): value is string {
  return (
    !!value &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

/** "26 December 2026, 16:52 GMT". Undefined when the time is not trustworthy. */
export function formatUkDateTime(value?: string): string | undefined {
  if (!isTimestamp(value)) return undefined;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: ZONE,
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZoneName: "short",
    })
      .formatToParts(new Date(value))
      .map((p) => [p.type, p.value])
  );
  // Browsers disagree on the name: "GMT", "GMT+0", "BST" or "GMT+1".
  const zone = /^(GMT|UTC)(\+0)?$/.test(parts.timeZoneName) ? "GMT" : "BST";
  return `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}:${parts.minute} ${zone}`;
}
