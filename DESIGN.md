# Design direction

Status: proposed by Claude, not yet confirmed by the owner. The name, palette, typeface and icon are the parts most worth a second opinion. Each one lives in a single file, listed at the end.

## Read

A film library for people who enjoy choosing what to watch. Dark and led by pictures, because that is the character of the reference the owner picked. Dials: ENERGY 2, RHYTHM 3, MOTION 2.

## Idea

Before colour film was common, distributors bought black and white prints on tinted stock: amber for lamplight, blue for night, green for dread, rose for romance. The colour told the audience what kind of scene they were in.

This site does the same thing with genre. Every genre owns one tint. When a film is the subject of a screen, the whole room takes its tint: background, small print, main button. Frames in rows stay as they were shot, and take their tint only when you point at them or focus them. So colour always means "this is the one you are looking at".

- A print that was tinted when it was made keeps its own colour. Its room takes the closest of our tints.
- A colour film is never tinted. Its room takes the tint of its genre.
- Portraits of the cast are shown in grey and dyed with the film's tint, so photographs from different decades sit together.

## Name

Lamphouse, the part of a projector that holds the lamp. It is set as text. There is no drawn logo, because nobody has asked for one, and the icon in the browser tab is a plain amber square until there is.

## Colour

Neutrals with a slight warm cast, plus one tint at a time. A page never shows more than one tint as interface colour. The genre index is the one place all of them appear together, because there they are the content.

| Token | Use |
| --- | --- |
| `--house` | Page background, the darkened auditorium |
| `--seat`, `--seat-up` | Raised surfaces: menus, rows, inputs. The second is one step lighter |
| `--rail` | Lines and borders |
| `--screen` | Main text |
| `--usher` | Secondary text, still at least 4.5:1 on `--seat` |
| `--tint` | The current film's colour. Buttons, current markers, progress |
| `--room`, `--room-up` | The room itself, and what is raised in it |
| `--room-line`, `--room-edge` | Lines that divide a room, and the outlines of its fields and buttons |

The four room colours take their hue from `--tint` and a fixed lightness of their own, so every room is equally dark whichever film it belongs to.

`data-tint` on an element sets the tint for everything inside it. `data-room` marks a page that is one room from top to bottom, so the footer joins it without a gap. Pages with no film of their own use Lamplight.

## Type

One family, Archivo, used across its width axis. Titles are set wide, the way main titles fill a frame. Credits are set narrow, the way a poster's billing block squeezes names into a line. Everything else sits at normal width. The contrast between wide and narrow is the voice, so there is no second typeface. The code on the embed page is set in the system's monospace font, because it is code.

A film's title is sized to its column. `lib/title-widths.ts` adds up the widths of its letters, and the CSS uses the sum: a short title grows until it fills the width or reaches 11rem, a long one stops shrinking and wraps, and the widest word always fits.

## Shape

Frames have the softly rounded corners of a projector gate: 6px on small frames, 10px on large ones. Controls are 4px. Nothing is pill shaped.

Rows keep one height and let each frame keep its own width, so a 1922 film stays nearly square and a widescreen one stays wide. In a grid the frames of a row grow together until the row is full, so both edges line up.

- A picture is cropped only where a list needs one shape: the ranking, history, search results, episodes, the genre index and portraits. A film's own `crop` takes off black bars that are saved into the file, nothing more.
- A title that has a poster and no wide still gets a narrower picture column.
- The play mark sits in the corner of a still, because the middle is usually somebody's face.

## Screen sizes

Breakpoints are where the content stops fitting, not the widths of devices.

| From | What changes |
| --- | --- |
| Phones | Tabs at the bottom: Home, Films, Series, Anime, Saved. One column |
| 40rem | Four genres in a row |
| 52rem | The tabs move into the header, next to Search, Saved and History |
| 60rem | Still and text stand side by side |
| 76rem | The genre index opens like a book of fabric samples: strips that widen when you point at them |

- A phone on its side has room for one fixed bar. The tabs stay and the header scrolls away.
- On the home page the picture area is as high as its tallest picture needs, so switching films never moves the strip below it. From 60rem the text keeps one height too.

## The player on other sites

- It takes the colour the page asks for with `color`, lightened when it is too dark to see. Without one it takes the film's own tint.
- A narrow frame drops what the keyboard or the seek bar can still do: first the volume slider and the floating window, then the jump buttons.
- A frame under 20rem high gets a smaller play button that leaves once the film runs, a title on one line, and messages in place of the title instead of over half the picture.
- On the page where the code is made, the preview stays in view on wide screens while you scroll through the options. It is the real player with the chosen settings, and the page takes the film's colour.

## Motion

- The room changes tint over 600ms when the subject changes. It says "different film".
- The large frame on the home page starts as a still, then moves from that exact second of the film. It can be paused, and never starts when reduced motion or data saving is on.
- Resting the mouse on a still for about half a second starts the film there, without sound, under the same conditions.
- A frame takes its tint in 160ms on hover or focus. The strips of the genre index widen in 280ms.
- A 3px line runs along the top of the window when the next page takes longer than 300ms. A ring turns in the player while a film loads. With reduced motion the line stands still and the ring becomes a word.

Nothing else moves on its own.

## Rules we keep

- No invented numbers. A film shows a rating only when the catalogue supplies one, and rankings say what they count.
- Black and white films are tinted with a blend, never recoloured in the file.
- Every control works from the keyboard, and every target is at least 44px on touch.
- When the control you just used disappears, the focus goes to what it brought, not to the top of the page.

## Where each decision lives

| Decision | File |
| --- | --- |
| Name and descriptions | `lib/site.ts` |
| Tints, neutrals, spacing, radii | `app/globals.css` |
| Which genre owns which tint | `lib/genres.ts` |
| A film's still, crop and own tint | `catalogue/selection.mjs`, `catalogue/series.mjs` |
| Typeface | `app/layout.tsx` |
| Letter widths behind the title sizes | `lib/title-widths.ts` |
| Icon in the browser tab | `app/icon.svg` |
