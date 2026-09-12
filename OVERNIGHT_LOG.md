# Overnight Run Log

Branch: `overnight-run` (from `main`, main untouched). Started 2026-09-11.

Acting as a coordinated team (Lead / Brainstorm-A (ambitious) / Brainstorm-B (scope-skeptic) /
Feature Builder / Code Reviewer / Bug Hunter-QA / Code Cleaner) working the priority queue below,
in order. This file is updated continuously as work lands.

---

## Priority queue status

1. Teaching-layer visibility (patterns + hover glossary) — **in progress**
2. Prompt 10 polish (loading/error states, mobile, settings page) — pending
3. Merge in-flight worktrees (backtesting, quiz-mode, journal+shariah) — pending
4. Brainstormed "make it better" list — pending

---

## Plan update (mid-session, from you)
Reprioritized: build real quiz-mode and journal+Shariah features now (the gap found above), THEN
Prompt 10 polish, THEN keep going indefinitely through the brainstormed list rather than stopping
at a natural checkpoint. Log updated to reflect this before continuing.

### [Lead] Decision logged before building the gap fix: no live Supabase project for Market Lab
Checked your Supabase account via the MCP tool before assuming `.env.local`'s placeholder Supabase
values were just unfilled-but-intended-for-this-project. Found two real projects on the account:
`maki-ops` (ACTIVE_HEALTHY — a different, unrelated project by its name) and an inactive default
project under your email. **Neither is Market Lab's**, and there is no schema/tables for
portfolio/watchlist/quiz anywhere yet — those pages are still empty stubs, so "add a reasoning
field to the portfolio table" has no table to add it to tonight.

I did not create tables in either existing project or spin up a new one — provisioning/connecting
a real database is exactly the kind of call the hard rules say is yours to make, not something to
guess at, especially with an ACTIVE_HEALTHY unrelated project sitting on the same account that I
must not touch.

**Built tonight's persistence on localStorage instead**, behind a small typed module per feature
(`src/lib/watchlist`, `src/lib/portfolio`, `src/lib/quiz`) so every read/write goes through one
function per operation — swapping the backing store to real Supabase tables later is a
find-and-replace inside those modules, not a rewrite of the UI. **Decision for the morning**: do
you want a new Supabase project for Market Lab, or should this reuse one of the two existing ones?
Once you tell me, I can write the migration DDL and swap the storage layer.

## Gap fix built (commits: shariah lib, watchlist, portfolio, quiz — see git log)

- **Shariah screening**: static reference data for ~22 well-known symbols (no live fundamentals
  API on the free tier — logged as out of scope for a paid tier decision). Badge + filter wired
  into both Watchlist and Portfolio.
- **Watchlist**: was a stub, now fully real — add/remove, live batched quotes through the
  existing paced fetcher (extended, not duplicated), Shariah filter.
- **Portfolio / trade journal**: was a stub, now fully real — open/close positions with a
  required-in-spirit reasoning field, live P&L, and the revisit prompt on both closed positions
  and open positions held 90+ days, surfacing the original reasoning next to the outcome.
- **Quiz / Practice mode**: new `/learn/practice` page. Random symbol (reusing the existing
  BREADTH_SAMPLE curated list) + random 5Y window, cut off 12 bars early, reuses the dashboard's
  own CandlestickChart/IndicatorToggles/PatternToggles so it looks and behaves like the rest of
  the app rather than a bolted-on separate UI. Predict direction + pick signals, reveal extends
  the chart with the real future bars and scores each selected signal against a documented
  textbook heuristic (see `src/lib/quiz/evaluate.ts`). Stats (attempts, accuracy, per-signal hit
  rate) persist across rounds.

All four verified live via Playwright end-to-end (not just typechecked): watchlist quote actually
resolves through the paced fetcher, portfolio position opens/closes with real prices and the
revisit panel renders, quiz round reveals real future data and scores signals correctly, stats
persist across rounds. Zero console errors in any of them. Each has its own passing
`npm run build`.

**Repeated dev-server flakiness across the night, same root cause, corrected understanding**:
originally logged this as a "hot-reload adding new files" artifact. During the consistency pass,
traced the actual cause: this session runs `npm run build` (a production build, which deletes and
regenerates `.next`) as the pre-commit gate WHILE `next dev` is still running against that same
`.next` directory for live QA. The dev server's module cache gets corrupted mid-flight
(`MODULE_NOT_FOUND` on webpack runtime chunks), which is what actually caused the silent no-ops
and 404s blamed on hot-reload earlier — `/settings` briefly 500'd this same way right after this
pass's build step. Fix each time has been the same either way (kill dev server, `rm -rf .next`,
restart), so no prior verification was invalidated, but noting the real cause for anyone touching
this project's dev workflow: don't run `next build` and `next dev` against the same `.next`
concurrently. A cleaner setup would point the build at a separate output dir, but that's a
build-tooling change outside tonight's scope — leaving it as a known workflow footgun, not fixing
`next.config.mjs` speculatively.

## Prompt 10 polish — done
- **Mobile responsiveness**: found two real bugs by actually rendering at 375px (not by reading
  CSS and assuming): the sidebar had zero responsive behavior (ate ~60% of a phone screen,
  fixed), and five different button-row groups (Interval, Range, Shariah filter) put every
  button in a single non-wrapping flex row nested inside a wrapping parent — so on a narrow
  screen the *group* wrapped but individual buttons within a group overflowed and were
  completely unreachable (2H/4H/1W/1M and half the Range options, specifically). Fixed both;
  re-verified every page at 375px after the fix, confirmed every control is now reachable.
