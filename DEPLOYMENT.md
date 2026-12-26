# Chapter website handoff

## What moves

| Service | Responsibility | After handoff |
| --- | --- | --- |
| GitHub | Source and release history | Chapter organization with two officers as owners |
| Vercel | Live pages, signup API and deployment settings | Chapter-controlled project with a designated maintainer |
| Neon | Recruitment contact records | IT chair with approved access to the chapter project |
| Registrar | Domain, renewal and DNS | Officer responsible for renewals and recovery |
| Recruitment inbox | Sending schedules and responding to corrections | IT chair and a named backup |

Give each officer their own account. Record the office responsible for recovery and renewal in the chapter’s private records. Keep personal passwords, keys and student lists out of the repository.

## Before starting the transfer

The incoming IT chair can edit the source package immediately. It contains no student records or account access. The chapter owns a domain and still needs to designate its hosting and database accounts. Confirm the domain spelling, administrator and backup with the board. Use the existing domain once control is verified.

## Moving the existing site

1. Use the clean source package to initialize a chapter-owned GitHub repository. Retain attribution for the original contributors. Keep the old site available until the new address works. [GitHub’s transfer rules](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) explain what happens to a repository and its Pages site when ownership changes.
2. Agree on the authorized recipients for production data before moving hosting. The Vercel settings include access to Neon. Verify the destination account and send any claim links privately. [Vercel’s transfer guide](https://vercel.com/docs/projects/transferring-projects) covers both the dashboard transfer for members of the destination team and the cross-account claim process. The project must end up in the chapter’s workspace. Check the target plan and billing first. [Vercel Hobby](https://vercel.com/docs/accounts) has one team member.
3. In Neon, check the project’s organization type and integrations. For a direct Neon project, use Settings → General → Transfer project. Choose the chapter organization or create a private claim link for its authorized administrator. Check plan limits and handle integrations per [Neon’s transfer guide](https://neon.com/docs/manage/orgs-project-transfer). Stop if the organization is Vercel-managed and follow the [managed integration guide](https://neon.com/docs/guides/vercel-managed-integration) instead.
4. Check the four production settings below. The new owner should create replacement database credentials and a fresh rate-limit secret. Update Vercel, redeploy, check the form and only then revoke superseded credentials and remove outgoing access. Verify team memberships, project collaborators and local copies. Never put old production settings in a preview.
5. Connect the chapter repository under Vercel → Project Settings → Git. Select the branch containing this version. Review a preview before enabling production changes. The current project was deployed manually, so a GitHub push by itself does not publish until connected.
6. Add the verified domain and its www variant under Vercel Domains. Use the [records Vercel shows](https://vercel.com/docs/domains/set-up-custom-domain). Save the old records first. Preserve mail and verification records. Choose one preferred address and redirect the other. Set SITE_URL, redeploy, test both addresses with HTTPS, then change social profiles, QR codes and old form links. Keep a record of the prior working deployment and DNS settings until cutover is confirmed.

## Production settings

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Server-only Neon connection to the chapter database |
| `RATE_LIMIT_SECRET` | Server-only random value for request limits |
| `RUSH_SEASON` | Recruitment cycle such as `spring-2027` |
| `SITE_URL` | Public origin, including https, for sharing, canonical URLs and sitemap |

If setting up from scratch, use a separate empty database. Put test values in ignored `.env.local` and run `npm run db:migrate`. A transfer of an existing working database needs no new tables. Keep test data separate from real signups.

## Signups and email

The form sends a request to `/api/interest`. The authorized IT chair can find the list in Neon Console → project → production branch → Tables → public → interest_signups. Filter by season and use only the necessary contact fields. Students consent to recruitment updates. Handle removal requests before sending. No automatic mailing or forwarding to an owner’s personal email is configured.

## Release and recovery

Run `npm ci`, `npm run check` and `npm test`. For a manual release, confirm the linked team and project in the Vercel CLI, then use `vercel deploy` for preview or `vercel deploy --prod` to publish. Use a separate test database in preview before testing a real save. Submit one synthetic email twice and verify one row for the test season. Production `/api/health` should return `{"ready":true}` and checks only that the table is reachable. Check the site on a phone and desktop. If a release fails, restore the previous working deployment and verify its configured database access before redirecting traffic.
