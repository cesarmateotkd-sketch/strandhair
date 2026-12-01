# Third-party skills in this repo

Added Dec 1, 2026. These are copies, not live installs, so they only change when someone updates them here.

## Marketing skills (Corey Haines)
- Source: https://github.com/coreyhaines31/marketingskills (commit 2bf95ed), MIT licence.
- Copied: link-building, public-relations, lead-magnets, popups, ai-seo. Their evals folders were left out.
- These skills read `.claude/product-marketing.md` for context (added Dec 1, 2026; update its numbers with the Monday cycle).
- Strand rule that overrides link-building: unpaid links only. Ignore its paid guest-post marketplaces.

## Claude SEO (Agrici Daniel)
- Source: https://github.com/AgriciDaniel/claude-seo (commit b209a09, version 2.7.1), MIT licence (copy in `.claude/claude-seo/LICENSE`).
- Copied skills: seo, seo-audit, seo-technical, seo-content, seo-content-brief, seo-schema, seo-geo, seo-cluster, seo-page, seo-backlinks, seo-sitemap, seo-images, seo-agentic, seo-sxo.
- Copied agents (`.claude/agents/`): seo-technical, seo-content, seo-schema, seo-sitemap, seo-performance, seo-visual, seo-geo, seo-agentic, seo-cluster, seo-sxo, seo-backlinks.
- Runtime: `.claude/claude-seo/` (scripts, schema, data, requirements). Its plugin paths were rewritten to `$(git rev-parse --show-toplevel)/.claude/claude-seo/scripts/claude-seo` and `.claude/skills/`.
- Not copied: hooks (they only guard PostHog and DataForSEO), extensions (paid APIs), and the local, maps, e-commerce, Shopify, hreflang, image-gen, PostHog, DataForSEO, Bing, Google API, drift, flow, plan, programmatic and competitor-page parts.
- First use in a new cloud session: run `/seo setup` (installs its Python packages and Chromium into `.claude/claude-seo/.venv`, which git ignores), then `/seo audit https://hairtypequiz.hair`.

## Updating
Re-copy from the source repos at a newer commit, re-apply the path rewrite and the Strand install note in `.claude/skills/seo/SKILL.md`, and read the diff before committing.
