# search-console-report-script

Makes a short report from a Search Console CSV export. Runs locally, no API key.

Need this done for you? [Message me on LinkedIn](https://www.linkedin.com/in/dilipkumar06/).

Needs Node 18+.

In Search Console go to Performance, Export, Download CSV, unzip, then:

```bash
node report.js Queries.csv > report.md
```

`Pages.csv` works too. To try it: `node report.js sample/Queries.csv` (the sample numbers are made up).

The report shows totals, top 10 by clicks, page-one results with CTR under 2%, and results ranked below 10 up to 20. The last two lists need at least 100 impressions.

Tests: `node --test`

## Need help?

**Free:** stuck using this tool? [Open an issue](https://github.com/dilipkumar06/search-console-report-script/issues) and describe what happened. I'll help you there.

**Done for you:** Not sure what your Search Console data means? I can review it and give you an action plan. I've worked in SEO since 2020. [Message me on LinkedIn](https://www.linkedin.com/in/dilipkumar06/) with your website address, and I'll suggest a package and quote.
