# UI/UX Audit — LYFF (Late Your Fate Forward)

Phase 0 deliverable. Written before any redesign code changes.

## Progress log

- **Phase 0 — Audit**: this document.
- **Phase 1 — Foundation**: Inter font, `lucide-react` icons replacing emoji, a Toast component and a Skeleton component added to `src/components/ui.tsx`.
- **Phase 2 — App shell/nav**: sidebar cut from ~23 links to a collapsible 3-group structure (Question banks / Deep Dive / Insight), Deep Dive's 9 links reduced to 6 by moving per-domain scoping into an in-page "Stream" filter on Learn/Practice, the two identically-labelled "Progress" links disambiguated, mobile nav replaced with a real slide-over drawer, `/deep-dive/bookmarks` (previously unreachable) added to the nav.
- **Phase 3 — Auth**: `AuthShell` split-screen layout (`src/components/auth-shell.tsx`) added around all signed-out pages, with real bank counts (not invented data); password visibility toggle added to every password field; tagline inconsistency ("Data Analyst / Data Science" vs "Late Your Fate Forward") fixed.
- **Phase 4 — Dashboard**: added a Deep Dive bridge card so the dashboard now surfaces both halves of the product; each domain tile links straight into that stream.
- **Bugs fixed along the way** (not cosmetic): stale Prisma client after the LYFF/Deep-Dive migration (Deep Dive was fully broken locally); `scripts/ensure-setup.mjs` never seeded Deep Dive content on a fresh clone (now automatic, plus defensive empty-states on Learn/Practice so this can't hard-crash again); the Today's Plan scheduler could resurface an already-solved question via spaced-repetition "review" boosting with no UI label distinguishing review from new — changed to a hard exclusion (`src/lib/scheduler.ts`) so a solved question never re-enters Today's Plan.
- **Known pre-existing issue, not introduced by this work**: `tests/scheduler.test.ts` → "prioritises questions that are due for review" fails on the current `main` independent of any change here (verified by reverting and reproducing). Left as-is; flagging for a separate look.

- **Deep Dive brought into Daily Practice**: DATA-domain questions (Excel, Power BI, Tableau, Root Cause) are projected into the bank by `src/data/deep-dive-bank.ts` from the single authored source, so the scheduler can finally schedule the tool skills a data analyst is tested on.
- **Scheduler rework**: 2 DSA questions, both tracks every day, a 120-150 minute band, easy/medium/hard balancing, seeded regeneration (regenerate previously rebuilt the identical plan), and unsolved questions carried forward until solved.
- **Regeneration actually replaces**: rerolled questions accumulate on `DailyPlan.rerolledQuestionIds` for the day. A seed alone was not enough — a question that is overdue for review *and* previously failed outscores the field by more than any tie-break wobble, so it survived every reshuffle, and excluding only the plan being replaced merely made it reappear on alternate presses.
- **Track performance**: `trackPerformance()` powers a daily card on the dashboard and a weekly/cumulative panel on the review page, split by Data Analyst vs Data Science.
- **Account recovery**: `npm run set-password` (works against local or production), plus a dev-only on-screen reset link when no mail provider is configured — guarded by two conditions and covered by tests.
- **Topic selection**: a one-time `/welcome` step after sign-up, and the same picker in Settings, storing `UserSettings.focusCategories`. Empty means everything, so existing accounts are unaffected.
- **Business Analyst became a real track**: it previously borrowed the data analyst's categories because it had no content of its own. It now has a `Business Analysis` category with 41 authored questions across requirements and stakeholders (elicitation, BRD/FRD/SRS, MoSCoW, traceability, acceptance criteria, scope creep), process and modelling (as-is/to-be, gap analysis, BPMN, UML, ERD, data quality, SIPOC, business case) and delivery (Agile vs waterfall, the BA in Scrum, refinement, UAT, impact analysis, benefits realisation, change management, behavioural). Its day now leads with two requirements questions, then SQL ×2, Excel, a BI tool and a case slot.
- **Product Management filled its three gaps**: +21 questions on execution (slipping launches, saying no to an executive, technical debt, platform vs feature), strategy (moats, build/buy/partner, competitor response, sunsetting, zero-to-one) and AI product management (where AI belongs at all, measuring a subjective output, designing for a model that is confidently wrong) — the areas a modern PM loop tests that the bank had nothing on. Product 41 → 61 projected questions.
- **Scheduler bug found while verifying the above**: leftover minutes were filled from the *entire* bank, ignoring the track — so a Custom track set to "Business Analysis and SQL" could still be handed an ML or DSA question, which is exactly the complaint that custom plans contained unselected topics. Bonus picks are now bounded to the categories the day was built from, with a regression test for both Custom and Business Analyst.
- **Sourcing corrected, not just added**: one PM repository found by search turned out to 404, so it is not cited anywhere. Each Business Analysis question is attributed only to a source that actually publishes it — the GeeksforGeeks BA list and a published Salesforce BA interview guide were both read to check coverage before attributing — and genuinely recurring questions are labelled as such rather than given a link they do not have. Also fixed a display bug where every GitHub citation printed its repository twice.
- **Content**: +14 probability and +14 statistics questions filling real gaps (sample ratio mismatch, missing-data mechanisms, retention curves, Chebyshev/Markov, Benford's law, and more), cited to GeeksforGeeks, public GitHub collections and Interview Query.

Phases 5 onward (practice-flow polish, responsive pass, accessibility, micro-interactions) are not yet done.

## Known issues

- **Production deploy needs a migration.** `vercel-build` runs `prisma generate && next build` with no migration step. The schema has since gained `Question.deepDiveId`, `UserSettings.focusCategories` and `UserSettings.onboardedAt`, and production also needs reseeding for the new questions. Deploying without handling this will break the live site, which has real users.
- Password reset by email still does not work anywhere: `RESEND_API_KEY` is unset, and the default sender would only reach the Resend account owner until a domain is verified.

## Current Architecture

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript, server components and server actions throughout, almost no client-side state library.
- **Auth**: Custom cookie-session auth (not NextAuth) — scrypt password hashing, per-email + per-IP rate limiting backed by a DB table (survives serverless cold starts), timing-safe sign-in (hashes even on a missing account), open-redirect-safe `next` param, enumeration-safe password reset. This is solid, production-grade auth code — the redesign should restyle it, not touch its logic.
- **Middleware** (`src/middleware.ts`): only checks cookie *presence* at the edge and redirects to `/signin`; the real check (`requireUserPage`/`requireUser`) happens per-page against the DB. `/signed-out` is a deliberate one-way valve for stale cookies.
- **Database**: Prisma, SQLite locally / Postgres (Neon) in production, plus a *second*, separate read-only Postgres ("practice DB") that user SQL actually runs against for grading (`src/lib/practice-db.ts`, `src/lib/verify/sql.ts`). Grading compares full result sets (multiset or ordered, with near-miss detection for wrong order / reordered columns) — genuinely does the work, not a string match.
- **Styling**: Tailwind v3 + `class-variance-authority`, shadcn-style HSL CSS variable tokens (`globals.css`), `dark` class strategy, theme persisted in a cookie (not localStorage) so the server renders the right class with no flash.
- **Two parallel content systems**, both real, both live in production:
  1. **Daily Practice** (original app) — Dashboard → Today's Plan (a scheduled, time-boxed, auto-generated session) → Question banks (DSA/SQL/Probability/Statistics/ML/Python/Guesstimates) → Progress/Patterns/Weekly Review/Companies.
  2. **Deep Dive** (added last week) — three "streams" (Product Management, Consulting, Data — Interview Part 2) each split into Learn (concepts) and Practice (questions/cases), plus its own Progress, Search, and Bookmarks pages.
- **Data**: the original bank is seeded into Prisma; Deep Dive content is hand-authored TypeScript modules (`src/data/deep-dive/**`), some quite large (`excel/questions-analysis.ts` 886 lines, `power-bi/questions-dax.ts` 800 lines).
- Every page is `export const dynamic = "force-dynamic"` — no caching anywhere. Correct, but means every nav click is a full server round trip.

## Current User Flow

```
Sign in/up (bare card, no product preview)
   ↓
Dashboard  — shows ONLY Daily Practice stats (readiness, streak, weakest topics,
             bank coverage). Deep Dive is invisible here.
   ↓
Either:
  → Today's Plan → question → answer → graded → mastery updates      (Daily Practice)
  → Bank (DSA/SQL/…) → question → same workspace                     (Daily Practice)
  → Sidebar → Learn or Practice (scoped by ?domain=) → concept/question  (Deep Dive)
```

The question-answering workspace itself (`practice-panel.tsx` / `answer-panel.tsx`) is already close to what a "great practice experience" should look like: submit → objective verdict → mastery number updates → clear next step. That part does **not** need a rebuild, mostly restyling.

The structural problem is that **Daily Practice and Deep Dive are two unconnected products sharing one sidebar**. There is no single "what should I do next" surface that spans both.

## Major UX Problems

**P0 — Sidebar / navigation overload.** `src/components/nav.tsx:12-42` — the nav is ~23 links under 8 section headers (Dashboard, Today's Plan, Question banks ×7, Product Management ×2, Consulting ×2, Data — Interview Part 2 ×2, Deep Dive ×3, Insight ×4, Settings), all rendered flat with no collapse/grouping/icons. This is a direct, literal instance of "confusing navigation."

**P0 — Duplicate "Progress" label, two destinations.** Sidebar has "Deep Dive → Progress" and "Insight → Progress" — same word, two different pages, two different mastery models, no way to tell them apart without clicking.

**P0 — No unifying home.** The Dashboard (`src/app/page.tsx`) was never updated when Deep Dive shipped — it has zero mention of Deep Dive streams, progress, or a next action into them. A user finishes Daily Practice and the dashboard gives no bridge to the other half of the product.

**P1 — Mobile nav is the desktop sidebar with a toggle.** `nav.tsx:85-98` — exactly the anti-pattern called out in the brief. On a 23-link sidebar this is worse than usual.

**P1 — No onboarding.** Sign-up drops a brand-new user, with zero data, straight onto a dashboard built around "Day N", a streak, and mastery percentages that are all zero/blank — and never mentions Deep Dive exists.

**P1 — Deep breadcrumb-less nesting.** Deep Dive content pages are 3 levels deep (`/deep-dive/[section]/[kind]/...`, `/deep-dive/content/[id]`) with only a single small "← back" text link, no trail showing Stream → Section → Item.

**P2 — Minimal, un-designed empty/error states.** e.g. `today/page.tsx:78` ("No plan could be generated. Check that the question bank is seeded.") — plain text, no illustration/CTA, in a product that otherwise cares about polish.

**P2 — Auth screen undersells the product.** `auth-form.tsx` is a bare centered card with no value proposition, despite the product having a genuinely rich feature set (SQL sandbox grading, spaced repetition, two full curricula).

## Major Visual Problems

- **Foundation is actually good** — HSL CSS-variable tokens, dark-first with a real light mode, semantic `easy/medium/hard` colors, CVA button variants, a `.surface`/`.meter`/`.stat-label` component layer. The redesign should **extend** this system, not replace it.
- **Inconsistent spacing scale.** Padding varies ad hoc across pages: `p-4`, `p-5`, `p-6`, `p-10` and gaps `gap-3` through `gap-7` with no evident rule for which page/card gets which.
- **No skeleton loaders anywhere.** Every page is server-rendered with `force-dynamic`; a slow query renders a blank page, not a skeleton.
- **No toast system.** Feedback from actions is ad hoc inline colored boxes (`practice-panel.tsx:66`) rather than one consistent transient pattern.
- **Badge overload.** Difficulty, category, minutes, frequency score, pattern value, status, company, and concept tags are all rendered as the same `Badge` component (`bank/[category]/page.tsx:70-74`, `question/[id]/page.tsx`), producing visually noisy rows with too many same-shaped chips competing for attention.
- **Emoji as icons.** 🔥 (`page.tsx:33`), ☾/☀ (`nav.tsx:58`) — clashes with an otherwise typographically clean, restrained system. No consistent icon set (`lucide-react` is already a dependency but barely used).

## Technical Risks

- **Repo hygiene**: an accidental nested git clone exists at `data_analyst/data_analyst/` (its own `.git`, untracked at the outer repo level) — not a code risk, but should be removed before it confuses tooling or gets accidentally committed. *(Left alone for now — flagging for your decision, not deleting without confirmation.)*
- **Two unreconciled progress/mastery models** — Daily Practice's `UserProgress` (Prisma) vs. Deep Dive's own model in `deep-dive-service.ts`. Phase 4 (a unified dashboard) will need real data-model work, not just a UI change, if "what should I do next" is meant to span both systems.
- **Large hand-authored data modules** (`deep-dive/excel/questions-analysis.ts` 886 lines, etc.) share types from `data/deep-dive/types.ts` — any change to how a question/concept renders touches a type used by ~15 files. Changes there need care, not because the code is fragile, but because the blast radius is wide.
- Everything is `force-dynamic` (no caching) — not a problem for correctness now, but worth a look in Phase 11.

## Recommended Changes

| Priority | Change |
|---|---|
| **P0** | Redesign the sidebar: group into collapsible sections, add icons (lucide-react, already installed), disambiguate the two "Progress" links, add active-state clarity for domain-scoped links. |
| **P0** | Give the Dashboard a "what's next" section that bridges into Deep Dive (not just Daily Practice) — one command-center home for both systems. |
| **P0** | Design a real mobile nav pattern (bottom bar or slide-over drawer with sections), not a collapsed desktop sidebar. |
| **P1** | Add breadcrumbs to Deep Dive's nested pages (Stream → Section → Item). |
| **P1** | Design intentional empty/loading/error states (skeletons, illustrated empty states with a single clear CTA) — extend the existing `.surface`/`EmptyState` component rather than inventing a new pattern. |
| **P1** | Redesign the auth screen with a value-prop panel (split screen), keeping the existing auth logic untouched. |
| **P2** | Introduce a toast component for transient feedback; replace ad hoc inline confirmation boxes. |
| **P2** | Rationalize badges: give difficulty/category/status their own visual treatment instead of one generic `Badge` for everything. |
| **P2** | Replace emoji icons with `lucide-react` icons throughout. |
| **P2** | Formalize the spacing scale (pick 3–4 padding/gap steps and apply consistently). |
| **P3** | Micro-interactions/animation pass once the above is stable. |

## Not Recommended to Touch

- Auth logic, rate limiting, session handling — restyle only.
- SQL/numeric grading logic — restyle only.
- The scheduler / spaced-repetition algorithm (`src/lib/scheduler.ts`, `src/lib/mastery.ts`) — out of scope for a UI/UX redesign.
