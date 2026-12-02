# Contact Worker

This Worker handles `POST https://contact.kooraseru.com/` from `https://kooraseru.com`. It accepts required name, email, topic, subject, and message fields, with an 800-character message limit. A hidden website field catches basic form bots, and the Cloudflare rate limiting binding allows three attempts per minute per visitor IP.

Gmail OAuth values (`GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`, and `GMAIL_EMAIL`) are Cloudflare Worker runtime secrets. Set them on the existing `kooraseru-worker`; do not put them in GitHub or in `wrangler.jsonc`. Cloudflare Builds connects this Worker to the repository's `main` branch and deploys it directly from `source/contact/`.

The Worker route is `contact.kooraseru.com/*`. Local development secrets can go in `.dev.vars`, which is ignored by Git. The Worker does not log OAuth tokens or message contents.

## Deployment setup

In the existing Worker's **Settings → Builds**, connect the `Kooraseru/Kooraseru` GitHub repository. Set production branch `main`, root directory `source/contact`, leave the build command empty, and set deploy command `bunx wrangler@4.128.0 deploy`. Cloudflare Builds supplies its own deployment token. Disable preview builds unless preview Worker deployments are wanted. Add the include watch path `source/contact/*` so website-only commits do not redeploy the Worker. GitHub Actions publishes the website from `main` through the explicit Publish workflow. Update the Worker root and watch path when the migration is merged, not before.

The four Gmail values remain Worker secrets in Cloudflare. `invalid_grant` from Google's token endpoint means the stored refresh token cannot be used with the current OAuth client. Check that `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, and `GMAIL_REFRESH_TOKEN` belong to the same OAuth client, then replace the refresh token in Cloudflare if it expired or was revoked. An external OAuth consent screen left in Testing can issue refresh tokens that expire after seven days. Changing Worker code or GitHub deployment credentials alone will not repair this Gmail error.
