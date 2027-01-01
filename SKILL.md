---
name: ultimate-ui-engineering-hub
description: >-
  Mandatory end-to-end protocol for ANY user-facing UI task: websites, landing pages, dashboards,
  web apps, components, design systems, redesigns, responsive/accessibility fixes, visual audits,
  and browser QA. Orchestrates six numbered skills in strict order: architect design system →
  visual taste → shadcn build → frontend engineering → Impeccable audit → Playwright live QA.
  Triggers: UI, UX, frontend, web design, build page, redesign, component, shadcn, Tailwind,
  design system, DESIGN.md, polish, audit, responsive, mobile, accessibility, Playwright,
  screenshot, console errors, واجهة مستخدم، تصميم، بناء صفحة، لوحة تحكم، تدقيق بصري، اختبار المتصفح.
---

# Ultimate UI Engineering Hub

The single entry point and constitution for UI work. It turns six specialized skills into one
ordered, conflict-free pipeline. **Do not improvise a different order and do not deliver UI
without completing all four phases.**

## When this skill is mandatory

Load and follow this skill for any request that changes how a product **looks, feels, moves, or
is interacted with**: new pages or apps, landing pages, dashboards, components, design systems,
redesigns, responsive or RTL fixes, accessibility/performance work with visual impact, UI audits,
polish passes, screenshots, or live browser verification.

Skip only for pure backend/API/database/infra work with zero UI impact.

## Repository map (numbered = execution order)

| # | Skill folder | Upstream skill | Owns (single responsibility) | Entry file |
|---|---|---|---|---|
| 01 | `skills/01-architect-system/` | `ui-ux-pro-max` | Design intelligence: style, palette, typography, UX rules, stack guidance; produces the base design system | `SKILL.md` + `scripts/search.py` |
| 02 | `skills/02-visual-taste/` | `design-taste-frontend` | Art direction, composition, typography/copy taste, anti-AI-slop rules | `SKILL.md` + `scripts/` |
| 03 | `skills/03-component-factory/` | `shadcn` | Component sourcing/composition with shadcn/ui, registries, presets, semantic tokens | `SKILL.md` + `rules/` |
| 04 | `skills/04-perf-engineering/` | `frontend-ui-engineering` | Production engineering: component architecture, states, a11y, responsiveness, performance | `SKILL.md` |
| 05 | `skills/05-strict-auditor/` | `impeccable` | Strict audit/critique/polish: finds and removes visual, UX, a11y, and performance defects | `SKILL.md` + `scripts/impeccable` |
| 06 | `skills/06-live-browser-qa/` | `playwright` (live QA skill) | Live browser verification at desktop + mobile sizes: screenshots, console, overflow, overlap | `SKILL.md` + `scripts/live-qa.mjs` |

### Supporting skills (optional, not hub-owned)

These skills may exist once per agent in its normal skill root, but they are **subordinate** to
the hub and never replace a numbered stage:

| Skill | Role inside the hub | Authority boundary |
|---|---|---|
| `frontend-design` (Anthropic) | Supporting design-principles / anti-template checklist consulted during Phase 1 step 2 | Stage 02 (`design-taste-frontend`) owns final art direction; `DESIGN.md` records the final decision |
| `webapp-testing` (Anthropic) | Optional Playwright helper for scripting functional flows during Phase 4 debugging | Stage 06 (`live-browser-qa`) is the sole UI-delivery QA gate and pass/fail verdict |

If either supporting skill is absent, the hub still works normally; never install a second copy
of a hub-vendored stage to compensate.

Resolve `<hub>` to this skill's installed directory (the folder containing this `SKILL.md`), for
example `"$HOME/.agents/skills/ultimate-ui-engineering-hub"` on this machine. Resolve
`<project-root>` to the user's app repository root; all design artifacts and reports go there,
never inside `<hub>`.

---

## THE MANDATORY FOUR-PHASE PROTOCOL

Run the phases **strictly sequentially**. Each phase has an entry gate and an exit gate. A phase
is not complete until its exit artifact exists and its checks pass.

