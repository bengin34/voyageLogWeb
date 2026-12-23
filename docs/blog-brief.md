# Blog article brief (all languages)

Goal: organic search traffic that ends in an install of VoyageLog (private, offline-first travel journal for iPhone and Android, getvoyagelog.app). Articles are **localized, not translated**: write each one as a native author targeting what people in that language market actually search for.

## Before writing
1. Read `src/locales/en.js` (product facts: features, free vs Pro, FAQ). Use only facts found there about VoyageLog. Never invent prices, ratings, user counts, awards, release dates or features. VoyageLog is a manual journal (places and moments, photos, notes, ratings, search, filters, trip map, exports); it does **not** auto-track routes and is **not** a trip planner. Say so honestly where relevant. Owner-confirmed: the trip map works offline but shows only the user's own saved places, not a full Google Maps-style map. PDF export (trip, city or best-of list) is one page or several, depending on how much content there is.
2. Read one finished reference article for format and tone: `content/blog/en/best-travel-journal-apps.md` and `content/blog/tr/polarsteps-alternatifi.md`.
3. Run 2-3 web searches in your target language for the article's main query. See which sites and apps actually rank, and what people ask. Use that to pick the primary query and the competitors that matter in that market. State competitor facts (free tier, account needed, offline, price) **only if you verified them on the app's own page today**; otherwise leave them out or phrase generically. A wrong competitor claim is the worst mistake.

## Hard rules
- No citations, quotes from sources, "according to ..." lines, footnotes or external links. Internal links only.
- No em dashes (—), no exclamation marks (! or ！), no hype, no clichés or "AI voice" (unlock, seamless, elevate, delve, game-changer, "in today's fast-paced world", "いかがでしたか", "让我们一起", "여러분", and their equivalents in your language). Short, concrete sentences. Real examples (named cities, concrete notes).
- First paragraph answers the query directly. No "in this article we will" intro.
- Disclose once that we make VoyageLog, near the top of any comparison article. Include an honest "when VoyageLog is the wrong choice" section where it fits.
- Primary query in title, H1, first 100 words and naturally in the description. 3-5 secondary queries in H2s.
- Write for the local reader: local city examples, local currency/measures, local habits. Do not mention services that are unavailable or irrelevant in that market.

## File format (`content/blog/<lang>/<slug>.md`)
```
---
title: "..."            # Latin scripts <= 70 chars; ja/ko/zh <= 42 chars
description: "..."      # Latin scripts 120-165 chars; ja/ko/zh 50-125 chars
date: 2026-10-24
updated: 2026-10-24
lang: <lang>
key: <key>              # same key in every language for the same topic
faq:                    # exactly 5 items; answers 18-110 words (ja/ko/zh: 40-260 characters)
  - q: "..."
    a: "..."
---

# H1 (contains the primary query)

...body...
```
- Body: at least 6 `##` sections (H3 allowed), short paragraphs, a table only with verified data. Exactly one line containing only `{{cta}}` roughly in the middle (it becomes the store-button block).
- Length: Latin scripts 1300-2800 words (Arabic 1100+); ja 3000-9000 characters; ko 2600-8000; zh 2200-7000.
- At least 2 internal links to other blog articles of the **same language**, written `[anchor text](/<lang>/blog/<slug>/)`, using only slugs that already exist in `content/blog/<lang>/`. One link to the app home page `/<lang>/` where natural. Never link to other languages.
- File name = the slug. ASCII only, lowercase, hyphens. **Latin-script languages use a slug in their own language** built from the primary query (de, tr, es, fr, it, pt, nl, pl; see existing files in `content/blog/<lang>/`). en, ru, ja, ko, zh and ar use the English slug in the table below. Never rename a published slug.

