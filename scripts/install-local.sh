#!/usr/bin/env bash
# Ultimate UI Engineering Hub — local installer / activator
#
# Installs ONE canonical copy of the hub per agent (no duplicate skill names),
# removes legacy conflicting copies into a backup outside scanned roots, adds
# idempotent routing rules to the agents' global instructions, and makes sure
# Playwright + Chromium are available for Phase 4.
#
# Usage: bash scripts/install-local.sh [--skip-playwright] [--no-routing]

set -euo pipefail

HUB_NAME="ultimate-ui-engineering-hub"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
STATE_DIR="$HOME/.local/state/ultimate-ui-hub"
BACKUP_DIR="$STATE_DIR/backups/$STAMP"
PW_DIR="$HOME/.local/share/ultimate-ui-hub"

AGENTS_TARGET="$HOME/.agents/skills/$HUB_NAME"
HERMES_TARGET="$HOME/.hermes/skills/software-development/$HUB_NAME"

SKIP_PLAYWRIGHT=0
NO_ROUTING=0
for arg in "$@"; do
  case "$arg" in
    --skip-playwright) SKIP_PLAYWRIGHT=1 ;;
    --no-routing) NO_ROUTING=1 ;;
    -h|--help)
      sed -n '2,12p' "$0"
      exit 0
      ;;
    *) echo "Unknown option: $arg" >&2; exit 2 ;;
  esac
done

say() { printf '[ultimate-ui-hub] %s\n' "$*"; }
warn() { printf '[ultimate-ui-hub] WARN: %s\n' "$*" >&2; }

# Skill names owned by the hub. Any other copy found directly in an agent's
# skill root would shadow or duplicate the hub's copy, so it is moved away.
OWNED_NAMES=(
  "$HUB_NAME"
  "ui-ux-pro-max"
  "design-taste-frontend"
  "shadcn"
  "frontend-ui-engineering"
  "impeccable"
  "live-browser-qa"
)

is_owned_name() {
  local candidate="$1"
  for name in "${OWNED_NAMES[@]}"; do
    [[ "$candidate" == "$name" ]] && return 0
  done
  return 1
}

frontmatter_name() {
  local file="$1"
  python3 - "$file" <<'PY' 2>/dev/null || true
import re, sys
try:
    text = open(sys.argv[1], encoding="utf-8", errors="ignore").read(5000)
except OSError:
    sys.exit(0)
m = re.search(r'^name:\s*["\']?([^\s"\'\n]+)', text, re.M)
if m:
    print(m.group(1))
PY
}