### Phase 1 — DESIGN (before any code)

**Run 01 then 02. Produce `<project-root>/DESIGN.md` before writing or editing a single line of
UI code.**

1. Read `skills/01-architect-system/SKILL.md` and follow it. Generate the design system from the
   user's brief (product type, industry, audience, stack, RTL/locale):
   ```sh
   python3 "<hub>/skills/01-architect-system/scripts/search.py" \
     "<product_type> <industry> <keywords>" \
     --design-system --persist --tokens dtcg -p "<Project Name>" \
     --output-dir "<project-root>"
   ```
   Read the generated `design-system/<slug>/MASTER.md` (and `tokens.json`) and any extra domain
   rules the skill recommends (`--domain ux`, `--domain color`, `--domain typography`,
   `--stack <stack>`). If the project already has a design system, read and preserve it instead
   of overwriting (`--force` only when the user asks).
2. Read `skills/02-visual-taste/SKILL.md` and apply its direction, taste rules, plain-language
   rules, and anti-slop constraints to the brief. Use its scripts (`style.mjs`, `look.mjs`) when
   generating new layouts. Taste refines the identity; it must not silently contradict the
   generated system — every final decision is recorded in `DESIGN.md`.
   If the optional `frontend-design` skill is installed, consult its design-principles and
   anti-template checklist as supporting input only: stage 02 owns the final art direction,
   `DESIGN.md` wins every remaining conflict, and `frontend-design` must never run as a separate
   parallel design pipeline or replace this phase.
3. Synthesize and write **`<project-root>/DESIGN.md`** (not just a raw MASTER dump) containing at
   minimum:
   - **Brand & visual identity**: concept, mood, art direction, imagery/iconography rules.
   - **Color system**: semantic tokens with light/dark values, contrast notes, usage rules.
   - **Typography**: font families, loading method, scale, weights, line-height, max line length.
   - **Layout & spacing**: container widths, grid, spacing scale, radii, shadows, breakpoints.
   - **Components**: chosen primitives (shadcn/ui), variants, states, motion/interaction rules.
   - **Accessibility & performance budget**: contrast targets, focus rules, reduced motion,
     image/font/JS budgets.
   - **Decisions & conflict log**: any place 01 and 02 differed and which value won.
   - **RTL/i18n** notes whenever the product is Arabic or multilingual.

**Exit gate:** `DESIGN.md` exists at `<project-root>/DESIGN.md` and covers the sections above. If
it does not exist, stop — do not start Phase 2.

### Phase 2 — BUILD (strictly on 03 and 04)

**Write UI code using `skills/03-component-factory/SKILL.md` and
`skills/04-perf-engineering/SKILL.md` as binding standards.**

1. Read `skills/03-component-factory/SKILL.md` (and the rule files it links to). Use the project's
   package runner (`npx shadcn@latest`, `pnpm dlx shadcn@latest`, or `bunx --bun shadcn@latest`).
   Search existing registry components before writing custom UI; compose components; use
   built-in variants and **semantic tokens from `DESIGN.md`** — no raw hex/arbitrary color
   classes, no `space-x/y`, no manual `dark:` color overrides, no manual overlay z-index, forms via
   `FieldGroup`/`Field`, accessible titles on overlays, images with dimensions/alt.
2. Read `skills/04-perf-engineering/SKILL.md` and apply it strictly: composition over
   configuration, colocated component files, complete states (loading/empty/error/disabled),
   semantic HTML and keyboard/focus accessibility (WCAG AA), responsive mobile-first layouts,
   RTL-safe logical properties, image/font optimization, no layout thrashing, and verification
   with the project's own lint/type-check/test/build commands.
3. Implement against `DESIGN.md` tokens and `tokens.json`; do not invent new palette values or
   fonts. If the build reveals a real design gap, fix `DESIGN.md` first, then code.

**Exit gate:** the UI runs, follows `DESIGN.md`, passes the project's own checks, and contains no
placeholder TODOs in delivered surfaces.

