# How movy.sx is built

Looked at on 16 December 2026. The site calls itself version 0.2.5. Everything here comes from what a normal visit receives: pages, scripts, styles and network requests.

## What I left alone

movy.sx streams films it does not appear to have a licence for. I looked at its interface, its structure and where its film information comes from. I did not look into where the video streams come from or how the player gets them, so that part is missing on purpose.

## Stack

| Part | What it uses |
|---|---|
| Framework | Next.js 16.3.0, Pages Router, built with Turbopack |
| Rendering | Static pages refreshed in the background (`s-maxage=86400, stale-while-revalidate`) |
| Styles | Tailwind v4, SCSS modules, shadcn colour tokens |
| Type and icons | Inter variable, Lucide and some custom icons |
| Motion | Framer Motion |
| Data in the browser | TanStack Query over ofetch |
| Languages | next-intl: en, pt, es, de, fr, ru, tr, id, it |
| In front of it | DDoS-Guard |

## Pages

| Address | Purpose |
|---|---|
| `/` | Home |
| `/browse/[type]` | Filterable grid for `movie`, `tv` or `anime` |
| `/movie/…`, `/tv/…`, `/anime/…` | Title pages. `?play=true` starts the player |
| `/tv/{id}/{season}/{episode}?play=true` | One episode |
| `/watchlist`, `/history`, `/profiles` | Personal lists |
| `/watchparty`, `/watchparty/[roomId]` | Watching together |
| `/link`, `/l/[token]`, `/recovery` | Linking devices and recovering an account |
| `/help`, `/legal/{dmca,privacy,terms}` | Help and legal |
| `/api/avatars`, `/api/geo`, `/api/img` | Avatars, country lookup, image proxy |

## Where the information comes from

| Host | Role |
|---|---|
| A separate domain | A plain proxy in front of the TMDB v3 API, open to any origin |
| `backend.movy.sx/v1` and `/ws` | Accounts, history, watchlist, watch party |
| `/img/{size}/{file}/…webp` | Own image proxy with width, quality and focus point in the address. `wsrv.nl` is the fallback |
| `ipwho.is` | Country of the visitor |

So nearly everything you see about a film is TMDB data. The site adds its own accounts and image resizing.

### TMDB requests

| Used for | Request |
|---|---|
| Trending rows | `/trending/{type}/week`, sometimes with `region` |
| Popular here | `/movie/popular?region=` |
| Search | `/search/multi`. People and items without a poster are dropped |
| Browse and service rows | `/discover/{type}`. Service rows add `watch_region` and `with_watch_monetization_types=flatrate` |
| Film page | `/movie/{id}` with credits, external ids, videos, recommendations, translations, release dates, keywords and images in one call |
| Series page | `/tv/{id}` with the same, plus aggregate credits and content ratings |
| Episodes | `/tv/{id}/season/{n}`, then `/episode/{e}` for external ids |
| Title art | `/{type}/{id}/images`, to find an English backdrop |

### How browse filters become a request

- Genres are joined with `|`, so several genres mean any of them.
- Countries become `with_origin_country`, also joined with `|`. Without a country it asks for `with_original_language=en`.
- One year uses `primary_release_year`, or `first_air_date_year` for series. Two to five years send one request each. More than five become a date range.
- Sorting by rating needs at least 300 votes. Sorting by date needs at least 30. The usual order is popularity.
- The filters live in the address (`?genres=drama`), so a list can be shared.

### Labels on cards

| Label | Rule |
|---|---|
| New episode, watch now | An episode airs between 12 hours ago and 24 hours from now |
| New season | The latest season started up to 45 days ago, or starts within 2 days |
| New episode | Aired in the last 168 hours |
| Recently added | Within the last 504 hours |

### What each page is given

- Home: two trending lists of 12, four standard lists, seven streaming service lists of 24, 18 upcoming series and 24 recent 4K titles.
- A card: id, title, slug, poster, backdrop, description, genres, rating, date, type, logo, label, certificate, runtime or seasons, 4K flag, rank and four cast members.
- A title page adds year, score, trailer, seasons, 18 actors, directors, writers, creators, 12 recommendations and vote counts.
- Browse starts with 20 cards and loads more as you scroll.

## Behaviour

**Search.** The bar grows into a panel over 0.58 s. Typing waits 320 ms before asking. Results stay fresh for 10 minutes, and the previous ones stay up while new ones load. Three recent searches are kept in the browser. A row expands to show the description and a play button.

**Header.** On pages with a large picture the dark strip behind it is invisible at the top and appears after 20 px of scrolling. When the browser is idle it loads the home and browse pages in advance, plus two example title pages.

**Home opening.** Five slides, three kept ready, each on screen for 10 seconds. A line that fills over those 10 seconds drives the change, so the line and the slide cannot drift apart. Dragging 72 px changes the slide.

**Rows.** Dragging has momentum (speed times 0.94 every 16 ms). The arrows line up the first card that is cut off, so no card is skipped. Resting on a card for a second loads a silent trailer.

**Episodes.** 16 at first, then more. The search matches number and name. Order and list or picture view can be switched, and the view is remembered. Progress is kept per episode.

**Home order.** Opening, continue watching and watchlist, top 10, current and upcoming series, trending, one streaming service, recently added in 4K, top rated, genres, footer.

## Measurements

| Thing | Value |
|---|---|
| Background steps | `#0f0f0f`, `#181818`, `#212121`, `#2a2a2a`, `#353535` |
| Text | `#f2f2f2`, `#b3b3b3`, `#8c8c8c` |
| Accent | `#e50914`, lighter `#ff4651` |
| Side padding | 24, 48, 80 and 96 px from 0, 768, 1024 and 1280 px |
| Buttons | 40 to 44 px high, 8 px corners. Filters are 36 px pills |
| Header | 68 px, 80 px on large screens |
| Opening | 70% of the screen height, 85% on large screens |
| Cards | 160 px upright posters on phones, 320 px wide stills from 768 px |
| Grids | 2, 3, 4, 5 or 6 columns by width |
| Phone navigation | Floating bar at the bottom with 44 px targets |

## Ads, and one thing to watch out for

Ads load from throwaway domains that change often. One of them draws a box over the page offering an extension called "Ad Blocker Unlimited". It is an ad made to look like part of the site. Do not install it.

## What the site in this folder does with all this

Lamphouse is a separate design. Its name, look, text and code are its own, and nothing was copied from movy.sx.

| Idea | Here |
|---|---|
| One source of film information behind every page | `lib/catalogue`, with two interchangeable sources: free films from Wikimedia Commons, or TMDB |
| Filters in the address | `lib/browse.ts` |
| Search that waits, then keeps old results up | `components/search-dialog.tsx` |
| Arrows that never skip a card | `components/strip-track.tsx` |
| Previews on hover | `components/preview-layer.tsx` |
| Progress per episode | `lib/library.ts`, stored only in the browser |

Left out: accounts, watch party, downloads, ads, translations and anything to do with finding streams. With the TMDB source only trailers play.
