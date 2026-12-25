# Unslop audit — Mika Tools (preview branch `unslop/polish-v3`)

Method: Unslop by Damir Sokolovsky (@heydamir), CC BY 4.0 —
https://github.com/heydamir/unslop. Its SKILL.md + signs reference were read
as plain text for this audit. The skill files were **not installed**: the
cloned content failed this environment's execution-risk check, which forbids
copying/installing it into config directories, and the skill also bundles
executable scripts we would never run. Instead its documented principles
(quiet chrome, one accent used rarely, no sparkle badges/gradient text,
sentence-case labels, weights ≤600, icons in text-role color, counts as
quiet mono text, radius by size, no hover-scale/transition-all) are applied
manually via Antigravity prompts. Credit kept here per CC BY 4.0.

## Direction (5 lines)
- **Product.** 600 free everyday tools that run entirely in the visitor's
  browser, for anyone who needs a file or text task done without uploading it.
- **Character.** Exact, calm, a little playful (the mascot carries the play).
- **World.** A well-kept workbench: paper labels, hairline rules, one tool
  within reach. Neutrals stay near-grey; color lives in small category marks.
- **Moments.** The user-requested giant gradient "Mika Tools" footer
  wordmark (keep — it is the one bright element), and the search box as the
  single working surface of the hero.
- **Signature.** Ctrl K keycaps + quiet mono counts ("73 tools") everywhere,
  and the plain privacy line at point of use.

Verdict: **light slop.** The v2 redesign already removed gradients/glows/fake
proof. What remains is chrome decoration competing with the content.

## Findings (severity, fix)
1. **High — Sparkle pill badge above hero headline** ("✦ 600 free tools ·
   No sign-up · No uploads", Home.tsx:242). The canonical AI badge.
   Fix: delete pill; the subhead + stats already say it. Keep one quiet
   mono line only if space needs anchoring — prefer none.
2. **High — Violet headline line + violet "Tools" in wordmark.** Saturated
   accent as decoration in two places before any action.
   Fix: headline fully ink, weight 600, drop trailing period; wordmark
   solid ink (mascot keeps brand color). Accent reserved for links/focus/
   primary action.
3. **High — Rainbow category system.** 11 hues across icon tiles, "View all"
   links, tool-card eyebrows, footer dots. Every element highlighted =
   nothing stands out. Fix: neutral icon tile (surface step + hairline),
   icon in secondary ink, category color reduced to one small dot;
   "View all" ink with arrow, accent on hover only; eyebrows sentence
   case, muted, with dot.
4. **Medium — Uppercase tracked labels everywhere** (stats, section
   eyebrows, footer headings, mega-menu, tool shell, form labels).
   Fix: sentence case, normal tracking, weight 500–600, muted.
5. **Medium — Pill-everything.** Popular chips (orphan wrap "Age
   Calculator"), count pills, tool meta pills, green privacy pill.
   Fix: popular = inline text links with separators; counts = quiet mono
   text; tool meta = dot-separated text; privacy strip = hairline panel,
   shield icon in privacy green only (semantic).
6. **Medium — Colored trust icons** (green shield, orange zap, blue
   wifi-off in one row). Fix: all secondary ink; meaning is in the words.
7. **Medium — Type weight 800 headings/numbers.** Fix: 600 max, hierarchy
   from size/color; stats tabular-nums.
8. **Low — "Buy me a coffee" amber pill** competes with search in header.
   Fix: quiet outline/text button in neutral; keep link + label.
9. **Low — Hover scale on mega-menu icon tiles** (Layout.tsx:201) and any
   transition-all. Fix: surface-step hover, named transitions.
10. **Low — Copy tells:** "The essentials people open every day" (unverifiable),
    "pick one and start instantly", trailing periods on headlines/labels.
    Fix: concrete, checkable copy ("Eight tools people reach for most" →
    actually say "Most-used tools" only if data supports; else "Start with
    these"), no hype, no trailing periods on short strings.
11. **Low — Uniform large radius + soft shadow on every card.** Fix: cards
    radius 14, controls 10, shadow only on hover/raised; hairline borders
    carry separation.

## Already good — do not regress
Neutral ink surfaces, self-hosted Inter, honest stats (600/11/100%/$0),
no fake testimonials/logos, live ranked search + Ctrl K, AA accents,
light+dark, 390px no-overflow, prerender/SEO counts, privacy honesty,
giant footer wordmark (user-requested moment), mascot logo.

## Fix order (small Antigravity steps)
1. Hero: badge, headline, popular links, trust icons, stats labels.
2. Category cards + ToolCard eyebrow/counts (rainbow → dot system).
3. Header/footer/mega-menu labels, wordmark, coffee button, hover scale.
4. Tool shell + category page eyebrows/meta/privacy strip; section
   eyebrows + copy tells on Home.
5. CSS tokens: radius/shadow/label class; final sweep grep.