- **Error handling**: audited every swallowed `.catch()` across the client. Found one real gap
  (quote-fetch failure rendered nothing — chart could still work, but the price/change line just
  vanished with no explanation) and fixed it. The other swallowed catches (search-as-you-type,
  multi-provider symbol search) are deliberate fail-soft UX, not bugs — left alone.
- **Loading states**: already present everywhere data loads (dashboard, market-overview, backtest,
  watchlist, portfolio, quiz) from earlier work this session and the original codebase — no gaps
  found on this pass.
- **Settings page**: built at `/settings`. Shows real config status (Twelve Data / Supabase, via
  a server-side status check that never exposes the actual key values), the free-tier rate limits,
  and where local data lives. Deliberately does NOT add a client-side "enter your API key" field —
  logged as a decision, since that needs a real secret-storage foundation (same Supabase question
  from the gap-fix section) that doesn't exist yet; a fake or insecure control would be worse than
  none.

## Consistency pass (after ~9 commits)
- `tsc --noEmit`: clean. `next lint`: clean, zero warnings.
- Grepped for TODO/FIXME/XXX across `src`: none — nothing left half-done and forgotten.
- Smoke-tested all 8 pages fresh (dashboard, market-overview, backtest, watchlist, portfolio,
  learn, learn/practice, settings): all 200 after a clean dev-server restart (see the corrected
  root-cause note below — settings had briefly 500'd from the build/dev collision, not from
  anything actually wrong with the page).
- Naming/patterns spot-checked across the new modules (shariah/watchlist/portfolio/quiz): all
  follow the same shape (`types.ts` + `index.ts` with the public surface, `"use client"` at the
  top of anything touching localStorage), consistent with how `patterns/` and `indicators/` are
  already organized in this codebase.

## Extended brainstorm list — items built so far
1. **SIE/Series 7 flashcards** (`/learn/flashcards`) — done, see commit above.
2. **Backtesting depth** (2 more strategies, position sizing, drawdown stats) — done, see commit
   above. Brainstorm note: considered a third strategy (Support/Resistance Bounce reusing the
   existing detector) and rejected it — `detectSupportResistance` clusters pivots over the whole
   bar array, so using it inside a backtest would bake in look-ahead bias unless recomputed
   walk-forward per bar, which is a bigger lift than tonight's scope. Logged as a real idea for
   later, not silently dropped.

## Log

### [Lead] Item 1 done — teaching-layer visibility (commit 7a02ac6)
- Confirmed via Playwright against the live dev server: patterns genuinely don't exist for
  some symbol/range combos (AAPL 1Y has zero MA crosses — SMA50/200 only overlap for the last
  ~52 of 251 bars, and zero crosses occur in that window; zero trendline breaks either, the
  candidate lines just haven't been broken yet). Not a bug. Added a live-computed caption so
  the UI says so explicitly instead of rendering nothing.
- Click-to-open reliability panel: confirmed firing on the live page (not just isolated tests) —
  clicked a real S/R line, panel opened with correct content.
- Hover glossary: confirmed rendering, but had zero discoverability (pill looked like every
  other toggle button). Added an "ⓘ" glyph + cursor-help.
- Bonus find: patterns and indicator overlays used near-identical white/dashed styling, so even
  when patterns *did* render they read as decoration, not signal. Recolored patterns onto the
  gain/loss scale already used for candles and crossover markers, instead of introducing a new
  color (repo has a documented strict 3-color system).

### [Lead] Build-gate bug found: `npm run build` was failing before I touched anything
Root cause: `/market-overview` fetches ~12 live symbols in a server component with no rendering
mode set, so Next tried to statically prerender it at build time, timed out 3x against the real
API, and failed the whole build. Not caused by tonight's changes — this would have blocked every
commit under the "must pass npm run build" rule, so fixed it first: `export const dynamic =
"force-dynamic"` on that page. No new API call path added, still goes through the existing
provider/rate-limit code.

### [Lead] Item 3 pulled forward — checked worktree status before touching item 2
Checked all three feature branches per the priority queue instructions:
- `feature/backtesting`, `feature/quiz-mode`, `feature/journal-and-shariah`: **zero commits**
  on any of them beyond the initial commit — those branches themselves are empty.
- Worktree working directories (uncommitted changes only git tracks per-worktree):
  - `../market-lab-backtest`: **real, complete, uncommitted work** — a backtest engine + 2
    strategies (Golden/Death Cross, RSI reversion) + a sandbox UI page. Reviewed it (matches
    existing patterns, reuses the existing indicator/pattern libs, goes through `/api/ohlcv` so
    it's already rate-limited, typechecks). Integrated into `overnight-run`, added the missing
    sidebar nav link (page existed but nothing linked to it), QA'd live with Playwright — both
    strategies ran against real AAPL data, results/equity-curve/trade-table all render, no
    console errors. Commit `e3ecbb5`.
  - `../market-lab-quiz`: nothing — only the original checked-out files, no new/modified files.
  - `../market-lab-journal`: same — nothing. Whatever session was meant to work on quiz-mode
    and journal+Shariah screening never produced anything in those worktrees.
- **Decision logged for morning**: quiz-mode and journal+Shariah screening are effectively
  unstarted. Not something the team can "guess" its way into building well overnight without
  your actual intent for scope (quiz format? question bank size? which Shariah screening
  methodology/ratios?) — flagging rather than inventing a design for a feature you may want to
  brief more specifically. Did not spend priority-4 brainstorm time on these since they're not
  "make it better" ideas, they're unstarted core scope.

### [Lead] Setup
- Created `overnight-run` from `main`. Confirmed active branch before any other action.
- Carried forward the uncommitted teaching-layer fix from the prior session (pattern coloring,
  empty-state caption, indicator-pill discoverability) into this branch — it directly satisfies
  priority item 1 and was already verified live with Playwright before tonight started. Re-verifying
  and committing it properly now rather than redoing the work.
