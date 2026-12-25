const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { load, summarize, toMarkdown } = require('../report.js');

const rows = load(fs.readFileSync(path.join(__dirname, '../sample/Queries.csv'), 'utf8'));

test('reads quoted values that contain commas', () => {
  assert.equal(rows[1].name, 'redirect map, template');
  assert.equal(rows.length, 4);
});

test('totals and opportunity lists', () => {
  const s = summarize(rows);
  assert.equal(s.totals.clicks, 138);
  assert.equal(s.totals.impressions, 1970);
  assert.deepEqual(s.lowCtr.map((r) => r.name), ['redirect map, template']);
  assert.deepEqual(s.nearPageOne.map((r) => r.name), ['wordpress seo setup']);
  assert.match(toMarkdown(s), /Top by clicks/);
});

test('explains a wrong file', () => {
  assert.throws(() => load('a,b\n1,2\n'), /not found/);
  assert.throws(() => load(''), /empty/);
});
