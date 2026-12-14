# Project memory

## Product intent & audience

- Existing commercial flooring takeoff application (built with OpenAI Codex): measurement takeoffs from floor plans, PDF processing, automatic recognition (OCR), AI integrations.
- Goal in this environment: run the existing app unchanged in Bolt live preview; no redesign or rebuild.

## Brand personality & voice

- Not yet inferred; existing app's UI/branding is prebuilt and untouched.

## Visual design & UX direction

- No design direction established yet; user explicitly deferred redesign work.
- Any future UI changes should be surgical against the compiled bundle (or rebuilt source), not a fresh design.

## Decisions, constraints & rationale

- The project contains only the **compiled/minified build output** — no readable source, no original `package.json`. Do not treat this as missing/broken.
- Added a minimal `package.json` with **Vite as the only dependency** so Bolt's live preview can launch the app.
- Added a Vite config with a **pass-through plugin** so pre-built files (12 code modules, workers, PDF engine, OCR language data, sample plan) are served as-is — Vite must not transform, inject, or re-process the bundle (initial build attempt re-processed the built output and was corrected).
- All bundle-referenced assets verified present; config verified valid via production build (dev servers can't be started directly in this environment — validate via `vite build`/preview instead).
- Constraint: because source is absent, future feature/design changes are hard to make surgically; rebuilding readable source would be worthwhile if the app needs to evolve — but user has not authorized that yet.

## Open questions & assumptions

- Assumption: serving the compiled bundle as-is preserves all functionality (measurement calc, PDF, OCR, AI) — unverified in a live browser; no click-through testing done.
- Unknown: whether Vite's dev server HTML handling fully avoids interfering with the app entry (passthrough plugin assumed sufficient).
- Unresolved: does the user want source reconstruction later to enable maintainable changes?
- `.bolt/prompt` contains authoritative user instructions not yet provided; reference them when available.