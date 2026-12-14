# Siratim Portfolio Blog

Personal portfolio and MDX blog with tags, RSS, a sitemap, and dynamic social preview images.

## Local development

Use Node.js 22 LTS and pnpm 9.9.0.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## Validation and deployment

```bash
pnpm check
pnpm audit --prod
```

After `pnpm check` builds the site, run `pnpm start` and use `node scripts/smoke.mjs http://localhost:3000` in another terminal to check the production build.

GitHub Actions validates pull requests to `main` and deploys pushes to `main` to Azure Static Web Apps. The deploy job checks the public site after upload. `NEXT_PUBLIC_SITE_URL` sets the site's canonical origin and the production smoke check target.

### Check Azure compatibility before merging

To test a committed change against Azure, push it to the dedicated branch with `git push origin HEAD:refs/heads/azure-compat`. The same workflow builds and deploys it to the public `compat` preview, then runs the smoke check against Azure's preview URL. Review the Azure action logs for the detected Node and Next.js versions, and confirm the `/rss` and `/og` checks pass.

The site uses [Azure's hybrid Next.js preview](https://learn.microsoft.com/en-us/azure/static-web-apps/nextjs) for those two routes. Azure reads the requested Node version from `engines.node` in `package.json`.
