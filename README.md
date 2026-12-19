# Phi Chi Theta at USF

The [chapter website](https://pct-zeta-rho.vercel.app/) runs on Vercel. The [Rush form](https://pct-zeta-rho.vercel.app/rush/interest) saves contact details in Neon. The recruitment team sends email separately.

## Start here

Use Node 22, npm and Python 3. Run these from the project root.

```sh
npm ci
npm run check
npm test
npm run dev
```

Open [the local site](http://127.0.0.1:8770/). Restart after editing the source files. The pages work locally without database access. For form testing, use a separate empty database as described in [the deployment guide](DEPLOYMENT.md).

## Where to edit

| Change | Source |
| --- | --- |
| Recruitment email on Rush, the form and privacy page | `site/chapter.json` |
| Social accounts and footer | `site/footer.html` |
| Main navigation and search previews | `scripts/build_site.py` |
| Home page | `v2/parts/01-hero` through `07-act`, including the associated styles and scripts |
| Employer logos and member statistics | `v2/parts/03-place.html` and `assets/logos/` |
| National chapter map | `assets/map/chapters.json` and `v2/chapter_map.py` |
| Officers, service, awards and history | `site/pages/about.html`, `site/about.css` and the About scripts |
| Rush eligibility, benefits and call to action | `site/pages/rush.html`, `site/rush.css`, `site/rush.js` |
| Interest form, privacy and shared interactions | `site/pages/interest.html`, `site/pages/privacy.html`, `site/site.js` |
| Signup processing and tables | `api/interest.js` and `database/001-interest-signups.sql` |

The build writes the public pages to `dist/`. It regenerates `v2/index.html` and `v2/site-frame.css` as intermediate files. Edit the sources in the table. The original repository also contains older GitHub Pages files at the root and a separate Pages publishing workflow. Those files have no role in the Vercel build.

## Each semester

1. Have recruitment check eligibility, the contact email and the six-event description. Publish dates only when approved.
2. Set the new `RUSH_SEASON` once in Vercel and redeploy. A returning student can sign up once per season. Renaming a season mid-cycle splits the contact list.
3. Have the board check current officers and confirm the reporting period for placement and GPA figures.
4. Test the phone menu, Rush details, form, map and footer. Check the live database health after publishing.

See [DEPLOYMENT.md](DEPLOYMENT.md) for ownership changes, database access and release steps.
