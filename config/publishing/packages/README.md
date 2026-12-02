# Package records

`config/publishing/packages/settings.toml` owns shared GitHub Packages publication policy. Each direct folder
under `config/publishing/packages/` is discovered as a separate package; its folder name is its
identity. No central package list is maintained.

Each folder requires:

- `package.toml`: existing build/package files and optional registry metadata.
- `description.md`: the package's own description, copied into staged output as
  `README.md` so GitHub's package views can render it.

Use `README.md` at a directory level to explain that directory's contents and
conventions. A package record's description belongs in `description.md`.

For example, copy this shape and fill it with a library you actually build:

```text
my-library/
  package.toml
  description.md
```

```toml
# my-library/package.toml
files = ["build/artifacts/MyLibrary.1.0.0.nupkg"]
format = "nuget"
version = "1.0.0"
repository = "your-account/your-repository"
# repository may instead name an explicit alias in config/targets.toml.
```

The files must already exist; staging never transforms a binary into a registry
package. Different folders can describe different formats and repositories.
Missing format/version/repository skips registry publication. A configured format requires a validated registry adapter. There are no fake
npm, NuGet, Maven, RubyGems, or OCI implementations.

## Personal design package

The `design` record stages `build/artifacts/design/design.tgz`, produced by `node source/design-tools/package.cjs`. The version and changelog come exclusively from `releases/`. Publication uses the explicit `design` target of Publish and the built-in GitHub token with package write permission. The adapter skips existing versions, fails on unexpected registry errors, and checks archive integrity before uploading. No version is duplicated in the package record.

The historical package must not be republished from a different commit. New records use the current source and receive a new version.