# Move legacy / duplicate copies out of agent skill roots (never the destinations).
cleanup_duplicates() {
  local scan_roots=(
    "$HOME/.config/opencode/skills"
    "$HOME/.opencode/skills"
    "$HOME/.agents/skills"
    "$HOME/.hermes/skills"
    "$HOME/.claude/skills"
  )
  local moved=0
  local root skilldir name rel dest
  for root in "${scan_roots[@]}"; do
    [[ -d "$root" ]] || continue
    # Check the hub directory itself plus one level deeper (category layout in Hermes).
    while IFS= read -r -d '' skilldir; do
      # Never touch the live destinations.
      [[ "$(cd "$skilldir" 2>/dev/null && pwd -P)" == "$(mkdir -p "$AGENTS_TARGET" && cd "$AGENTS_TARGET" && pwd -P)" ]] && continue
      [[ "$(cd "$skilldir" 2>/dev/null && pwd -P)" == "$(mkdir -p "$HERMES_TARGET" && cd "$HERMES_TARGET" && pwd -P)" ]] && continue
      # Skip nested files inside a hub copy (keep going only for real skill roots).
      case "$skilldir" in
        */"$HUB_NAME"/*) continue ;;
      esac
      name="$(frontmatter_name "$skilldir/SKILL.md")"
      [[ -n "$name" ]] || name="$(basename "$skilldir")"
      if is_owned_name "$name"; then
        rel="${skilldir#"$HOME"/}"
        dest="$BACKUP_DIR/$rel"
        mkdir -p "$(dirname "$dest")"
        mv "$skilldir" "$dest"
        say "Moved legacy duplicate out of scan path: $skilldir -> $dest"
        moved=$((moved + 1))
      fi
    done < <(find "$root" -maxdepth 3 -name SKILL.md -not -path '*/node_modules/*' -not -path '*/.git/*' -printf '%h\0' 2>/dev/null)
  done
  say "Legacy duplicate cleanup complete ($moved moved)."
}

# Copy the hub to one destination, excluding VCS/deps/runtime artifacts.
# Staging lives outside every agent scan root so watchers never observe
# half-copied trees; the final move within $HOME is atomic.
copy_hub() {
  local target="$1"
  local staging="$STATE_DIR/staging/${HUB_NAME}.$$.$RANDOM"
  rm -rf "$staging"
  mkdir -p "$staging"
  tar -C "$ROOT_DIR" \
    --exclude='./.git' \
    --exclude='./node_modules' \
    --exclude='./.ui-qa' \
    --exclude='./.taste-skill' \
    --exclude='./.opencode' \
    --exclude='./AGENTS.md' \
    --exclude='./graphify-out' \
    --exclude='__pycache__' \
    --exclude='*.pyc' \
    -cf - . | tar -C "$staging" -xf -
  chmod +x "$staging/scripts/"*.sh \
           "$staging/skills/05-strict-auditor/scripts/impeccable" \
           "$staging/skills/06-live-browser-qa/scripts/live-qa.mjs" 2>/dev/null || true
  rm -rf "$target"
  mkdir -p "$(dirname "$target")"
  mv "$staging" "$target"
  rmdir "$STATE_DIR/staging" 2>/dev/null || true
  say "Installed hub copy -> $target"
}

# Upsert a routing block in a global instruction file (idempotent, marker-based).
upsert_routing_block() {
  local file="$1"
  mkdir -p "$(dirname "$file")"
  python3 - "$file" <<'PY'
import os, sys
path = sys.argv[1]
start = "<!-- ultimate-ui-hub:start -->"
end = "<!-- ultimate-ui-hub:end -->"
block = f"""{start}
## UI Task Routing (mandatory)

For any UI, frontend, web design, landing page, dashboard, component, design-system, redesign,
responsive, accessibility, visual-audit, or browser-QA task, load and follow the
`ultimate-ui-engineering-hub` skill. It enforces four mandatory phases in order:
1) DESIGN.md from skills 01 + 02 before any UI code;
2) build strictly with skills 03 + 04;
3) Impeccable audit with skill 05;
4) Playwright live QA at desktop + mobile with skill 06 before delivery.
Never start UI code before DESIGN.md exists and never deliver UI before the live QA gate passes.

## Cross-Skill Harmony (mandatory, duplicate-free)

- `principal-software-agency-director` owns the interactive 15-prompt intake, routing, and proof-of-done gates for non-UI engineering work; for UI work it orchestrates around the hub and never overrides hub gates.
- Security: dedicated Strix skills (e.g. `owasp-top-10-testing`, `penetration-testing-with-strix`, `web-app-penetration-testing`, `api-security-testing`, `fix-security-vulnerabilities-with-strix`) own live exploitation, PoC, and scan execution; director prompt `#05` consumes validated findings, hardens the root cause, then chains Strix re-verification. Never emit duplicate security verdicts.
- Automation: `using-n8n-skills-official` plus relevant `n8n-*` own n8n implementation; `mastering-langgraph` owns LangGraph implementation; director `#04` owns intake, pipeline, and error/fallback matrix.
- SDK/auth primitives: `claude-api` and `jwt-decode`/`jwt-encode`/`jwt-validate` own their APIs; never invent flags or hand-roll crypto.
- Discovery & planning: use `find-skills` to resolve overlapping skills before starting; `planning-with-files` may support multi-step non-UI work.
- On Hermes: `claude-design` and `popular-web-designs` defer to the hub for end-to-end UI tasks (reference inside Phase 1/2 only if requested); `dogfood` owns non-UI exploratory web QA while hub Phase 4 owns UI live QA and director `#07` owns deterministic test suites; `simplify-code`, `architecture-diagram`, and `spike` support `#03`/`#06`/`#09` without replacing their verification gates.
- UI hub ownership: `ui-ux-pro-max` exists only as stage 01 inside `ultimate-ui-engineering-hub`; never install or load a standalone copy. Optional `frontend-design` is a subordinate Phase 1 checklist under stage 02 (`design-taste-frontend`) and `webapp-testing` is a subordinate Phase 4 functional-flow helper under stage 06 (`live-browser-qa`); neither may replace a hub stage, override `DESIGN.md`, or issue a competing verdict.
- Never load two competing skills for the same decision; chain them with explicit handoffs and a single final verdict.
{end}"""
existing = ""
if os.path.exists(path):
    with open(path, encoding="utf-8", errors="ignore") as fh:
        existing = fh.read()
if start in existing and end in existing:
    before = existing[: existing.index(start)]
    after = existing[existing.index(end) + len(end):]
    new = before + block + after
else:
    sep = "" if (not existing or existing.endswith("\n")) else "\n"
    gap = "" if not existing else "\n"
    new = existing + sep + gap + block + "\n"
if new != existing:
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(new)
    print(f"Routing rule updated: {path}")
else:
    print(f"Routing rule already up to date: {path}")
PY
}

ensure_playwright() {
  local need_install=0
  if [[ ! -d "$PW_DIR/node_modules/playwright" ]]; then
    need_install=1
  fi
  if [[ ! -d "$HOME/.cache/ms-playwright" ]] || ! find "$HOME/.cache/ms-playwright" -maxdepth 1 -type d -name 'chromium*' | grep -q .; then
    need_install=1
  fi
  if [[ "$need_install" -eq 1 ]]; then
    say "Installing Playwright + Chromium into $PW_DIR (first run can take a few minutes)..."
    mkdir -p "$PW_DIR"
    if [[ ! -f "$PW_DIR/package.json" ]]; then
      (cd "$PW_DIR" && npm init -y >/dev/null 2>&1)
    fi
    (cd "$PW_DIR" && npm install --no-audit --no-fund playwright@^1.66.1)
    (cd "$PW_DIR" && npx playwright install chromium)
  else
    say "Playwright + Chromium already present in $PW_DIR."
  fi
}

say "Source repo: $ROOT_DIR"
mkdir -p "$AGENTS_TARGET" "$HERMES_TARGET"

cleanup_duplicates

copy_hub "$AGENTS_TARGET"
copy_hub "$HERMES_TARGET"

if [[ "$NO_ROUTING" -eq 0 ]]; then
  upsert_routing_block "$HOME/.config/opencode/AGENTS.md"
  upsert_routing_block "$HOME/.hermes/SOUL.md"
fi

if [[ "$SKIP_PLAYWRIGHT" -eq 0 ]]; then
  ensure_playwright
else
  warn "Skipping Playwright installation (--skip-playwright). Phase 4 requires it."
fi

mkdir -p "$STATE_DIR"
cat > "$STATE_DIR/install.json" <<JSON
{
  "hub": "$HUB_NAME",
  "source": "$ROOT_DIR",
  "installedAt": "$STAMP",
  "targets": [
    "$AGENTS_TARGET",
    "$HERMES_TARGET"
  ],
  "playwrightDir": "$PW_DIR",
  "legacyBackups": "$BACKUP_DIR"
}
JSON

say "Local installation complete."
say "  OpenCode / cross-agent : $AGENTS_TARGET"
say "  Hermes Agent           : $HERMES_TARGET"
say "Run 'bash \"$ROOT_DIR/scripts/verify-hub.sh\"' to verify integrity and absence of duplicates."
