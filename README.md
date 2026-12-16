# Lamphouse

A film site that plays free films from Wikimedia Commons: 85 films and shorts, and 5 series. Its player can also be put on other websites. Built with Next.js, React and plain CSS.

- [needed to be done.md](needed%20to%20be%20done.md): what is unfinished, unchecked or still to be decided
- [DESIGN.md](DESIGN.md): how it should look, and why
- [docs/teardown.md](docs/teardown.md): how movy.sx, the site it was studied from, is built

## Run it

It needs Node.js 20.9 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run dev` | Runs it while you work on it |
| `npm run build`, then `npm start` | Runs the finished version |
| `npm run typecheck` | Checks the types |
| `npm run catalogue` | Rebuilds `data/catalogue.json` from Wikimedia. Slow on purpose, about one request a second |

## Where things are

- `app/`: the pages.
- `catalogue/`: the list of films and series, chosen by hand.
- `lib/catalogue/`: where the pages get their data.
- `lib/genres.ts`: which colour belongs to which genre. The colours are in `app/globals.css`.
- `components/player/`: the player.
- `components/embed/` and `lib/embed.ts`: the page that makes the code for other sites, and the options and messages of the player there.
- `public/film-worker.js`: makes skipping ahead work. Without it, jumps can hang in a film that is partly in the browser's cache.

Saved films, history and player settings are kept in the visitor's browser. There are no accounts and no database.

## Put a film on another site

The page at `/embed` makes the code: choose a film, set the options, copy the iframe. Code copied while the site runs on your own computer only works there.

The player's address is the address of the film's page with `/embed` in front:

```
/embed/movie/nosferatu-1922
/embed/tv/judex-1916/1/4
```

The second one is season 1, episode 4. Without the numbers a series starts at its first episode.

Options go after a question mark, with `&` between them.

| Option | What it does |
|---|---|
| `start=750` | Begins that many seconds into the film. A point in the last ten seconds begins at the start instead |
| `color=94b4ec` | Colour of the buttons, menus and progress, as six hex digits. A dark one is lightened until it can be seen |
| `autoplay=true` | Starts without a press, with sound. The iframe needs `allow="autoplay"`, and the browser can still refuse |
| `episodes=true` | For a series: puts the list of episodes and a button for the next one in the controls |
| `next=true` | For a series: the next episode starts eight seconds after the end, unless the viewer stays |

The player keeps no history on other people's pages. It posts a message to the page around it instead, on `play`, `pause`, `seeked` and `ended`, and as `timeupdate` once a second while the film runs:

```json
{
  "source": "lamphouse",
  "event": "timeupdate",
  "type": "tv",
  "id": "judex-1916",
  "season": 1,
  "episode": 4,
  "currentTime": 750,
  "duration": 1545
}
```

A film has no `season` or `episode`. The page at `/embed` has an example to copy that remembers where someone stopped.

Other sites can show the player and nothing else. A header in `next.config.ts` keeps them from framing the rest of the pages.

## Add a film

Add it to `catalogue/selection.mjs`, or to `catalogue/series.mjs` for a series, and run `npm run catalogue`. The script looks up people, dates, licences and sizes, and says what it could not find.

| Field | What goes in it |
|---|---|
| `id` | Its name in the address, ending in the year |
| `type` | Only for anime: `anime`. Without it, an entry counts as a film |
| `title`, `synopsis` | As they appear on the site |
| `wikidata` | The number of its Wikidata page, such as `Q151895` |
| `genres` | From `lib/genres.ts`. The first one gives the film its colour |
| `file` | The file's name on Wikimedia Commons |
| `still` | The second of the film to use as its picture |
| `crop` | `[x, y, width, height]` as fractions, when black bars are saved into the file |
| `tint` | Only for prints that already have a colour: the closest tint in `lib/genres.ts` |
| `sound` | `silent`, `part-sound` or `sound` |
| `colour` | `black and white`, `tinted` or `colour` |
| `year`, `languages` | Only where Wikidata needs correcting |
| `directors` | How many of Wikidata's directors to keep, when it also lists assistants |

A series has `episodes`, each with its own `title`, `file` and `still`, and a `cover`: the number of the episode whose still stands for the whole series.

## Use TMDB instead

Copy `.env.example` to `.env.local` and put your own `TMDB_TOKEN` or `TMDB_API_KEY` in it. Git ignores that file, so the key stays on your computer.

The site then shows TMDB's films and series. Only trailers play, so there is no History and no Embed page, and the saved list is kept apart from the one for the free films.

This has been tried with a small local server that answers with made-up titles in TMDB's format. It has not been tried with a real key. `TMDB_BASE_URL` points the site at a server like that.

## Licences

Commons lists every film here as public domain or Creative Commons. Each film's page names the licence and links to the file. Nothing was checked beyond that, and a film that is free in the United States may be protected elsewhere, so check again for your country before you put this online.

- Commons lists *Morevna: Episode 3* as CC BY 4.0, but the description of the file says CC BY-SA 4.0.
- *Dragnet Girl*, *Spring Song*, *Will Power*, *The Three Fearless Frogs* and *The Whale* were left out because it is doubtful that they are free in the United States.
- *Flip the Frog* was left out because a character in its first episode looks like Mickey Mouse.
- *The Crowd* and two *Bobby Bumps* shorts were left out because someone else's logo is burned into the picture.

## Good to know

- Films and stills load straight from Wikimedia, which refuses bursts of requests. A busy site should host its own copies.
- Firefox can write "A ServiceWorker intercepted the request and encountered an unexpected error" in its console when someone jumps in a film, or leaves while it loads. The film plays on.
