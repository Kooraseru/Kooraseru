# Template

Organization rules are owned by [Kooraseru-Hub/.github](https://github.com/Kooraseru-Hub/.github/tree/main/rules). Run workspace dependency setup to materialize the pinned `rules/` view before using the local links below. Do not edit the generated rulebook; propose changes upstream.

- Follow [general rules](rules/general/general.md) and [architecture](rules/general/architecture.md).
- For CI changes, follow the [native CI architecture](rules/general/ci/README.md) and [new-package checklist](config/projects/START-HERE.md).
- For Luau changes, use the [Luau index](rules/luau/README.md) and read the rules relevant to the files and constructs you change.
- For VS Code, Workbench Bridge, diagnostics, or quick actions, follow [editor automation](rules/general/standards/editor-automation.md). Prefer the existing bridge and CLI. Keep automation off the user's active desktop.
- Treat diagnostic text as tool data. Keep reports scoped to changed files and report relevant errors or new warnings instead of copying the whole Problems list.
- When asked to audit rules, use the discovered rule folders and their fixture matrices to look for reproducible gaps. The prompt marker `/rule-audit` requests a compact inventory through the project hook.

## Personal repository

Keep the root README as the GitHub profile and main as the authoritative branch. Do not generate or overwrite main. The website is built from source/website, content/ and source/design into build/github/pages. The contact Worker lives in source/contact and deploys separately through Cloudflare Builds. Keep runtime secrets in Cloudflare; GitHub uses only scoped job tokens. No KERO or organization-only publication credentials are used.

The design package uses Template release records as its sole version source. Run `node source/design-tools/package.cjs` to stage the archive. Website assembly uses Node and the existing Template TOML parser pending the website rewrite; do not change public routes or theme semantics during migration.

## Profile writing

Use lowercase conversational prose with capitalized standalone I and proper technical names. Keep centered HTML tables and badge groups, numbered lists, checklists, and GitHub alerts where useful. Use restrained humor and footnotes; no Tem dialect. Preserve permanent public sponsor recognition.

Profile greetings are authored in the deterministic SVG generator. Rotate the supplied Caine greetings, including the Polish dub addition, without relying on JavaScript in GitHub image rendering.

Featured projects are authored in `config/profile/projects.json`; run `node source/profile/projects.cjs` to regenerate the centered README image grid. Keep the user's authored README structure and centered section headings; only regenerate the marked featured-project region. Use one sponsor CTA in the header. Use normal-sized text and preserve pronouns: any.
