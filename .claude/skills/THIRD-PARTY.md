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

## Watch (Bradley Bonanno)
- Source: https://github.com/bradautomates/claude-video (commit 03ceb42, version 0.3.2), folder `skills/watch`, MIT licence (copy in `.claude/skills/watch/LICENSE`). Added Dec 2, 2026.
- Lets Claude watch a YouTube or TikTok video (yt-dlp download, then the Gemini API). Needs `pip install -U yt-dlp` and ffmpeg in each new session.
- Engine: Gemini, with `GEMINI_API_KEY` from the GigUp environment. Set `WATCH_GEMINI_MODEL=gemini-3.5-flash-lite`: it's the only model this key can use right now (the skill defaults to gemini-3.7-flash).
- Where data goes, checked Dec 2: the video site (via yt-dlp) and Google's Gemini API (generativelanguage.googleapis.com). Gemini's free tier may use inputs to improve Google's products. Also in the code, only if used: `whisper.py` sends audio to Groq or OpenAI when `GROQ_API_KEY` or `OPENAI_API_KEY` is set (neither is); `setup.py --install-whisperx` downloads uv (astral.sh), PyTorch and WhisperX. Strand uses neither; stick to the Gemini engine.
- The skill looks for keys in the environment, then `~/.config/watch/.env`, then a `.env` in the working directory. `.env` files are gitignored here; never put the key in the repo.
