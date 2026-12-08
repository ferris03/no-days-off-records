// Release dates are plain YYYY-MM-DD strings, compared against the calendar day in Dallas
// (the build server runs on UTC, which flips to "tomorrow" at 6–7pm Dallas time).
export const todayISO = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
const day = todayISO;

export const releasedOnly = (releases, today = new Date()) =>
  releases.filter((r) => r.date <= day(today)).sort((a, b) => b.date.localeCompare(a.date));

export const upcoming = (releases, today = new Date()) =>
  releases.filter((r) => r.date > day(today)).sort((a, b) => a.date.localeCompare(b.date));

const STORES = [['beatport', 'Beatport'], ['spotify', 'Spotify'], ['apple', 'Apple Music'], ['bandcamp', 'Bandcamp']];

export const storeLinks = (release) =>
  STORES.filter(([k]) => release.links?.[k]).map(([k, label]) => ({ label, url: release.links[k] }));

export function validate({ site = {}, releases = [], radio = [], artists = [], events = [] }, { exists = () => true } = {}) {
  const errors = [];
  const isDate = (s) => {
    const d = new Date(`${s}T00:00:00Z`); // round-trip rejects impossible dates like 2026-13-45 or 2027-02-30
    return /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !isNaN(d) && d.toISOString().startsWith(s);
  };
  const dupes = (list, key, what) => {
    const seen = new Set();
    for (const x of list) {
      if (seen.has(x[key])) errors.push(`${what}: duplicate ${key} ${x[key]}`);
      seen.add(x[key]);
    }
  };
  const needs = (obj, fields, who) => fields.forEach((f) => { if (!obj[f]) errors.push(`${who}: missing ${f}`); });

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(site.email ?? '')) errors.push(`site: email "${site.email}" is not a valid email`);

  for (const r of releases) {
    const who = `release ${r.cat}`;
    if (!/^NDO\d{3}$/.test(r.cat ?? '')) errors.push(`${who}: cat must look like NDO001`);
    needs(r, ['title', 'artwork'], who);
    if (r.artwork && !/\.(jpe?g|png)$/i.test(r.artwork)) errors.push(`${who}: artwork must be a .jpg or .png (share previews can't show SVG)`);
    else if (r.artwork && !exists(r.artwork)) errors.push(`${who}: artwork file not found in public${r.artwork}`);
    if (!Array.isArray(r.artists) || !r.artists.length) errors.push(`${who}: missing artists`);
    if (!isDate(r.date)) errors.push(`${who}: date must be YYYY-MM-DD`);
  }
  dupes(releases, 'cat', 'releases');

  for (const e of radio) {
    if (!Number.isInteger(e.ep)) errors.push(`radio "${e.title}": ep must be a whole number`);
    needs(e, ['title', 'soundcloud'], `radio ep ${e.ep}`);
    if (!isDate(e.date)) errors.push(`radio ep ${e.ep}: date must be YYYY-MM-DD`);
  }
  dupes(radio, 'ep', 'radio');

  for (const a of artists) needs(a, ['slug', 'name'], `artist ${a.slug ?? a.name}`);
  dupes(artists, 'slug', 'artists');

  for (const ev of events) {
    needs(ev, ['title', 'venue'], `event ${ev.title}`);
    if (!isDate(ev.date)) errors.push(`event ${ev.title}: date must be YYYY-MM-DD`);
  }

  // Every link field must be a full https:// URL (a bare "www..." becomes a broken relative link).
  const LINK_KEYS = new Set(['soundcloud', 'url', 'embed']);
  const walk = (v, path, isLink) => {
    if (typeof v === 'string') {
      if ((isLink || /^https?:/i.test(v)) && !/^https:\/\/\S+$/i.test(v)) errors.push(`${path}: link must start with https:// (${v})`);
    } else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, isLink || k === 'links' || k === 'social' || LINK_KEYS.has(k));
    }
  };
  walk({ site, releases, radio, artists, events }, 'data', false);
  return errors;
}

export const fmtDate = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
