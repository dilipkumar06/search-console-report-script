#!/usr/bin/env node
'use strict';
const fs = require('node:fs');

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field || row.length) { row.push(field.replace(/\r$/, '')); rows.push(row); }
  return rows;
}

function load(text) {
  const [header, ...rows] = parseCsv(text);
  if (!header) throw new Error('The file is empty.');
  const col = (name) => {
    const i = header.findIndex((h) => h.trim().toLowerCase() === name);
    if (i < 0) throw new Error(`Column "${name}" not found. Use an English Search Console export.`);
    return i;
  };
  const [clicks, impressions, position] = ['clicks', 'impressions', 'position'].map(col);
  const num = (v) => Number(String(v).replace(/[,%]/g, '')) || 0;
  return rows.filter((r) => r.length >= header.length && r[0]).map((r) => ({
    name: r[0], clicks: num(r[clicks]), impressions: num(r[impressions]), position: num(r[position]),
  }));
}

const ctr = (r) => (r.impressions ? r.clicks / r.impressions : 0);

function summarize(rows, { minImpressions = 100, lowCtr = 0.02 } = {}) {
  const clicks = rows.reduce((s, r) => s + r.clicks, 0);
  const impressions = rows.reduce((s, r) => s + r.impressions, 0);
  const position = impressions ? rows.reduce((s, r) => s + r.position * r.impressions, 0) / impressions : 0;
  const busy = rows.filter((r) => r.impressions >= minImpressions)
    .sort((a, b) => b.impressions - a.impressions);
  return {
    totals: { rows: rows.length, clicks, impressions, ctr: ctr({ clicks, impressions }), position },
    top: [...rows].sort((a, b) => b.clicks - a.clicks).slice(0, 10),
    lowCtr: busy.filter((r) => r.position <= 10 && ctr(r) < lowCtr).slice(0, 10),
    nearPageOne: busy.filter((r) => r.position > 10 && r.position <= 20).slice(0, 10),
  };
}

function toMarkdown(s) {
  const table = (title, rows) => [`## ${title}`, '',
    ...(rows.length ? ['| Item | Clicks | Impressions | CTR | Position |', '|---|---:|---:|---:|---:|',
      ...rows.map((r) => `| ${r.name.replace(/\|/g, '\\|')} | ${r.clicks} | ${r.impressions} | ${(ctr(r) * 100).toFixed(1)}% | ${r.position.toFixed(1)} |`)]
      : ['None found.']), ''];
  const t = s.totals;
  return ['# Search Console report', '',
    `- Rows: ${t.rows}`, `- Clicks: ${t.clicks}`, `- Impressions: ${t.impressions}`,
    `- CTR: ${(t.ctr * 100).toFixed(1)}%`, `- Average position (weighted): ${t.position.toFixed(1)}`, '',
    'Totals cover only the rows in the export, so they can be lower than Search Console shows.', '',
    ...table('Top by clicks', s.top),
    ...table('On page one with low CTR: improve titles and descriptions', s.lowCtr),
    ...table('Positions 11 to 20: improve content and internal links', s.nearPageOne),
  ].join('\n');
}

module.exports = { parseCsv, load, summarize, toMarkdown };
if (require.main === module) {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node report.js Queries.csv > report.md');
    process.exit(1);
  }
  try {
    console.log(toMarkdown(summarize(load(fs.readFileSync(file, 'utf8')))));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}
