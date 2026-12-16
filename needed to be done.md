# Needed to be done

As of 17 December 2026. The site runs, and every page and control exists. Open here are decisions only the owner can make, things a public site needs, and checks that were not made or not repeated after the last changes.

## Decide

- [ ] **Name, colours, typeface and icon.** All four are proposals. The icon is a plain amber square that holds the place of a real one. [DESIGN.md](DESIGN.md) lists the file each one lives in. Settle the name before anyone puts the player on their site: its messages carry it as `source`, and so does the explanation in `components/embed/hears.tsx`.
- [ ] **Free films or TMDB.** The site does one or the other, depending on whether a TMDB key is set. With TMDB only trailers play.
- [ ] **A licence for the code.** There is none, which is fine while the repository is private. Choose one before making it public.

## Before it goes online

- [ ] Nothing is deployed yet. Choose a host that can run a Next.js server.
- [ ] Check the film licences again for your country. The site repeats what Wikimedia Commons says.
- [ ] Settle *Morevna: Episode 3*. Commons lists it as CC BY 4.0, but the description of the file says CC BY-SA 4.0.
- [ ] Host your own copies of the films and stills if you expect many visitors. They load straight from Wikimedia, which refuses bursts of requests.
- [ ] Put a contact address on the site, so people can tell you when they think a film should not be there.
- [ ] Add a sitemap, and a picture for shared links to the home page. Film pages already have one.

## Check: the site

These passed earlier, but shared parts changed afterwards (the loading line, "Show more", the filters, the search window, the opening of the home page):

- [ ] Every page at every width, from phone to desktop.
- [ ] The whole site with the keyboard only.
- [ ] Saved, History, "Remove it all" on the About page, the search window and the list of episodes, with the free films.

These were never seen working or only in part:

- [ ] The clips on the home page, and the previews when the mouse rests on a still. Wikimedia's film server kept dropping out during the last tests, so only the clip of *Nosferatu* was seen playing.
- [ ] The loading line on a phone, and with motion on. It was tested at 1280 by 800 with reduced motion.
- [ ] Firefox wrote "Image corrupt or truncated" in its console during that test. The likely cause is pictures cut off when a page is left early. That is not confirmed.
- [ ] Safari, on a Mac and on an iPhone. Only Firefox and Chromium were used.

## Check: the player

- [ ] Real full screen, on the site and inside a frame on another site.
- [ ] The message for a film that stops loading, with the keyboard.
- [ ] Where the focus goes after "Stay here", and after other buttons in the player that disappear once used.
- [ ] The subtitles menu of a film with many languages. *Sintel* has 43.
- [ ] A frame with the strictest setting, `sandbox="allow-scripts"`.

## Check: with TMDB

- [ ] A real key. So far a small local server answered with made-up titles.
- [ ] Real trailers from YouTube.

## The anti-slop rules

- [ ] The Delivery Gate, the closing checklist of those rules, has not been run on the finished site. The rules were followed along the way, but the site counts as a draft until the gate passes.

## Tests

- [ ] There are no automated tests. The checks so far were made by hand and with temporary scripts that are not in this repository. `lib/embed.ts`, `lib/browse.ts` and `lib/colour.ts` are good places to start, because they need no browser.