### Phase 3 — STRICT AUDIT (run 05 — Impeccable)

**Run `skills/05-strict-auditor/SKILL.md` against the built UI and remove every real defect.**

1. Read `skills/05-strict-auditor/SKILL.md`. From `<project-root>`, initialize context once per
   session:
   ```sh
   sh "<hub>/skills/05-strict-auditor/scripts/impeccable" context --target "<project-root>"
   ```
2. Run the audit playbook: read `skills/05-strict-auditor/reference/audit.md` (and
   `critique-rubric.md` / `polish.md` when relevant) and run the bundled detector on the running
   page or built output:
   ```sh
   sh "<hub>/skills/05-strict-auditor/scripts/impeccable" detect "<url-or-path>" --json
   ```
   Inspect each finding in rendered context; separate true defects from false positives.
3. Fix defects in this order: broken/blocked tasks → missing states → hierarchy/responsive/token
   drift → visual/motion inconsistency → code cleanup. Audit fixes must **not redesign** the
   approved concept or invent new branding; if the concept itself is wrong, return to Phase 1.
4. Re-run the detector after fixes and keep iterating until no in-scope real findings remain.
   Do not add generic "AI aesthetic" decoration to quiet a warning.

**Exit gate:** Impeccable context run, detector findings triaged and resolved or explicitly
justified, and a short audit result noted for the final report.

### Phase 4 — LIVE BROWSER QA (run 06 — Playwright)

**Start the local server, verify the page at desktop and mobile sizes, and fix all failures
before delivery.**

1. Start the project's local server yourself (e.g. `npm run dev`, `npm run preview`,
   `python3 -m http.server 4173 -d dist`, or `npx serve dist -l 4173`) and confirm it responds.
2. Read `skills/06-live-browser-qa/SKILL.md`, then run:
   ```sh
   node "<hub>/skills/06-live-browser-qa/scripts/live-qa.mjs" "http://localhost:<port>" \
     --out "<project-root>/.ui-qa"
   ```
   It opens Chromium at desktop `1440x900` and mobile `390x844` (override with `--desktop` /
   `--mobile`), saves full-page screenshots, and writes `.ui-qa/report.json`.
3. Fix until the script exits `0` with **zero** console errors, page errors, failed requests,
   HTTP >= 400 responses, horizontal overflow, broken images, and overlapping interactive
   controls; also clear clipped text and small touch-target warnings.
4. Visually inspect both full-page screenshots (`.ui-qa/desktop-*.png` and
   `.ui-qa/mobile-*.png`) for overlap, clipping, spacing, hierarchy, and RTL/LTR defects the
   automated checks cannot see. Repeat the audit/QA loop until clean.
   If the optional `webapp-testing` skill is installed, it may only be used as a functional-flow
   debugging helper inside this phase; its output never substitutes for the `live-qa.mjs` report
   or the stage 06 pass/fail gate.
5. Only then deliver. Report: `DESIGN.md` path, build checks run, audit result, QA command,
   viewports tested, pass/fail status, screenshot paths, and any intentional exceptions.

**Exit gate:** Playwright script exit code `0` at both sizes, screenshots reviewed, no overlap or
Console errors. **Never hand UI to the user before this gate passes.**

---

## HARMONY & INTEGRATION CONTRACT (no conflicts, no duplication)

The six skills overlap in topic by design, so their authority is partitioned. Follow this contract
whenever guidance seems to collide:

1. **Single entry point.** Invoke this hub skill; it orchestrates the sub-skills. Do not load or
   run multiple overlapping design skills in parallel as competing authorities.
2. **Single source of truth.** Once Phase 1 writes `<project-root>/DESIGN.md` (and its tokens),
   it is the only authority for color, typography, spacing, radius, shadow, and motion.
   Recommendations from 01/02 that are not recorded in `DESIGN.md` are non-binding.
3. **Precedence order** when two instructions disagree:
   (1) explicit user brief, constraints, and existing product truth →
   (2) `DESIGN.md` + hard accessibility/performance gates (WCAG AA, no console errors) →
   (3) the phase-owner skill for the current phase (table above) →
   (4) supporting skills and generic best practices.
   Record every resolved conflict in the `DESIGN.md` decision log; never silently mix both.
