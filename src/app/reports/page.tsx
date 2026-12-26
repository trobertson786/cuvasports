import type { Metadata } from "next";
import { getAllArticles, getFeaturedArticles, toCard } from "@/lib/articles";
import {
  archiveHref,
  competitionOptions,
  filterArticles,
  hasFilters,
  paginate,
  parseFilters,
  yearOptions,
} from "@/lib/archive";
import { generatePageMetadata } from "@/lib/metadata";
import ArticleGrid from "@/components/ArticleGrid";
import {
  ArchiveEmpty,
  ArchiveFilterForm,
  ArchivePagination,
  ArchiveSummary,
} from "@/components/ArchiveControls";
import FeaturedArticleCard from "@/components/FeaturedArticleCard";
import TranslatedHeading from "@/components/TranslatedHeading";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function loadArchive(searchParams: PageProps["searchParams"]) {
  const articles = getAllArticles();
  const requested = parseFilters(await searchParams, articles);
  const filtered = hasFilters(requested);

  // The unfiltered archive leads with the featured report, so it is taken out
  // of the numbered pages: no report appears twice. A filtered view is a set
  // of results with no lead above it.
  const lead = filtered ? undefined : (getFeaturedArticles()[0] ?? articles[0]);
  const matches = filterArticles(articles, requested);
  const listed = lead ? matches.filter((a) => a.slug !== lead.slug) : matches;
  const { page, pageCount, items } = paginate(listed, requested.page);

  return {
    articles,
    filters: { ...requested, page },
    filtered,
    lead: page === 1 ? lead : undefined,
    total: matches.length,
    pageCount,
    items,
  };
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { filters, filtered } = await loadArchive(searchParams);
  const suffix = filters.page > 1 ? `, page ${filters.page}` : "";
  return {
    ...generatePageMetadata(
      `Match Reports${suffix}`,
      "Match reports and analysis from the CUVA Sports editorial team: football, cricket and more."
    ),
    alternates: { canonical: archiveHref(filters) },
    // Every filter combination is a rearrangement of the same reports.
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function ReportsPage({ searchParams }: PageProps) {
  const { articles, filters, lead, total, pageCount, items } = await loadArchive(searchParams);

  const searchItems = articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    category: a.category,
    subcategory: a.subcategory,
    competition: a.competition,
    venue: a.venue,
    author: a.author,
    tags: a.tags,
    excerpt: a.excerpt,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <TranslatedHeading titleKey="blog.title" subtitleKey="blog.subtitle" />

      {lead ? (
        <div className="mb-10">
          <FeaturedArticleCard article={toCard(lead)} />
        </div>
      ) : null}

      <ArchiveFilterForm
        filters={filters}
        competitions={competitionOptions(articles, filters.sport)}
        years={yearOptions(articles)}
        searchItems={searchItems}
      />
      <ArchiveSummary filters={filters} total={total} pageCount={pageCount} />

      {total === 0 ? <ArchiveEmpty /> : <ArticleGrid articles={items.map(toCard)} />}
      <ArchivePagination filters={filters} pageCount={pageCount} />
    </div>
  );
}
