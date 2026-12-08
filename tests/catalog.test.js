import { test } from 'node:test';
import assert from 'node:assert/strict';
import { releasedOnly, upcoming, storeLinks } from '../src/lib/catalog.js';

const today = new Date('2026-12-08T12:00:00');
const r = (cat, date, links = {}) => ({ cat, title: cat, artists: ['DayOff'], date, artwork: '/a.png', tracks: [], links });

test('releasedOnly excludes future and sorts newest first', () => {
  const list = [r('NDO001', '2026-10-01'), r('NDO002', '2027-01-10'), r('NDO003', '2026-11-20')];
  assert.deepEqual(releasedOnly(list, today).map(x => x.cat), ['NDO003', 'NDO001']);
});

test('release dated today counts as out', () => {
  assert.deepEqual(releasedOnly([r('NDO001', '2026-12-08')], today).map(x => x.cat), ['NDO001']);
});

test('upcoming returns future releases soonest first', () => {
  const list = [r('NDO003', '2027-03-01'), r('NDO002', '2027-01-10'), r('NDO001', '2026-10-01')];
  assert.deepEqual(upcoming(list, today).map(x => x.cat), ['NDO002', 'NDO003']);
});

test('empty catalogue returns []', () => {
  assert.deepEqual(releasedOnly([], today), []);
  assert.deepEqual(upcoming([], today), []);
});

test('storeLinks skips missing links', () => {
  assert.deepEqual(storeLinks(r('NDO001', '2026-10-01', { bandcamp: 'https://x.bandcamp.com' })),
    [{ label: 'Bandcamp', url: 'https://x.bandcamp.com' }]);
});

test('storeLinks orders Beatport, Spotify, Apple, Bandcamp and ignores presave', () => {
  const links = { bandcamp: 'https://b', apple: 'https://a', presave: 'https://p', beatport: 'https://bp', spotify: 'https://s' };
  assert.deepEqual(storeLinks(r('NDO001', '2026-10-01', links)).map(l => l.label), ['Beatport', 'Spotify', 'Apple Music', 'Bandcamp']);
});

import { todayISO } from '../src/lib/catalog.js';

test('todayISO uses Dallas time, not UTC', () => {
  // 03:00 UTC on Dec 9 is 9pm Dec 8 in Dallas
  assert.equal(todayISO(new Date('2026-12-09T03:00:00Z')), '2026-12-08');
});

test('release dated tomorrow-in-UTC is not out yet in Dallas evening', () => {
  assert.deepEqual(releasedOnly([r('NDO001', '2026-12-09')], new Date('2026-12-09T03:00:00Z')), []);
});
