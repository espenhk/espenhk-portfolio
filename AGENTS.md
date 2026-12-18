# AGENTS.md

How this repo fits with the other espenhk repos (github.io index, Pages sites, design systems): [ARCHITECTURE.md](https://github.com/espenhk/espenhk.github.io/blob/main/ARCHITECTURE.md).

- Homepage content comes from the CMS document (`cms_documents` row `published`), normalized through `src/cms/resolve.ts`; static `src/data/*` files are only defaults/fallback — so the site still renders if the backend is empty or down.
- Each homepage section type is registered in `src/cms/types.ts`, `src/cms/defaults.ts`, `src/cms/SectionRenderer.tsx` and `src/pages/admin/editors.tsx`; add new types in all four — keeps editor and renderer in sync.
- The CMS is one JSON document (draft + published) plus revisions — keeps content portable via JSON export/import and avoids lock-in.
- Editor access is enforced by RLS via `public.has_role(auth.uid(), 'admin')`; never gate on client state — client checks are UI only.
- `/admin` must never be linked or mentioned from public pages, sitemap or robots.txt — it stays hidden, discoverable only by URL.

## Design system

- All colours, fonts, spacing, radii and shadows come from `src/design-system/starfleet/tokens.json`, a verbatim copy of the Claude Design system «Starfleet» (https://claude.ai/artifact/FA1pGo3SvMXS6nvMmRqpa9) — one source of truth, so the site and the design system cannot drift apart.
- Never hand-edit `tokens.json`, `tokens.css` or `design-sync.json`; change the design system and pull it in with the design-sync skill (design system → this repo: `--target src/design-system/starfleet --css --test-dir src/test`) — `src/test/test_starfleet_tokens.py` (`bun run tokens:test`) fails on stale or hand-edited output and on contrast failures. Publishing through Lovable stays a manual step after the merge.
- Code uses `var(--token)` (via `useTheme().palette` or the theme object) and never colour literals; the test scans all of `src/` and fails on hex, colour functions, named colours and Tailwind palette classes (`text-white`, `bg-red-500`) outside its allowlist — Lovable tends to write those, and Tailwind's default palette is still enabled for the shadcn primitives.
- Text, icons and control borders use the `-ink` tokens (`--accent-ink`, `--secondary-ink`, …); `accent`/`secondary`/`tertiary`/`highlight` are surfaces only — the flat colours fail WCAG contrast as text in light mode.
- Text on an accent button uses `--on-accent`, nav items `--nav-ink` — these are the contrast-checked pairs from the design system.
- Starfleet flourishes (rails, starfield, orange glow, stardate, deep-space gradients) render only when `palette.flourish` (Starfleet + dark); other themes take values from their own `Theme` object — keeps the alternative themes from inheriting Starfleet's look.
- Light/dark switch via `data-theme` on `<html>` (set by `ThemeContext`, plus `.dark` for shadcn); use `resolved.ts` (resolves `tokens.json` at runtime) only where CSS variables cannot work (framer-motion colour targets, SVG fill attributes, the browser's `theme-color`).
- The CMS stores design colours as token names (`"tertiary"`, see `src/design-system/categoryColors.ts`) and resolves them at render time; `normalizeDoc` maps old stored hex values to names — so design-system changes reach published content without re-saving it.
- CI (`.github/workflows/ci.yml`) runs lint, `bun run typecheck` (TypeScript `strict`), build, tests and the design-sync drift test (`bun run tokens:test`: verbatim `tokens.json`, `tokens.css` regeneration, WCAG contrast) on every PR and push to `main` — Lovable commits straight to `main` untested, so CI is what notices when its changes break the rules.
- Install with `./scripts/install-deps.sh`, never by committing a rewritten `bun.lock` — the lockfile belongs to Lovable and points at its private npm cache.
- Never run the built-in Claude Code `/design-sync` (component library → Claude Design) for Starfleet — it goes code → design system and would lock the system read-only; the personal design-sync skill (design system → tokens in this repo) is the one to use. Flow: design system → tokens → GitHub → Lovable.

## Current role

- The current employer and title come from the newest entry in `src/data/experience.ts` via `src/data/currentRole.ts`; taglines, Helmet metadata and `index.html` (filled at build time by the `current-role-html` plugin in `vite.config.ts`) read it from there. `README.md` and `public/llms.txt` are static, so update them by hand when the role changes (a test checks they name the company). The published CMS document is not covered: Helmet metadata follows its first job, but the hero tagline text and any other stored copy are edited in `/admin` — keeps crawler-visible text from drifting from the timeline.
