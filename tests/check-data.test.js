import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/lib/catalog.js';
import { loadAll } from '../scripts/check-data.js';

const good = () => ({
  site: { email: 'demos@nodaysoffrecords.com' },
  releases: [{ cat: 'NDO001', title: 'One', artists: ['DayOff'], date: '2027-01-10', artwork: '/a.png', tracks: [], links: {} }],
  radio: [{ ep: 1, title: 'Ep 1', date: '2026-01-20', soundcloud: 'https://soundcloud.com/x' }],
  artists: [{ slug: 'dayoff', name: 'DayOff', links: { instagram: 'https://instagram.com/djdayoff' } }],
  events: [],
});

test('valid data has no errors', () => assert.deepEqual(validate(good()), []));

test('duplicate cat is an error naming NDO001', () => {
  const d = good(); d.releases.push({ ...d.releases[0] });
  assert.ok(validate(d).some(e => e.includes('NDO001') && /duplicate/i.test(e)));
});

test('bad cat format is an error', () => {
  const d = good(); d.releases[0].cat = 'NDO1';
  assert.ok(validate(d).some(e => e.includes('NDO1')));
});

test('missing title is an error', () => {
  const d = good(); delete d.releases[0].title;
  assert.ok(validate(d).some(e => e.includes('NDO001') && e.includes('title')));
});

test('bad date is an error', () => {
  const d = good(); d.releases[0].date = 'Jan 10';
  assert.ok(validate(d).some(e => e.includes('date')));
});

test('http:// link is an error', () => {
  const d = good(); d.releases[0].links.beatport = 'http://beatport.com/x';
  assert.ok(validate(d).some(e => e.includes('https')));
});

test('duplicate radio episode is an error', () => {
  const d = good(); d.radio.push({ ...d.radio[0] });
  assert.ok(validate(d).some(e => /duplicate/i.test(e) && e.includes('1')));
});

test('site email must look like an email', () => {
  const d = good(); d.site.email = 'nope';
  assert.ok(validate(d).some(e => e.includes('email')));
});

test('shipped data files are valid', () => assert.deepEqual(validate(loadAll()), []));
