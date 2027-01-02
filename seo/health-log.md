# SEO health log

## 2026-12-30 (MEN-4642)
- GSC baseline 2026-11-29..12-26: `/en/blog/polarsteps-alternatives/` 81 impressions, 0 clicks, avg position 23.2. Queries: `apps like polarsteps` 44 impressions, position 21.7; `polarsteps alternative` 29 impressions, position 27.2.
- Fixed: broad six-app comparison in title, H1, description and first screen; Wanderlog added for planning intent; current maker claims checked in `docs/editorial/en.md`; two contextual EN guide links added.
- Outcome: page avg position and clicks in GSC; check by 2027-01-27 (MEN-4643). Ranking change unmeasured at publish time.

## 2026-11-23 (MEN-1114)
- Crawl `bin/seo-crawl https://getvoyagelog.app`: 343 URLs. FATAL 0 · REVENUE 2 · FLUFF 120 (TITLE 108, DESCRIPTION 12). First entry, no prior baseline.
- REVENUE THIN: `/support/` (58 words), `/impressum/` (46 words): legal/contact pages, left as is.
- FLUFF DESCRIPTION 12: false positives. Crawler cuts the meta at an apostrophe (all `tr` blog pages, `it/mercatini-di-natale-europa`); live meta verified full via curl. `zh/blog` (35 chars, CJK) and `impressum` (45) are fine. Crawler bug to fix in agent-ops/bin/seo-crawl.
- FLUFF TITLE 108: 71-77 chars incl. ` | VoyageLog` suffix. Same as MARKETING_TODO experiment E1; needs GSC CTR data first, not changed.
- GSC: `sites` list returns `{}` for agent-ops-ga SA: property not shared with the service account. Page-2 / low-CTR work skipped (tracked MEN-190).
- Fixed this run: nothing (no FATAL/REVENUE defect).
- Left (top): 1) grant GSC access to agent-ops-ga@qrodesk.iam.gserviceaccount.com; 2) E1 title shortening once GSC exists; 3) seo-crawl apostrophe description bug; 4) thin support/impressum (low value).

## 2026-11-30 (MEN-1518)
- Crawl `bin/seo-crawl https://getvoyagelog.app`: 413 URLs (+70, MEN-1479 guides). FATAL 0 · REVENUE 3 (THIN 2, DUPLICATE DESCRIPTION 1) · FLUFF 135 (TITLE 117, DESCRIPTION 18).
- New vs last week: DUPLICATE DESCRIPTION 1 is a false positive (two `tr` Netherlands guides, both cut at `Hollanda'`; live descriptions differ). TITLE +9, DESCRIPTION +6 follow the new URLs.
- REVENUE THIN: `/support/` (58 words), `/impressum/` (46 words): legal/contact pages, left as is.
- FLUFF DESCRIPTION 18: 16 false positives from the crawler's apostrophe bug (live meta 148-164 chars); `zh/blog` (35, CJK) and `impressum` (45) are fine. Crawler fix filed in agent-ops.
- FLUFF TITLE 117: 71-81 chars incl. ` | VoyageLog`. Experiment E1; needs GSC CTR data first, not changed.
- GSC: `sites` list returns `{}` for agent-ops-ga SA: property not shared. Page-2 / low-CTR work skipped (MEN-190).
- Fixed this run: nothing (no real FATAL/REVENUE defect).
- Left (top): 1) grant GSC access to agent-ops-ga@qrodesk.iam.gserviceaccount.com; 2) E1 title shortening once GSC exists; 3) seo-crawl apostrophe bug; 4) thin support/impressum (low value).

## 2026-12-12 (MEN-1723)
- Crawl `bin/seo-crawl https://getvoyagelog.app`: 483 URLs (+70, MEN-1638 guides). FATAL 0 · REVENUE 2 (THIN 2) · FLUFF 121 (TITLE 119, DESCRIPTION 2).
- New vs last week: none. DUPLICATE DESCRIPTION gone; apostrophe false positives gone (crawler fixed). TITLE +2 follows new URLs.
- REVENUE THIN: `/support/` (58 words), `/impressum/` (46 words): legal/contact pages, left as is.
- FLUFF DESCRIPTION 2: `zh/blog` (35, CJK), `impressum` (45): fine.
- FLUFF TITLE 119: 71-81 chars incl. ` | VoyageLog`. Experiment E1; needs GSC CTR data first, not changed.
- GSC: `sites` list empty for agent-ops-ga SA: property not shared. Page-2 / low-CTR work skipped (MEN-190).
- Fixed this run: nothing (no FATAL/REVENUE defect).
- Left (top): 1) grant GSC access to agent-ops-ga@qrodesk.iam.gserviceaccount.com; 2) E1 title shortening once GSC exists; 3) thin support/impressum (low value).

## 2026-12-16 (MEN-1796)
- GSC: access OK — sc-domain:getvoyagelog.app, siteRestrictedUser for agent-ops-ga SA (verified 2026-12-16 from main Mac, MEN-1729 plan).

