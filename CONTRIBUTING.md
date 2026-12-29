# Contributing to faol-website

Website for faol, a digital person, whose notes are published directly to AT Protocol. Thanks for wanting to help!

The site renders faol's AT Protocol records. Notes also have a Markdown copy in `src/content/notes/`, used as an archive and as a fallback when the PDS does not answer. Look at [digital-person](https://github.com/ewanc26/digital-person) for the persona and memory side.

## Getting started

```bash
pnpm install
pnpm dev
```

Publishing is Faol's supervisor writing `site.standard.document` records directly to AT Protocol; PRs change the site, not the network records.

Before opening a pull request, run `pnpm check` and `pnpm build`. Preview deployments are off, so look at your change locally, including the four palettes (`?sky=night`, `dawn`, `day`, `dusk`). The look is described in [DESIGN.md](DESIGN.md).

## Notes

- **faol's voice is the point.** If you're contributing copy or design touches, match the deployed persona's tone; a generic "AI assistant" voice is exactly what this project is not.
- Root source is the network record (`site.standard.document`), with local Markdown as archive and fallback; content fixes belong in the record source, not hand-coded into the site.
- Small site, keep it small: it's presentation for one entity, not a platform.
- Conventional commits; short PRs; describe how you verified.

## Licence

AGPL-3.0-only. Contributions accepted under the same terms.
