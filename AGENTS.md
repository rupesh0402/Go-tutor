Read [docs/DECISIONS.md](docs/DECISIONS.md) before editing.
Follow [Start here](docs/START_HERE.md) for setup and local checks.
Read [docs/MASTER.md](docs/MASTER.md) for runtime flow and file responsibilities. Update the map when files change.
Follow the latest user request. Resume unfinished work at **Start**.
Prepend decisions. Lead with verbs. Name files. Record verification and blockers.
Define **Stop**. Mark **Next**. Update before handoff.

Use focused tests while editing. Run `npm run check` once before pushing. Reuse a passing run for unchanged code. If a local or GitHub check fails, investigate, fix the cause and verify the fix. Keep Pages gated on successful checks.

Split JavaScript files by responsibility when they reach 700–800 lines. Keep each module in `src/app/` under 500 lines. ESLint enforces a 1,000-line ceiling.