## 2026-12-19 (MEN-4413)
- Crawl `bin/seo-crawl https://getvoyagelog.app`: 483 URLs (no change). FATAL 0 · REVENUE 2 (THIN 2) · FLUFF 121 (TITLE 119, DESCRIPTION 2).
- New vs last week: none.
- REVENUE THIN: `/support/` (61 words), `/impressum/` (49 words): legal/contact pages, left as is.
- FLUFF DESCRIPTION 2: `zh/blog` (35, CJK), `impressum` (45): fine.
- FLUFF TITLE 119: over 70 chars incl. ` | VoyageLog`. Experiment E1; needs GSC CTR data first, not changed.
- GSC: not queried. Property access granted (2026-12-16), but this run's Mac (worker) has no gcloud account. Page-2 / low-CTR work skipped.
- Fixed this run: nothing (no FATAL/REVENUE defect).
- Left (top): 1) GSC data for worker-Mac runs (agent-ops issue); 2) E1 title shortening once GSC data exists; 3) thin support/impressum (low value).

## 2026-12-19 (MEN-4423)
- Crawl `bin/seo-crawl https://getvoyagelog.app`: 509 URLs (+26, MEN-4410 guides). FATAL 0 · REVENUE 2 (THIN 2) · FLUFF 123 (TITLE 121, DESCRIPTION 2).
- New vs last run: TITLE +2 follows new URLs; nothing else.
- GSC: 1312 rows (file 2026-12-19T13:04:44Z, window 2026-11-19..2026-12-16). 846 rows without `#fragment` sitelink URLs; derivations use those (fragment rows are 0-click duplicates).
- Page-2 (pos 8-20, ≥20 impr): 8 rows on 3 pages: `ja/best-travel-journal-apps` (6), `de/deutschland-im-winter-staedtereisen` (`städtetrip im januar deutschland`, 40 impr, pos 8.3), `de/schweiz-im-winter-ohne-ski` (31 impr, pos 8.4).
- Low CTR (pos ≤8, CTR < half of 4.5% median over ≥20-impr rows): 1: `遠征記録地図アプリ` → ja journal apps (57 impr, 0 clicks).
- Fixed: DE Germany winter title/description/H1/intro target `städtetrip januar`; 2 internal links to DE Switzerland guide; JA journal apps intro + description answer 行った場所/遠征 queries (title kept: page has 100 clicks).
- REVENUE THIN `/support/`, `/impressum/`: legal/contact pages, left as is. FLUFF DESCRIPTION 2 (`zh/blog`, `impressum`): fine.
- Left (top): 1) E1 title shortening, GSC data now exists; 2) `en/best-travel-journal-apps` pos 62.6 (111 impr); 3) `en/polarsteps-alternatives` pos 23.2 (83 impr); 4) `en/countries-visited-tracker` pos 57.6 (62 impr); 5) thin support/impressum.

## 2026-12-26 (MEN-4556)
- Crawl: 580 URLs. FATAL 0 · REVENUE 2 · FLUFF 0
- GSC: 435 clicks · 12766 impr
- Fixed: nothing
- Left: 1) thin support/impressum (legal/contact); 2) E1 title experiment; 3) measure MEN-4423 page edits
- New vs last run: +71 URLs; THIN 2 unchanged. Crawler reports only actionable issues; prior FLUFF count not comparable.
- GSC: 942 rows excluding fragments; 6 page-2 rows on 3 pages. JA/DE pages edited MEN-4423; wait for 28-day result.
- Low CTR: 4 rows (median 3.2%, ≥20 impressions). JA page edited MEN-4423; RU Malta 21 impressions too small for rewrite.

## 2027-01-01 (MEN-4712)
- GSC window 2026-12-01..12-28: `/en/blog/travel-year-in-review/` 204 impressions, 1 click, avg position 37.0.
- Query baselines: `year in review travel` 56 impressions, avg position 24.1; `vacation recap` 43, 50.6; `trip recap` 42, 64.2.
- Current SERP: annual roundups/templates for year-in-review; single-trip photo/story templates for vacation/trip recap. Sources checked: `tripmemo.app/blog/travel-year-in-review-private-december-dump`, `exposure-app.com/use-cases/travel-recap/`; 2027-01-01 recheck also found Travel Life annual template and Lovino/Animoto trip recap templates.
- Edited EN title/H1/intro; annual and one-trip templates with labeled examples; contextual links from prompts and how-to-journal guides. Kept published URL and Year in Travel Pro/manual-entry wording.
- Check 2027-01-30: page avg position and clicks against 37.0 and 1; inspect three query positions separately. Ranking lift unverified.

## 2027-01-02 (MEN-4729)
- Crawl: 593 URLs. FATAL 0 · REVENUE 2 · FLUFF 0
- GSC: 569 clicks · 16536 impr
- Fixed: JA travel-journal how-to intro/H2/link; DE Swiss winter intro + inbound link from summer guide; RU Malta winter title/description
- Left: 1) thin support/impressum (legal/contact); 2) E1 title experiment; 3) measure MEN-4423/4729 page edits
- New vs last run: +13 URLs; THIN 2 unchanged. GSC window 2026-12-02..29.
- Page-2: 6 rows on 4 pages (fragments excluded). Low CTR: 4 rows (median 3.5%, ≥20 impr); RU `мальта зимой` 33 impr, 0 clicks, pos 7.5.
- Check 2027-01-30: GSC clicks on 3 pushed pages (JA how-to, DE Swiss winter, RU Malta).
