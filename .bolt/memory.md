# Project memory

## Product intent & audience

- Existing commercial flooring takeoff application (built with OpenAI Codex): measurement takeoffs from floor plans, PDF processing, OCR, AI integrations.
- Goal in this environment: run the existing app unchanged in Bolt live preview; no redesign or rebuild.

## Brand personality & voice

## Visual design & UX direction

## Decisions, constraints & rationale

- Project contains only the **compiled/minified build output** — no readable source, no original `package.json`. Do not treat as missing/broken.
- Minimal `package.json` added with **Vite as the only dependency** to launch live preview.
- Original Vite pass-through plugin was **insufficient**: Vite's built-in transform pipeline still processed the pre-built files and crashed on them, so the browser received raw/broken code ("user only sees code" issue).
- Fix: replaced the approach with **custom middleware that serves files directly from disk with zero Vite processing**. Verified with 11 resolution tests covering code modules, workers, PDF engine, OCR language data; includes path-traversal blocking.
- Config changes are validated via `vite build`/preview; dev servers can't be started directly in this environment. Bolt preview auto-restarts on config change.
- Constraint: absent source makes surgical changes hard; source reconstruction would be worthwhile if the app must evolve — not yet authorized.

## Open questions & assumptions

- Unverified: whether the disk-serving middleware fully fixes the preview — awaiting user confirmation after refresh.
- Assumption: serving the compiled bundle as-is preserves all functionality (measurement calc, PDF, OCR, AI); no click-through testing done.
- Unresolved: does the user want source reconstruction later for maintainable changes?