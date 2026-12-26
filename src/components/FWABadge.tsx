import { getAuthor } from "@/lib/authors";

interface FWABadgeProps {
  /** The badge belongs to a person. It renders only if this one holds it. */
  author?: string;
  size?: "sm" | "md";
}

export default function FWABadge({ author, size = "md" }: FWABadgeProps) {
  const credential = getAuthor(author)?.credential;
  const isSmall = size === "sm";

  if (!credential) return null;

  return (
    <span
      className={`inline-flex items-center gap-1 font-ui font-semibold uppercase tracking-wider text-cuva-gold-ink ${
        isSmall ? "text-[10px]" : "text-xs"
      }`}
    >
      <svg
        className={isSmall ? "w-3 h-3" : "w-4 h-4"}
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
        />
      </svg>
      <span>{credential.full}</span>
    </span>
  );
}
