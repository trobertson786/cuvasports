# Publishing Guide - CUVA Sports

## Current Live Website

The live site is `https://cuvasports.com`.

- Homepage: `https://cuvasports.com`
- Article index: `https://cuvasports.com/reports`
- Category pages: `https://cuvasports.com/football` and `https://cuvasports.com/cricket`
- Article URLs: `https://cuvasports.com/reports/{filename-without-mdx}`
- Privacy notice: `https://cuvasports.com/privacy`
- Sitemap: `https://cuvasports.com/sitemap.xml`

Use **CUVA Sports** everywhere. Do not use alternate spellings.

## Repository Workflow

Articles are committed as MDX files in `content/articles/`. The filename becomes the live slug.

Example:

- Source file: `content/articles/2026-07-06-england-vs-mexico-world-cup-round-of-16.mdx`
- Live URL: `https://cuvasports.com/reports/2026-07-06-england-vs-mexico-world-cup-round-of-16`

The live site is a Next.js app deployed on Vercel. Pushes to `main` deploy the current repository state. The site also has a Vercel cron configured in `vercel.json` for `/api/update-standings`.

## Creating Articles

Preferred filename format:

```text
content/articles/YYYY-MM-DD-slug.mdx
```

The helper scripts are available, but check their output before publishing because the current archive and guide rules are more specific than the generic templates.

Quick football match report:

```bash
npm run match-report -- "QPR" "Leicester" "2-1" --author "William Powell"
```

General article:

```bash
npm run new-article -- "Your Article Title" --author "William Powell"
```

With explicit category and subcategory:

```bash
npm run new-article -- "Title Here" --category football --sub "Championship" --author "William Powell"
```

## Frontmatter Reference

Every article needs valid YAML frontmatter. The application reads frontmatter with `gray-matter` in `src/lib/articles.ts`.

Common fields:

```yaml
---
title: "Article Title"
date: "2026-07-06"
category: football
subcategory: Championship
excerpt: "One-sentence summary shown on cards, search and metadata."
featured: false
tags:
  - QPR
  - Leicester
  - Championship
author: William Powell
image: /images/example.jpg
standfirst: "Longer standfirst used by current article pages and cards where present."
---
```

Supported categories in the app type schema are `football` and `cricket`. Do not use `analysis` as a category unless the application code is changed first.

`featured: true` makes the article eligible for the homepage and reports-page lead slot. If several articles are featured, the newest featured article is shown first.

`author` is required, and is the person who wrote the piece. There is no default: a missing author is credited to the CUVA Sports editorial team. Every name must have an entry in `src/lib/authors.ts`. The FWA mark comes from that entry and appears only beside the member's own name.

`photoCredit` is optional, for example `photoCredit: "Jane Smith"`. Nobody is credited when it is missing.

## Football Match Reports

Football match reports should include score metadata so the article page can render `ScoreBox`.

```yaml
homeTeam: Queens Park Rangers
awayTeam: Bristol City
homeScore: 0
awayScore: 0
competition: SkyBet Championship
venue: Matrade Loftus Road
```

Standard body structure:

```md
## Match Details

## Match Stats & Key Metrics

## The Story of the Match

## Timeline of Key Events

## Author's Standout Players
```

## Cricket Articles

Cricket articles must not use football score metadata. The article route suppresses `ScoreBox` for `category: cricket`, and cricket frontmatter should not include `homeTeam`, `awayTeam`, `homeScore`, or `awayScore`.

Test match day reports usually use:

```md
## The Story of the Match

## Author's Standout Players

## Match Scores
```

Squad announcements usually open with prose, then use a squad heading and bullet list.

Season or county reviews usually use a season-summary heading, match sub-headings in bold, and an author picks/stars section.

## Images

Article images live under `public/images/` or `public/images/gallery/` and are referenced from frontmatter with a public path such as:

```yaml
image: /images/gallery/trent-bridge-test-day5.png
```

The current components use the article title as image alt text. Add in-article image captions or credit lines when needed, especially for CC-licensed or third-party imagery.

Fallback images are handled by `src/lib/gallery-images.ts` when no frontmatter image is present.

## Live Reports

Nothing updates by itself. The page shows what the file says, and each update is an edit, a commit and a push to `main`. Readers see it when the Vercel deployment finishes and they refresh; the badge has a Refresh button.

### 1. Publish

Create the file with `npm run match-report`, then set:

```yaml
matchStatus: live
updatedAt: "2026-12-26T15:20:00Z"
homeScore: 1
awayScore: 0
statsSource: "FotMob"
statsStatus: in-play
statsVerifiedAt: "2026-12-26T15:18:00Z"
```

| Field | Meaning |
| --- | --- |
| `matchStatus` | State of the match, from the list below |
| `updatedAt` | When you last changed the report |
| `statsSource` | Who supplied the statistics. Name the real source, never a guess |
| `statsStatus` | `in-play` while figures can change, `final` once they cannot |
| `statsVerifiedAt` | When you last compared the table with the source |

Times need a date, time and offset. Use `Z` in winter (GMT) and `+01:00` in summer (BST). This prints the current time in the right format:

```bash
TZ=Europe/London date +%Y-%m-%dT%H:%M:%S%z | sed -E 's/(..)$/:\1/'
```

| `matchStatus` | Football | Cricket |
| --- | --- | --- |
| Before play | `upcoming` | `upcoming` |
| In play | `live`, `half-time` | `live`, `lunch`, `tea`, `innings-break`, `rain-delay` |
| Overnight | | `close-of-play` |
| Finished | `full-time` | `completed` |
| Not finished | `postponed`, `abandoned` | `postponed`, `abandoned` |

### 2. Update

Each time: change the text, score and timeline; set `matchStatus`; set `updatedAt` to now. Change `statsVerifiedAt` only if you rechecked the figures.

If an in-play report is not updated for 3 hours (football) or 8 hours (cricket), the badge changes to "Awaiting final update". That is a safety net, not a way to finish a report.

### 3. Finalise

1. Set `matchStatus: full-time` (football) or `completed` (cricket).
2. Check the final score, scorers and headline.
3. Compare every statistic with the source, then set `statsStatus: final` and `statsVerifiedAt`.
4. Set `updatedAt`, and delete `live: true` if the file has it.
5. Run the checks below, publish, and open the page to confirm it says "Full time" and "Final".

For a correction after that, set `correction` (the text readers see) and `correctedAt`.

Older reports with no `matchStatus` show no badge, and their statistics read "As published with the full-time report". Do not add a source or a time to them unless you know it.

## Checks Before Publishing

Run:

```bash
npm run check-articles
npm test
npm run lint
npm run build
```

Then review:

```bash
git diff
```

Check that:

- The article URL will be under `/reports/`.
- `category` is only `football` or `cricket`.
- Cricket articles do not include football score fields.
- Football match reports include score fields when a ScoreBox is desired.
- The image path exists in `public/images/` or `public/images/gallery/`.
- The excerpt is concise and suitable for cards and metadata.
- No unrelated files are changed.
- British spelling and CUVA Sports naming are preserved.

## Publishing

Only publish when explicitly instructed.

```bash
git add .
git commit -m "New: Your Article Title"
git push
```

After deployment, verify the production URL, the homepage lead if `featured: true`, the relevant category page and sitemap.
