# Antigravity Skills Installed for the Mika Tools Redesign

Date: 2026-12-25. Installed into the **global Antigravity skills folder**
`~/.gemini/config/skills/` (the location Antigravity CLI/App/IDE share, per
https://antigravity.google/docs/skills/ and the CLI's built-in
`agy-customizations` guide). Only pure-markdown `SKILL.md` files were copied.
No scripts, hooks, binaries, MCP servers, or npm packages were installed or run.

## Installed (4)

| Skill | Source (exact) | Vetting result |
|---|---|---|
| `frontend-design` | https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md (+ its `LICENSE.txt`, Apache-2.0) | Read in full by research agent + grep re-check by coordinator. Pure design guidance: subject-grounded palette/typography, anti-template rules, plan→critique→build, quality floor (responsive, focus, reduced motion). No commands, no URLs, no exfiltration. Clean. |
| `web-design-guidelines` | https://raw.githubusercontent.com/vercel-labs/agent-skills/main/skills/web-design-guidelines/SKILL.md + `references/command.md` | Read in full. Bundled, pinned rules; `references/command.md` SHA-256 verified: `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234` (matches the hash declared in the skill). One maintainer-only "Updating the Guidelines" section contained `gh api`/`curl` instructions — **deleted before installing** so the agent never treats it as a task step. |
| `cro` | https://raw.githubusercontent.com/coreyhaines31/marketingskills/main/skills/cro/SKILL.md (MIT) | Read in full. Conversion framework only; no shell/network/install instructions. Its optional `references/` files were **not** installed (unvetted); SKILL.md is usable standalone. |
| `seo-audit` | https://raw.githubusercontent.com/coreyhaines31/marketingskills/c6ea12834be62bdc4180a1385f6455cde84ae60c/skills/seo-audit/SKILL.md (pinned commit, MIT) | Read in full at the pinned commit. Contains an explicit anti-prompt-injection guard for fetched pages. Current `main` was deliberately **not** used: it was restructured to reference external services and was not vetted. |

Coordinator re-check after download: `grep` for curl/wget/bash/npm install/
pip install/exfiltration/secrets/"ignore previous instructions" across all
installed files — only hits were (a) seo-audit prose noting curl can't detect
JS-injected schema, and (b) the Vercel updating section that was stripped.

## Considered and rejected

- `nextlevelbuilder/ui-ux-pro-max-skill` (~160k stars): requires executing
  bundled Python over ~3 MB CSV data + an npm CLI. Not pure markdown → excluded
  under the security rules, popularity notwithstanding.
- `Kaivian/ui-ux-agent-skills`: ships an MCP server, lifecycle hooks, and
  executable `.mjs` scripts → excluded.
- `sickn33/agentic-awesome-skills` (3,925+ aggregated skills): discovery index
  only; bulk install rejected (mixed provenance/licenses; maintainers state
  validation checks structure, not safety). The curated picks above cover the
  same ground from primary sources.
- `wwewtech/anti-slop-design`: content vetted clean, but 6-star repo, ~711
  lines (preload-truncation risk), persona/autonomy pressure language, heavy
  overlap with Anthropic `frontend-design` → not installed.
- `agent-nau/Antigravity-UX-Engine-Skills`, `krishnakanthb13/antigravity_global_skills`:
  negligible track record and install paths contradicting official docs
  (legacy/nested locations the CLI does not scan) → skipped.

## How they are used in this project

Every Antigravity build step (`agy --model gemini-helium-medium`) is prompted
to apply: `frontend-design` (visual direction/anti-template), 
`web-design-guidelines` (accessibility/UX audit rules), `cro` (homepage
conversion structure), and `seo-audit` (only for SEO-safety checks of the
prerender/meta surface). Skills are referenced by name in each step prompt;
see REDESIGN-REPORT.md for the per-step prompt log.

Discovery verified 2026-12-25: `agy --model gemini-helium-medium -p "...list
these skills if present..."` returned all four names
(frontend-design, web-design-guidelines, cro, seo-audit).

## Unslop (2026-12-25) — read, NOT installed
Source: https://github.com/heydamir/unslop (CC BY 4.0, Damir Sokolovsky).
SKILL.md + references/signs.md read as plain text only. Not installed into
~/.gemini/config/skills/: the cloned content failed this environment's
execution-risk check (copying/installing prohibited), and the repo bundles
executable scripts (snapshot/story) that we do not run. Its documented
principles were applied manually via Antigravity prompts instead.
See UNSLOP-AUDIT.md. Existing skills unchanged: frontend-design,
web-design-guidelines, cro, seo-audit.

## Five design tools (user-directed 2026-12-25)
Master note: ~/workspace/design-tools/README.md (when-to-use matrix).
- unslop skill: ~/.gemini/config/skills/unslop/SKILL.md — locally authored
  summary (CC BY 4.0 credit to Damir Sokolovsky); upstream files not copied
  (execution-risk check) and its scripts never run. Primary method for
  Mika polish branch unslop/polish-v3.
- hallmark skill: ~/.gemini/config/skills/hallmark/SKILL.md — locally
  authored summary (MIT, Together AI/Nutlope); upstream SKILL.md read via
  API as text, scripts (theme/sloplint/capture) never run. New sites;
  cross-check only for Mika, with dot/middot waiver recorded in audit.
- astryx-reference skill + sparse reference clone
  ~/workspace/design-tools/astryx (MIT, Meta; React 19+StyleX — reference
  only, not a Mika dependency; clone read-only, not built).
- hairline-reference skill + reference clone
  ~/workspace/design-tools/hairline (MIT; read-only, not built; skipped
  for Mika with reason in UNSLOP-REPORT.md).
- 21st-components skill: rules only (free ~2 copies/day, per-component
  license check, reimplement over copy, no key/MCP). Not used for Mika.
