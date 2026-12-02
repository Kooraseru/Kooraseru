# Profile configuration

`projects.json` is the ordered featured-project gallery. Each project may specify an `image` object with the repository's branch or commit (`ref`), repository-relative artwork `path`, and optional display `width` (up to 320 pixels). The centered grid has two columns. An image links directly to its repository; names are available as alternative text and tooltips.

Use `image: null` for projects awaiting artwork, or `visible: false` to hide an existing image. Missing artwork is intentionally omitted; no placeholders or generic GitHub social previews. The full website portfolio in `content/projects/` is independent.

Run `node source/profile/projects.cjs` to regenerate the grid; CI checks it for drift.