4. **Phase ownership is exclusive.**
   - 01 supplies research, data, palette/typography candidates, and UX rules; it does not write
     production components.
   - 02 supplies art direction, taste, layout composition, and copy/typography refinement; it
     does not replace 03's component rules or override tokens already in `DESIGN.md`.
   - 03 is the only authority on shadcn/ui sourcing, composition, registry, and component APIs.
   - 04 is the only authority on component architecture, state management, a11y, responsiveness,
     and performance engineering standards.
   - 05 audits and fixes defects only; it never redesigns, changes scope, or invents branding.
     If audit proves the concept is wrong, return to Phase 1 and update `DESIGN.md`.
   - 06 verifies only; it never authors design or fixes code by itself.
   - Optional supporting skills stay subordinate: `frontend-design` contributes a design-principles
     / anti-template checklist to Phase 1 step 2 under stage 02's ownership; `webapp-testing` is a
     functional-flow debugging helper only inside Phase 4 under stage 06's exclusive gate. Neither
     may declare a phase complete, override `DESIGN.md`, or produce a competing verdict.
5. **Load lazily, per phase.** Read only the phase skill needed now (plus files it explicitly
   links). Do not preload all six `SKILL.md` bodies into context.
6. **One canonical copy per skill per agent.** Each sub-skill exists only inside this hub
   (`skills/01-…` … `skills/06-…`). Do not install a second standalone copy of `ui-ux-pro-max`,
   `design-taste-frontend`, `shadcn`, `frontend-ui-engineering`, `impeccable`, or
   `live-browser-qa` into the same agent's skill root. Optional supporting skills (`frontend-design`,
   `webapp-testing`) may exist once per agent in its normal skill root, but they are subordinate
   references only and must never be duplicated inside the hub or loaded as competing authorities.
   `scripts/install-local.sh` removes legacy duplicates into a backup folder outside scanned skill
   roots; `scripts/verify-hub.sh` fails if duplicates are detected.
7. **Upstream files stay intact.** Do not edit upstream `SKILL.md` files to resolve conflicts;
   this root `SKILL.md` and `<project-root>/DESIGN.md` are the integration layer. Upstream
   licenses and commit pins live in `ATTRIBUTION.md` and `licenses/`.
8. **Idempotent fixes.** Any change from 05 or 06 must be re-verified by the later gate (05 fixes
   → rerun 05; visual/layout fix after 05 → rerun 05 detect + 06 live QA). Never deliver after a
   fix that bypassed the final Phase 4 gate.

## Quick command reference

```sh
HUB="${HUB:-$HOME/.agents/skills/ultimate-ui-engineering-hub}"

# Phase 1 — design system
python3 "$HUB/skills/01-architect-system/scripts/search.py" "<query>" \
  --design-system --persist --tokens dtcg -p "<Project>" --output-dir "<project-root>"
# then read 02 and write <project-root>/DESIGN.md

# Phase 3 — audit
sh "$HUB/skills/05-strict-auditor/scripts/impeccable" context --target "<project-root>"
sh "$HUB/skills/05-strict-auditor/scripts/impeccable" detect "<url-or-path>" --json

# Phase 4 — live QA
node "$HUB/skills/06-live-browser-qa/scripts/live-qa.mjs" "http://localhost:3000" \
  --out "<project-root>/.ui-qa"
```

## Failure handling

- Missing `DESIGN.md` → stop and run Phase 1. Do not code.
- Playwright or Chromium missing → run `bash "<hub>/scripts/install-local.sh"` (installs
  Playwright + Chromium under `~/.local/share/ultimate-ui-hub`).
- Impeccable launcher unavailable → follow the fallback in its `SKILL.md` and read project
  context manually; never skip the audit silently.
- Fix loop does not clear a finding after three attempts → state the exact blocker, what was
  tried, and what the user must decide; do not claim the gate passed.
