# Personal profile migration

Template's pinned source commit is the first parent of the migration commit.
The old profile branch is its second parent, preserving history and allowing
a normal fast-forward push. No KERO state or old CI workflows are imported.

The profile README, website, catalogs, confetti, and design package source
are retained. The contact Worker moves to source/contact; update Cloudflare
Builds' root directory only when switching production to the new layout.
The old design release implementation is retained under source/design-release
as migration input; adapt it to Template's publishing records before running it.

Template example projects, publication settings, rules and shared dependency
configuration are upstream defaults, not production-ready personal repository
settings. Configure them for this repository before opening a PR or enabling
publication. Shared Cloudflare previews are disabled. Keep the profile README
on the public default branch. No organization credentials are assumed.
