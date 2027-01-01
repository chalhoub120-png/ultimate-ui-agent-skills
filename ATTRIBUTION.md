# Upstream sources, pinned commits & licenses

All upstream skill folders are vendored **unmodified**. Integration, ordering, and conflict
resolution live only in the root `SKILL.md` and in `skills/06-live-browser-qa/` (authored for this
hub).

| # | Folder | Upstream repository | Path in upstream | Commit | License |
|---|---|---|---|---|---|
| 01 | `skills/01-architect-system/` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `.claude/skills/ui-ux-pro-max/` | `5e1febc244421e894ae354f2e8876978fda73977` (2027-01-02) | MIT — `licenses/ui-ux-pro-max-skill.LICENSE` |
| 02 | `skills/02-visual-taste/` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `skills/taste-skill/` (frontmatter name: `design-taste-frontend`) | `033b4aa63209158a6a8dd90c8a20bc2e782efbca` (2026-12-26) | MIT — `licenses/taste-skill.LICENSE` |
| 03 | `skills/03-component-factory/` | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | `skills/shadcn/` | `7d685c2bd1f478c9227ccf762c5724d98d15bbcd` (2026-12-25) | MIT — `licenses/shadcn-ui.LICENSE.md` |
| 04 | `skills/04-perf-engineering/` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | `skills/frontend-ui-engineering/` | `702dac3bb2282d8c88c003acb15070e21331cd08` (2026-12-22) | MIT — `licenses/addyosmani-agent-skills.LICENSE` |
| 05 | `skills/05-strict-auditor/` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `.claude/skills/impeccable/` | `07725fa21b9aa5d77c39180451c580f40d2e2402` (2026-12-26) | Apache-2.0 — `licenses/impeccable.LICENSE` + `licenses/impeccable.NOTICE.md` |
| 06 | `skills/06-live-browser-qa/` | [microsoft/playwright](https://github.com/microsoft/playwright) (tool) | npm package `playwright@1.66.1` + Chromium | `1.66.1` | Apache-2.0 (Playwright); hub-authored `SKILL.md` + `scripts/live-qa.mjs` under root MIT |

## Notes

- **01** was cloned with sparse checkout of `.claude/skills/ui-ux-pro-max`; its `SKILL.md`,
  `data/`, `references/`, and `scripts/` are copied verbatim.
- **02** is the official `design-taste-frontend` skill shipped inside `Leonxlnx/taste-skill`
  (`skills/taste-skill/`). The full folder, including its `assets/`, `library/`, `references/`,
  `scripts/`, `subskills/`, and `tools/`, is vendored so the skill works offline.
- **03** is the official `shadcn` skill maintained inside the `shadcn-ui/ui` monorepo.
- **04** is the official `frontend-ui-engineering` skill from Addy Osmani's `agent-skills`.
- **05** is Paul Bakaus's `impeccable` skill; its launcher downloads/validates the pinned engine
  binary on first use (`scripts/engine-checksums.txt`, `scripts/VERSION`).
- **06** installs Playwright from npm (`https://github.com/microsoft/playwright` is the source
  repository) and Chromium via `npx playwright install chromium`; the live QA gate script is
  original to this hub.
- The MIT license for the hub's original files (`SKILL.md`, `README.md`, `scripts/`,
  `skills/06-live-browser-qa/SKILL.md`, `skills/06-live-browser-qa/scripts/live-qa.mjs`) is in
  `LICENSE`.
- Upstream repos were checked on 2026-12-26; stage 01 was refreshed to upstream
  `5e1febc244421e894ae354f2e8876978fda73977` on 2027-01-02. To refresh a vendored skill,
  re-clone the pinned upstream path and update this table with the new commit hash.

## Local install layout

`scripts/install-local.sh` copies the hub (single canonical copy per agent) into:

- `~/.agents/skills/ultimate-ui-engineering-hub/` — discovered by OpenCode (and other
  agent-compatible tools that scan `~/.agents/skills`).
- `~/.hermes/skills/software-development/ultimate-ui-engineering-hub/` — discovered by Hermes
  Agent.

It intentionally does **not** duplicate the hub under `~/.config/opencode/skills`, because
OpenCode scans both `~/.agents/skills` and `~/.config/opencode/skills`; installing in both would
register every skill twice. Legacy standalone copies that collide with the hub's six skills
(for example an older `~/.config/opencode/skills/ui-ux-pro-max`) are moved to
`~/.local/state/ultimate-ui-hub/backups/<timestamp>/` outside the scanned skill roots.
