import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const args = process.argv.slice(2);
const authorFlag = args.indexOf("--author");
const author = authorFlag >= 0 ? args.splice(authorFlag, 2)[1] : undefined;
const [homeTeam, awayTeam, score] = args;

if (!homeTeam || !awayTeam || !score || !author) {
  console.error('Usage: npm run match-report -- "QPR" "Leicester" "2-1" --author "William Powell"');
  process.exit(1);
}

// Simple team-to-subcategory lookup
const teamSubcategory: Record<string, string> = {
  arsenal: "Premier League",
  "aston villa": "Premier League",
  bournemouth: "Premier League",
  brentford: "Premier League",
  brighton: "Premier League",
  burnley: "Premier League",
  chelsea: "Champions League",
  "crystal palace": "Premier League",
  everton: "Premier League",
  fulham: "Premier League",
  leeds: "Premier League",
  liverpool: "Premier League",
  "man city": "Premier League",
  "manchester city": "Premier League",
  "man utd": "Premier League",
  "manchester united": "Premier League",
  newcastle: "Premier League",
  "nottingham forest": "Premier League",
  sunderland: "Premier League",
  spurs: "Premier League",
  tottenham: "Premier League",
  "west ham": "Premier League",
  wolves: "Premier League",
  qpr: "Championship",
  leicester: "Championship",
  sheffield: "Championship",
  "sheffield wednesday": "Championship",
  "sheffield united": "Championship",
  coventry: "Championship",
  middlesbrough: "Championship",
  watford: "Championship",
  norwich: "Championship",
  "stoke city": "Championship",
  sunderland_ch: "Championship",
};

const subcategoryFlag = args[3];
const subcategory =
  subcategoryFlag ||
  teamSubcategory[homeTeam.toLowerCase()] ||
  teamSubcategory[awayTeam.toLowerCase()] ||
  "Premier League";

const [homeScore, awayScore] = score.split("-").map((s) => s.trim());

const teamSlug = (t: string) =>
  t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const today = new Date().toISOString().split("T")[0];
const slug = `${today}-${teamSlug(homeTeam)}-vs-${teamSlug(awayTeam)}`;
const filename = `${slug}.mdx`;
const filepath = path.join(process.cwd(), "content/articles", filename);

if (fs.existsSync(filepath)) {
  console.error(`File already exists: ${filepath}`);
  process.exit(1);
}

const title = `${homeTeam} ${homeScore}-${awayScore} ${awayTeam}: [HEADLINE]`;

const template = `---
title: "${title}"
date: "${today}"
category: "football"
subcategory: "${subcategory}"
format: "Match Report"
homeTeam: "${homeTeam}"
awayTeam: "${awayTeam}"
homeScore: ${homeScore}
awayScore: ${awayScore}
competition: "${subcategory}"
matchStatus: full-time
updatedAt: "${new Date().toISOString().slice(0, 16)}:00Z"
statsSource: "[SOURCE OF THE STATISTICS]"
statsStatus: final
venue: "[VENUE]"
excerpt: "${homeTeam} ${homeScore}-${awayScore} ${awayTeam} — match report from [VENUE]."
featured: false
tags: ["${homeTeam}", "${awayTeam}", "${subcategory}", "Match Report"]
author: "${author}"
---

## Match Details

- **Competition:** ${subcategory}
- **Date:** ${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
- **Venue:** [VENUE]
- **Final Score:** ${homeTeam} ${homeScore} - ${awayScore} ${awayTeam}
- **Half Time:** ${homeTeam} [HT-HOME] - [HT-AWAY] ${awayTeam}
- **Attendance:** [ATTENDANCE]
- **Referee:** [REFEREE]

## Match Stats & Key Metrics

|  | ${homeTeam} | ${awayTeam} |
|---|---|---|
| **Score** | ${homeScore} | ${awayScore} |
| **Half Time** | [HT-HOME] | [HT-AWAY] |
| **Goalscorers** | [SCORERS] | [SCORERS] |
| **Formation** | [FORMATION] | [FORMATION] |
| **Yellow Cards** | [CARDS] | [CARDS] |
| **Red Cards** | [CARDS] | [CARDS] |
| **Substitutions** | [SUBS] | [SUBS] |

## Lineups

**${homeTeam} ([FORMATION]):** [STARTING XI]. *Subs unused:* [SUBS].

**${awayTeam} ([FORMATION]):** [STARTING XI]. *Subs unused:* [SUBS].

## The Story of the Match

[NARRATIVE]

## Timeline of Key Events

- **[TIME]'** — [EVENT]

## Author's Standout Players

- **[PLAYER]** ([TEAM]) — [WHY]
`;

fs.mkdirSync(path.dirname(filepath), { recursive: true });
fs.writeFileSync(filepath, template);
console.log(`\nCreated: content/articles/${filename}\n`);

// Try to open in default editor
try {
  const platform = process.platform;
  if (platform === "darwin") {
    execSync(`open "${filepath}"`);
  } else if (platform === "linux") {
    execSync(`xdg-open "${filepath}"`);
  } else if (platform === "win32") {
    execSync(`start "" "${filepath}"`);
  }
  console.log("Opened in your default editor.\n");
} catch {
  console.log(`Open the file manually: ${filepath}\n`);
}

console.log("Next steps:");
console.log("  1. Fill in the match report sections");
console.log(`  2. git add . && git commit -m "New: ${title}" && git push`);
console.log("  3. Live on cuvasports.com in ~60 seconds\n");
