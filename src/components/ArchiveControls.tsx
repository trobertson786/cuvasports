"use client";

import { startTransition, useId, useOptimistic } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  archiveHref,
  hasFilters,
  pageWindow,
  withFilter,
  type ArchiveFilters,
  type Option,
} from "@/lib/archive";
import { useLanguage } from "@/lib/LanguageContext";
import CategoryFilter from "./CategoryFilter";
import SearchBar, { type SearchItem } from "./SearchBar";

const linkStyle =
  "font-ui target-44 inline-flex items-center text-[0.9375rem] text-cuva-link hover:text-cuva-ink hover:underline hover:underline-offset-[3px]";

/**
 * The archive's filters. The URL is the only state: every control navigates,
 * so results can be shared and Back undoes the last choice. It is a plain GET
 * form underneath, so it still works before or without JavaScript.
 */
export function ArchiveFilterForm({
  filters,
  competitions,
  years,
  searchItems,
}: {
  filters: ArchiveFilters;
  competitions: Option[];
  years: number[];
  searchItems: SearchItem[];
}) {
  const { t, lang } = useLanguage();
  const router = useRouter();
  // Shows the new choice at once instead of snapping back while results load.
  const [shown, setShown] = useOptimistic(filters);

  const go = (change: Parameters<typeof withFilter>[1]) => {
    const next = withFilter(filters, change);
    startTransition(() => {
      setShown(next);
      router.push(archiveHref(next), { scroll: false });
    });
  };

  const monthName = new Intl.DateTimeFormat(lang === "ur" ? "ur" : "en-GB", {
    month: "long",
    timeZone: "UTC",
  });

  return (
    <form
      action="/reports"
      method="get"
      role="search"
      aria-label={t("archive.filters")}
      onSubmit={(e) => {
        e.preventDefault();
        go({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
      }}
      className="mb-6 border-y border-cuva-rule py-6"
    >
      {filters.sport ? <input type="hidden" name="sport" value={filters.sport} /> : null}

      <div className="flex flex-col gap-4 md:flex-row">
        <div className="min-w-0 flex-1">
          <SearchBar items={searchItems} initialQuery={filters.q} embedded />
        </div>
        <CategoryFilter
          archive={{
            sport: shown.sport,
            // A competition from the other sport is dropped when the URL is read.
            hrefFor: (sport) => archiveHref(withFilter(filters, { sport })),
          }}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Select
          name="competition"
          label={t("archive.competition")}
          any={t("archive.anyCompetition")}
          value={shown.competition ?? ""}
          options={competitions}
          onChange={(v) => go({ competition: v || undefined })}
        />
        <Select
          name="month"
          label={t("archive.month")}
          any={t("archive.anyMonth")}
          value={String(shown.month ?? "")}
          options={Array.from({ length: 12 }, (_, i) => ({
            value: String(i + 1),
            label: monthName.format(new Date(Date.UTC(2026, i, 1))),
          }))}
          onChange={(v) => go({ month: v ? Number(v) : undefined })}
        />
        <Select
          name="year"
          label={t("archive.year")}
          any={t("archive.anyYear")}
          value={String(shown.year ?? "")}
          options={years.map((y) => ({ value: String(y), label: String(y) }))}
          onChange={(v) => go({ year: v ? Number(v) : undefined })}
        />
      </div>
    </form>
  );
}

function Select({
  name,
  label,
  any,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  any: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="font-ui mb-1.5 block text-[0.8125rem] font-semibold text-cuva-ink"
      >
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="font-ui h-11 w-full border border-cuva-muted bg-white px-3 text-base text-cuva-ink"
      >
        <option value="">{any}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** How many reports, which page, and the way out. Announced when it changes. */
export function ArchiveSummary({
  filters,
  total,
  pageCount,
}: {
  filters: ArchiveFilters;
  total: number;
  pageCount: number;
}) {
  const { t } = useLanguage();
  return (
    <div className="mb-6 flex min-h-[44px] flex-wrap items-center justify-between gap-x-6">
      <p role="status" className="font-ui min-w-0 break-words text-[0.9375rem] text-cuva-ink">
        <strong className="font-semibold">
          {total === 1 ? t("archive.oneReport") : t("archive.reports").replace("{n}", String(total))}
        </strong>
        {filters.q ? ` ${t("archive.matching").replace("{q}", () => filters.q)}` : ""}
        {pageCount > 1 ? (
          <span className="text-cuva-muted">
            {" · "}
            {t("archive.page")
              .replace("{page}", String(filters.page))
              .replace("{pages}", String(pageCount))}
          </span>
        ) : null}
      </p>
      {hasFilters(filters) ? (
        <Link href="/reports" scroll={false} className={linkStyle}>
          {t("archive.clear")}
        </Link>
      ) : null}
    </div>
  );
}

export function ArchiveEmpty() {
  const { t } = useLanguage();
  return (
    <div className="border-y border-cuva-rule py-12 text-center">
      <h2 className="font-heading text-2xl font-bold text-cuva-ink">{t("archive.emptyTitle")}</h2>
      <p className="font-ui mx-auto mt-3 max-w-[46ch] text-[0.9375rem] text-cuva-muted">
        {t("archive.emptyHelp")}
      </p>
    </div>
  );
}

export function ArchivePagination({
  filters,
  pageCount,
}: {
  filters: ArchiveFilters;
  pageCount: number;
}) {
  const { t } = useLanguage();
  if (pageCount <= 1) return null;

  const { page } = filters;
  const href = (n: number) => archiveHref({ ...filters, page: n });
  const cell =
    "font-ui target-44 inline-flex min-w-[44px] items-center justify-center px-2 text-[0.9375rem]";

  return (
    <nav
      aria-label={t("archive.pagination")}
      className="mt-12 flex flex-wrap items-center justify-center gap-2 border-t border-cuva-rule pt-6"
    >
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={`${linkStyle} px-2`}>
          {t("archive.previous")}
        </Link>
      ) : null}
      <ol className="flex flex-wrap justify-center gap-1 max-sm:order-first max-sm:basis-full">
        {pageWindow(page, pageCount).map((n, i) => (
          <li key={n ?? `gap-${i}`}>
            {n === null ? (
              <span aria-hidden="true" className={`${cell} text-cuva-muted max-sm:min-w-6 max-sm:px-0`}>
                ...
              </span>
            ) : (
              <Link
                href={href(n)}
                aria-label={t("archive.goToPage").replace("{page}", String(n))}
                aria-current={n === page ? "page" : undefined}
                className={`${cell} ${
                  n === page
                    ? "bg-cuva-navy-800 font-semibold text-white"
                    : "border border-cuva-rule bg-white text-cuva-link hover:border-cuva-ink hover:text-cuva-ink"
                }`}
              >
                {n}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {page < pageCount ? (
        <Link href={href(page + 1)} rel="next" className={`${linkStyle} px-2`}>
          {t("archive.next")}
        </Link>
      ) : null}
    </nav>
  );
}
