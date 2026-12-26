"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Sport } from "@/lib/archive";
import { useLanguage } from "@/lib/LanguageContext";
import { TranslationKey } from "@/lib/translations";

const categories: { href: string; sport?: Sport; labelKey: TranslationKey }[] = [
  { href: "/reports", labelKey: "category.all" },
  { href: "/football", sport: "football", labelKey: "category.football" },
  { href: "/cricket", sport: "cricket", labelKey: "category.cricket" },
];

interface CategoryFilterProps {
  /**
   * In the archive the sport is one filter among several, so choosing one
   * keeps the others. Without this the links go to the section pages.
   */
  archive?: { sport?: Sport; hrefFor: (sport?: Sport) => string };
}

export default function CategoryFilter({ archive }: CategoryFilterProps) {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <div role="group" aria-label={t("archive.sport")} className="flex gap-2">
      {categories.map((cat) => {
        const isActive = archive ? archive.sport === cat.sport : pathname === cat.href;
        return (
          <Link
            key={cat.href}
            href={archive ? archive.hrefFor(cat.sport) : cat.href}
            scroll={!archive}
            aria-current={isActive ? "true" : undefined}
            className={`font-ui target-44 inline-flex items-center text-sm px-4 rounded-lg font-medium transition-colors ${
              isActive
                ? "bg-cuva-navy-800 text-white"
                : "bg-surface-high text-on-surface-muted hover:bg-surface-highest hover:text-on-surface"
            }`}
          >
            {t(cat.labelKey)}
          </Link>
        );
      })}
    </div>
  );
}
