# How to update the No Days Off Records site

Everything on the site comes from the JSON files in `src/data/`. You never touch the page code. Edit a file, save, then commit and push. GitHub rebuilds the site in about a minute.

> Easiest way: open Claude Code in this folder and say "add NDO001 to the site" with the details.

## Add a release
1. Put the artwork in `public/art/` as a square **JPG or PNG** (not SVG, because link previews can't show it), at least 1400×1400, named like `ndo001.jpg`.
2. Add an entry to `src/data/releases.json`:

```json
{
  "cat": "NDO001",
  "title": "Track Name",
  "artists": ["DayOff"],
  "date": "2027-02-06",
  "artwork": "/art/ndo001.jpg",
  "tracks": [{ "title": "Track Name", "mix": "Extended Mix", "length": "6:12" }],
  "credits": "Written & produced by DayOff. Mastered by ___.",
  "links": {
    "presave": "https://...",
    "beatport": "https://...",
    "spotify": "https://...",
    "apple": "https://...",
    "bandcamp": "https://..."
  }
}
```

- **Before release day:** add only `presave`. The site shows "Out [date]" with a Pre-save button.
- **On release day:** add the store links. On its date the release becomes the home-page feature by itself, because the site rebuilds every night just after midnight Dallas time.
- Leave out any link you don't have yet. Empty buttons never show.

## Add a radio episode
Add to `src/data/radio.json`: `{ "ep": 4, "title": "No Days Off Radio Ep. 4", "date": "2027-01-15", "soundcloud": "https://soundcloud.com/..." }`

## Add an event
Add to `src/data/events.json`: `{ "title": "No Days Off Night", "date": "2027-03-14", "venue": "Venue, Dallas", "url": "https://tickets..." }`. Past events move to "Past" automatically.

## Add an artist
Add to `src/data/artists.json`, copying the DayOff entry's shape. Put the photo in `public/img/`.

## Change the label email
Change `email` in `src/data/site.json`. It's currently a PLACEHOLDER.

## Checks
`npm test` runs the tests. `npm run build` refuses to build if the data has mistakes (a duplicate catalogue number, a missing title, a link that isn't https) and tells you which entry is wrong.

## Replace placeholders
Search the project for `PLACEHOLDER`:
- `public/img/PLACEHOLDER-dayoff.svg`: swap for a real press photo and update `photo` in `artists.json`
- `site.json` email
