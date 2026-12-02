#!/usr/bin/env bash
set -euo pipefail

main() {
  cd "$(git rev-parse --show-toplevel)"
  [[ "$(git branch --show-current)" == rework/template ]] || {
    echo "Run only on rework/template." >&2; return 1;
  }
  [[ -z "$(git status --porcelain)" ]] || {
    echo "Commit or stash your local changes first." >&2; return 1;
  }

  local upstream=a0d6ef4afc0f0451f13723f15c7d027bae3f3178
  local previous
  previous="$(git rev-parse HEAD)"
  git fetch --no-tags https://github.com/Kooraseru-Hub/Template.git refs/heads/source
  git cat-file -e "$upstream^{commit}"
  git merge-base --is-ancestor "$upstream" FETCH_HEAD

  local index
  index="$(mktemp)"
  rm -f "$index"
  trap 'rm -f "$index"' RETURN

  GIT_INDEX_FILE="$index" git read-tree "$upstream"

  overlay() {
    local from="$1" to="$2" entry meta path
    while IFS= read -r -d '' entry; do
      meta="${entry%%$'\t'*}"
      path="${entry#*$'\t'}"
      printf '%s\t%s\0' "$meta" "$to${path#"$from"}"
    done < <(git ls-tree -r -z "$previous" -- "$from") |
      GIT_INDEX_FILE="$index" git update-index -z --index-info
  }

  # Bring over product content, not the old project infrastructure.
  overlay README.md README.md
  overlay LICENSE LICENSE
  overlay .github/FUNDING.yml .github/FUNDING.yml
  overlay content/images/ content/images/
  overlay content/projects/ content/projects/
  overlay content/i18n/ content/i18n/
  overlay source/profile/ source/profile/
  overlay source/website/ source/website/
  overlay src/email-system/cloudflare/ source/contact/
  overlay design/ design/
  overlay releases/ source/design-release/

  # Preserve the upstream tree and disable shared preview deployment until
  # this personal repository has a deliberately configured publication target.
  local path=config/targets.toml file
  file="$(git show "$upstream:$path" | sed 's/^enabled = true$/enabled = false/')"
  local blob
  blob="$(printf '%s\n' "$file" | git hash-object -w --stdin)"
  GIT_INDEX_FILE="$index" git update-index --add --cacheinfo "100644,$blob,$path"

  # This is a migration scaffold, not an enabled production configuration.
  path=config/migration.md
  blob="$(cat <<'EOF' | git hash-object -w --stdin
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
EOF
)"
  GIT_INDEX_FILE="$index" git update-index --add --cacheinfo "100644,$blob,$path"

  local tree commit
  tree="$(GIT_INDEX_FILE="$index" git write-tree)"
  if git ls-tree -r --name-only "$tree" | grep -qE '^\.kero(/|$)'; then
    echo "Unexpected KERO state in migration tree" >&2; return 1
  fi
  commit="$(git commit-tree "$tree" -p "$upstream" -p "$previous" -m "Start personal repository migration from pinned Template")"
  git merge --ff-only "$commit"
  echo "Template-based migration created: $commit"
  echo "Review the changes, then git push origin rework/template."
}

main "$@"
