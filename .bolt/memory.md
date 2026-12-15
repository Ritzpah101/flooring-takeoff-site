# Project memory

## Product intent & audience

- Existing commercial flooring takeoff application (built with OpenAI Codex): measurement takeoffs from floor plans, PDF processing, OCR, AI integrations.
- Goal in this environment: run the existing app unchanged in Bolt live preview; no redesign or rebuild.

## Brand personality & voice

## Visual design & UX direction

- Room detection results render as overlay labels on the plan; the generic label "ROOM DRAFT" marks local pending drafts (not AI-detected or OCR-read room names).
- Small blue shapes in the plan view indicate detected room candidates; small false positives suggest the min-area/false-positive filters may be too permissive in practice.

## Decisions, constraints & rationale

- Project contains only the **compiled/minified build output** — no readable source, no original `package.json`. App files may be **regenerated between turns** (new module versions observed); always re-verify disk state before diagnosing.
- Minimal `package.json` added with **Vite as the only dependency** to launch live preview.
- Root cause of "only code" preview issue: Bolt's preview Vite server runs its built-in transform pipeline on the pre-built files before any custom Vite middleware can intercept them; the processor crashes and the browser receives raw/broken code.
- **Fix (v2, supersedes earlier Vite middleware approach): removed Vite from the serving path entirely.** `npm run dev` now starts a plain file server that serves files directly from disk, byte-exact, with no transform step. Vite is still installed and configured to serve raw if Bolt's fallback launcher invokes it instead.
- File server verified end-to-end: all file types served byte-exact (code modules, styles, workers, PDF engine, OCR language data, sample plans); path-traversal blocking in place.
- Config/server changes validated by starting the server programmatically; Bolt preview auto-restarts on config change; user must hard-refresh the preview.
- Constraint: absent source makes surgical changes hard; source reconstruction would be worthwhile if the app must evolve — not yet authorized.

## Open questions & assumptions

- Unverified: whether the plain file server fully fixes the preview — awaiting user hard-refresh confirmation. Root cause (Bolt's code processor intercepting before middleware) confirmed via transform-error stack traces, so confidence is higher than the earlier Vite-middleware attempt.
- Unknown: which launcher Bolt's preview actually uses (`npm run dev` vs. hard-coded Vite). Both paths covered; if preview still shows code, ask user for red error text from the code view's terminal.
- Assumption: serving the compiled bundle as-is preserves all functionality; no click-through testing done.
- Unresolved: does the user want source reconstruction later for maintainable changes?