## Topics: key -> English slug (en, ru, ja, ko, zh, ar; other languages localize it)
| key | slug | Intent |
|---|---|---|
| best-apps | best-travel-journal-apps | best travel journal / trip diary apps, market-localized comparison |
| polarsteps-alternative | polarsteps-alternatives | Polarsteps alternatives, private, no account (if Polarsteps is little known locally, frame as "route-tracking trip apps and private alternatives") |
| offline-private | offline-travel-journal-app | travel journal that works offline and never asks for an account |
| how-to-journal | how-to-keep-a-travel-journal | step-by-step: how to keep a travel journal you will reread |
| places-vs-moments | places-vs-moments-travel-notes | system for travel notes: places and moments are separate entry types (both can be rated) |
| countries-visited | countries-visited-tracker | counting and mapping countries/cities visited, keeping the number honest |
| print-pdf | print-travel-journal-pdf | turning a travel journal into a PDF / printed book |
| prompts | travel-journal-prompts | writing prompts and ideas before, during and after a trip |
| google-timeline | google-maps-timeline-alternative | Google Maps Timeline moved to the phone: keeping your own travel history |
| seasonal | cherry-blossom-spots-checklist | seasonal checklist article tied to VoyageLog's city lists (cherry blossom season) |
| japan-spring | japan-in-spring | Japan spring travel: flexible Tokyo/Kyoto outline, blossom uncertainty, rainy-day alternatives |
| italy-summer | italy-in-summer | Italy summer travel: choosing a city, coastal or lake base without excessive transfers |
| turkey-autumn | turkey-in-autumn | Türkiye autumn travel: choosing between nature and city weekends; weather and access checks |
| germany-winter | germany-in-winter-city-breaks | Germany winter city breaks without a snow guarantee; distinguish Advent from January/February |
| dayone-vs-polarsteps | day-one-vs-polarsteps | Day One vs Polarsteps head-to-head (journal vs tracker), plus where VoyageLog fits |
| winter-europe-hub | where-to-travel-in-winter-europe | Where to travel in Europe in winter, by trip type; hub linking every EN winter guide |
| japan-winter-guide | japan-in-winter-where-to-go | Japan winter: Tokyo/Kyoto city trip vs Sapporo/Hokkaido snow trip |
| spain-winter-guide | spain-in-winter-where-to-go | Spain winter: Seville, Málaga, Canary Islands; mild-winter intent with honest limits |
| italy-winter-city-guide | italy-in-winter-city-breaks | Italy winter city breaks: Rome, Florence, Venice off-season |
| finland-winter-guide | finland-in-winter-helsinki-or-lapland | Finland winter: Helsinki vs Rovaniemi/Lapland; northern lights without a promise |
| hungary-winter | hungary-in-winter-budapest-or-beyond | Hungary winter: Budapest baths/museums city break, optional Szentendre/Eger day trip |
| denmark-winter | denmark-in-winter-copenhagen-or-aarhus | Denmark winter: Copenhagen or Aarhus museum-led city break |
| estonia-winter | estonia-in-winter-tallinn-or-tartu | Estonia winter: Tallinn or Tartu city break |
| malta-winter | malta-in-winter-valletta-or-gozo | Malta winter: Valletta or Gozo |
| morocco-winter | morocco-in-winter-marrakech-or-agadir | Morocco winter: Marrakech or Agadir |
| netherlands-winter | netherlands-in-winter-city-breaks | Netherlands winter city breaks |
| switzerland-winter | switzerland-in-winter-city-or-mountains | Switzerland winter without skiing: city or mountains |
| norway-winter | norway-in-winter-oslo-or-tromso | Norway winter: Oslo city break vs Tromsø Arctic trip |
| sweden-winter | sweden-in-winter-stockholm-or-lapland | Sweden winter: Stockholm vs Swedish Lapland |
| france-winter | france-in-winter-paris-lyon-or-nice | France winter: Paris, Lyon or Nice city break |
| greece-winter | greece-in-winter-athens-or-thessaloniki | Greece winter: Athens or Thessaloniki |
| poland-winter | poland-in-winter-krakow-or-gdansk | Poland winter: Kraków or Gdańsk |
| ensei-log | ensei-travel-log | JA only: logging trips to concerts and away games (遠征記録); map options, template, honest app split |

## Country and season guides (added 2026-10-30)
- These are discovery articles, not app-comparison pages. Answer the destination question first with named places, realistic choices, a suggested pace, a weather alternative and a practical checklist.
- Include a one-sentence information-gain statement in the planning notes: what decision or practical artifact makes this piece useful beyond an interchangeable destination list.
- Research the reader's language and verify destination facts against national or local tourism bodies and official attraction/operator pages. Record source checks in `docs/marketing/seasonal-content-2026-10-30.md`; keep article bodies free of source links under the existing house rule. Record access failures honestly.
- Do not invent firsthand visits, tested routes, live conditions, future bloom dates, admission prices, travel times or event schedules. A sample itinerary must be labeled as a proposed framework, not a verified tour.
- A country/season guide does not mean the app has a ready-made list for that country, a route planner or offline navigation. The existing seasonal city lists and these editorial suggestions are different things.
- Keep the product connection short and optional. Use the journal naturally for memories after giving practical travel value.
- Reuse a topic key across languages only for real localizations of the same country/season intent. Do not connect different destination guides as translations.

## Finish
Run `node scripts/check-blog.mjs <lang>/<slug>` for each article you wrote and fix every reported problem. Do not edit any file except your own `content/blog/<lang>/` articles. Final reply: max 5 lines in English (files written, check result, any competitor fact you left out because unverified).
