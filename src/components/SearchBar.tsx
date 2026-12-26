"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/LanguageContext";
import { matchesQuery, type SearchFields } from "@/lib/search";

export interface SearchItem extends SearchFields {
  slug: string;
}

/**
 * Keyword search with up to five direct matches underneath. Pressing Enter
 * or the button submits `q` to the archive.
 *
 * Standing alone it brings its own form. Inside the archive's filter form it
 * is only the field and button, so the keyword and the filters submit
 * together.
 */
export default function SearchBar({
  items,
  initialQuery = "",
  embedded = false,
}: {
  items: SearchItem[];
  initialQuery?: string;
  embedded?: boolean;
}) {
  const { t } = useLanguage();
  const id = useId();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);

  // Back and forward change the URL without remounting this component.
  const [lastInitial, setLastInitial] = useState(initialQuery);
  if (initialQuery !== lastInitial) {
    setLastInitial(initialQuery);
    setQuery(initialQuery);
    setOpen(false);
  }

  const results = useMemo(
    () => (query.trim() ? items.filter((i) => matchesQuery(i, query)).slice(0, 5) : []),
    [query, items]
  );

  const field = (
    <div
      className="relative"
      onBlur={(e) => {
        // Stay open while focus moves between the field and its suggestions.
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          setOpen(false);
        }
      }}
    >
      <label htmlFor={id} className="sr-only">
        {t("archive.searchLabel")}
      </label>
      <div className="flex">
        <input
          id={id}
          name="q"
          type="search"
          autoComplete="off"
          placeholder={t("blog.search")}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          className="font-ui h-11 min-w-0 flex-1 border border-r-0 border-cuva-muted bg-white px-4 text-base text-cuva-ink placeholder:text-cuva-muted rtl:border-l-0 rtl:border-r"
        />
        <button
          type="submit"
          onClick={() => setOpen(false)}
          className="font-ui h-11 shrink-0 bg-cuva-navy-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-cuva-ink"
        >
          {t("archive.search")}
        </button>
      </div>
      {open && results.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-40 mt-1 border border-cuva-rule bg-white">
          {results.map((item) => (
            <li key={item.slug} className="border-b border-cuva-rule last:border-b-0">
              <Link
                href={`/reports/${item.slug}`}
                className="block px-4 py-3 hover:bg-cuva-tint focus-visible:-outline-offset-2"
              >
                <span
                  className={`kicker ${
                    item.category === "cricket" ? "kicker-cricket" : "kicker-football"
                  }`}
                >
                  {item.category}
                </span>
                <span className="block text-sm font-medium text-cuva-ink">{item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return embedded ? (
    field
  ) : (
    <form action="/reports" method="get" role="search">
      {field}
    </form>
  );
}
