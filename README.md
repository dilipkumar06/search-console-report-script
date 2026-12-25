# search-console-report-script

Makes a short report from a Search Console CSV export. Runs locally, no API key.

Needs Node 18+.

In Search Console go to Performance, Export, Download CSV, unzip, then:

```bash
node report.js Queries.csv > report.md
```

`Pages.csv` works too. To try it: `node report.js sample/Queries.csv` (the sample numbers are made up).

The report shows totals, top 10 by clicks, page-one results with CTR under 2%, and results ranked below 10 up to 20. The last two lists need at least 100 impressions.

Tests: `node --test`
