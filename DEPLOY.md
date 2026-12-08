# Deploying nodaysoffrecords.com

The site is hosted free on GitHub Pages. Every push to `main` runs the tests, builds the site and publishes it (see `.github/workflows/deploy.yml`).

## One-time setup (DayOff)

1. **Buy the domain** `nodaysoffrecords.com`, about $12 a year. Any registrar works. Cloudflare and Porkbun sell at cost.
2. **Add these DNS records** at the registrar:

| Type  | Name | Value                   |
|-------|------|-------------------------|
| A     | @    | 185.199.108.153         |
| A     | @    | 185.199.109.153         |
| A     | @    | 185.199.110.153         |
| A     | @    | 185.199.111.153         |
| CNAME | www  | `<your-github-username>`.github.io |

3. **On GitHub:** repo → Settings → Pages:
   - Source: **GitHub Actions**
   - Custom domain: `nodaysoffrecords.com`
   - Tick **Enforce HTTPS** once it's offered. The certificate can take up to an hour.

DNS changes can take a few hours to spread. Until the domain is connected, the `github.io` address shows a broken, unstyled page, because the site is built for the custom domain. That's expected. Connect the domain first.

The site also rebuilds itself **every night just after midnight Dallas time**, so a release flips to "Out now" and finished events move to "Past" without anyone pushing.
