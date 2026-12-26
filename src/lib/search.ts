/**
 * Folds case, apostrophes and accents so "lords" finds "Lord's" and
 * "miklosko" finds "Mikloško". Shared by the archive and the type-ahead so
 * the two always agree.
 */
export function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2018\u2019']/g, "")
    .toLowerCase();
}

export interface SearchFields {
  title: string;
  category: string;
  subcategory?: string;
  competition?: string;
  venue?: string;
  author?: string;
  tags?: string[];
  excerpt: string;
}

export function matchesQuery(item: SearchFields, query: string): boolean {
  const needle = fold(query.trim());
  if (!needle) return true;
  return [
    item.title,
    item.category,
    item.subcategory,
    item.competition,
    item.venue,
    item.author,
    item.excerpt,
    ...(item.tags ?? []),
  ].some((field) => field && fold(field).includes(needle));
}
