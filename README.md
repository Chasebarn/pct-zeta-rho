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
| Interest form, privacy and shared interactions | `site/interest-panel.html`, `site/pages/interest.html`, `site/pages/privacy.html`, `site/site.js` |
| Signup processing and tables | `api/interest.js` and `database/001-interest-signups.sql` |

The build writes the public pages to `dist/`. It regenerates `v2/index.html` and `v2/site-frame.css` as intermediate files. Edit the sources in the table. The original repository also contains older GitHub Pages files at the root and a separate Pages publishing workflow. Those files have no role in the Vercel build.

## Checking Rush copy

| Topic | What the chapter has published |
| --- | --- |
| Participation | The [recruitment overview](https://sites.google.com/view/pct-zeta-rho/rush) describes six events, all class years and no previous experience. The chapter specified undergraduate students for this site. |
| Recruitment | The [Rush FAQ](https://sites.google.com/view/pctusf/rush/faq) covers eligible majors and minors and participation in social Greek life. Keep selection details internal. The public form is for event updates. |
| Events | The [chapter’s previous Rush overview](https://sites.google.com/view/pctusf/rush/overview) lists all six Fall 2026 events. Keep the guide explicitly historical until the next cycle is confirmed. The photos illustrate chapter activities. The Match Day and Fast Pass prompts are preparation tips. Keep internal details of the last event private. |
| Attire and conflicts | [Rush tips](https://sites.google.com/view/pctusf/rush/tips) gives both dress codes and asks students to report conflicts. Confirm dates and event-specific attire against the [newest schedule](https://sites.google.com/view/pctusf/rush/overview) before posting. |
| Examples | [Chapter programs](https://sites.google.com/view/pctusf/about_1/zeta-rho-chapter), [service results](https://sites.google.com/view/pct-zeta-rho/philanthropy), [chapter awards](https://sites.google.com/view/pctusf/about_1/chapter-awards) and the [chapter’s 2025 Fall Summit post](https://www.linkedin.com/company/usfphichitheta/) support the examples. The fundraising total covers the whole chapter. |

The chapter’s LinkedIn profile mentions a 3.0 GPA. The Rush FAQ does not specify when it applies. Check with recruitment before listing a cutoff, fees or mandatory attendance.

## Each semester

1. Have recruitment check eligibility, the contact email and the six-event description. Publish dates only when approved.
2. Set the new `RUSH_SEASON` in Vercel using the term and year (for example, `spring-2027`) and redeploy. The year sets the earliest optional graduation year on the form. A returning student can sign up once per season. Renaming a season mid-cycle splits the contact list.
3. Have the board check current officers and confirm the reporting period for placement and GPA figures.
4. Test the phone menu, Rush details, form, map and footer. Check the live database health after publishing.

See [DEPLOYMENT.md](DEPLOYMENT.md) for ownership changes, database access and release steps.
