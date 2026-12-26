---
name: live-browser-qa
description: >-
  Live browser QA with Playwright for any web UI before delivery. Use after building, polishing,
  or auditing a page to start from a local server URL, open it at desktop and mobile viewports,
  capture full-page screenshots, and detect console errors, uncaught page errors, failed requests,
  HTTP errors, horizontal overflow, clipped text, undersized touch targets, and overlapping
  interactive elements. Triggers: browser QA, live test, playwright check, screenshot, responsive
  check, console errors, overlap, تدقيق حي, اختبار المتصفح, فحص الجوال.
---

# Live Browser QA (Playwright)

The final gate of the Ultimate UI Engineering Hub. No UI is delivered until this skill passes at
both desktop and mobile sizes.

Underlying tool: [Playwright](https://github.com/microsoft/playwright) (Apache-2.0), driven by
`scripts/live-qa.mjs`.

## When to use

- After Phase 3 (Impeccable audit) and before any UI hand-off.
- After any visual, layout, responsive, or component change.
- Whenever the user asks to verify a page in a real browser, check responsiveness, capture
  screenshots, or confirm there are no console or overlap errors.

## Prerequisites (one-time)

The Playwright npm package and Chromium are installed by the hub installer:

```sh
npm --prefix "$HOME/.local/share/ultimate-ui-hub" install playwright
npx --prefix "$HOME/.local/share/ultimate-ui-hub" playwright install chromium
```

The script loads Playwright from the project, `PLAYWRIGHT_MODULE`, or
`~/.local/share/ultimate-ui-hub/node_modules/playwright`.

## Mandatory workflow

1. **Start the project's local server** yourself and wait until it responds (for example
   `npm run dev`, `npm run preview`, `python3 -m http.server 4173 -d dist`, or `npx serve dist -l 4173`).
   Never test unbuilt source files directly unless the project is plain static HTML.
2. **Run the live QA script** from the project root, so reports land in the project's `.ui-qa/`:

   ```sh
   node "<hub>/skills/06-live-browser-qa/scripts/live-qa.mjs" http://localhost:3000 \
     --out .ui-qa
   ```

   Where `<hub>` is the installed hub directory (for example
   `"$HOME/.config/opencode/skills/ultimate-ui-engineering-hub"`).

   Useful flags: `--desktop 1440x900`, `--mobile 390x844`, `--timeout 30000`, `--settle 800`,
   `--no-screenshots` (not recommended), `--help`.
3. **Read the terminal summary and `.ui-qa/report.json`.** Exit code `0` = every gate passed,
   `1` = at least one gate failed, `2` = the script itself could not run.
4. **Inspect both screenshots** (`.ui-qa/desktop-1440x900.png` and
   `.ui-qa/mobile-390x844.png`) with an image viewer/vision tool. The script catches measurable
   defects; you must still judge overlap, hierarchy, clipping, spacing, and broken visuals by eye.
5. **Fix every failure, then rerun** until exit code is `0`, screenshots look right, and no
   visual overlap remains. Do not waive real defects; if something is intentional, state why.

## Gate criteria

The run fails (exit code 1) on any of:

- Console errors (`console.error`, failed resource loads surfaced in the console).
- Uncaught page errors / unhandled promise rejections.
- HTTP responses with status >= 400 or failed network requests.
- Horizontal page overflow (`scrollWidth > innerWidth`) or unclipped elements extending past
  the viewport's right edge.
- Overlapping interactive controls (links, buttons, inputs, tabs, etc.) whose bounding boxes
  intersect by >= 25% of the smaller control.
- Broken images (`<img>` that finished loading with `naturalWidth === 0`).

Warnings (reported, not fatal, still worth fixing):

- Text clipped by a fixed height/width (`overflow: hidden` with hidden scroll content).
- Touch targets smaller than 24x24 CSS px on mobile (WCAG 2.5.8 minimum; aim for 44x44).
- Missing viewport meta tag, console warnings.

## Required pass state before delivery

- Desktop (default 1440x900) and mobile (default 390x844) both pass all gates.
- Full-page screenshots for both viewports exist and were visually reviewed.
- Any warnings are either fixed or explicitly justified in the final report.
- Report the exact command, viewports, pass/fail status, and screenshot paths to the user.

## Manual follow-ups (when the automated script is not enough)

- Test the primary interaction (open menu, submit form, toggle theme) with Playwright's
  `page.click`/`page.keyboard` or the Impeccable `detect --url` engine; add a temporary script in
  `.ui-qa/` if needed and delete it before commit.
- For authenticated or multi-page flows, pass a direct URL per route and run the script once per
  route with a distinct `--out .ui-qa/<route>`.
- To install extra browsers: `npx --prefix "$HOME/.local/share/ultimate-ui-hub" playwright install firefox webkit`.
