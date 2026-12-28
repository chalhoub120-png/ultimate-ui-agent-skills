#!/usr/bin/env bash
# Ultimate UI Engineering Hub — integrity + harmony verifier
#
# Verifies: structure, required files, unique skill names, local installs in
# sync with the repo, no duplicate skill names in any agent scan root, routing
# rules present, and Playwright available.

set -uo pipefail

HUB_NAME="ultimate-ui-engineering-hub"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
AGENTS_TARGET="$HOME/.agents/skills/$HUB_NAME"
HERMES_TARGET="$HOME/.hermes/skills/software-development/$HUB_NAME"

FAILURES=0
pass() { printf '  PASS  %s\n' "$*"; }
fail() { printf '  FAIL  %s\n' "$*" >&2; FAILURES=$((FAILURES + 1)); }

echo "== 1. Repository structure =="
EXPECTED_DIRS=(
  "skills/01-architect-system"
  "skills/02-visual-taste"
  "skills/03-component-factory"
  "skills/04-perf-engineering"
  "skills/05-strict-auditor"
  "skills/06-live-browser-qa"
)
for dir in "${EXPECTED_DIRS[@]}"; do
  if [[ -f "$ROOT_DIR/$dir/SKILL.md" ]]; then
    pass "$dir/SKILL.md present"
  else
    fail "$dir/SKILL.md missing"
  fi
done
[[ -f "$ROOT_DIR/SKILL.md" ]] && pass "root SKILL.md present" || fail "root SKILL.md missing"
[[ -x "$ROOT_DIR/skills/05-strict-auditor/scripts/impeccable" ]] && pass "Impeccable launcher executable" || fail "Impeccable launcher missing/not executable"
[[ -f "$ROOT_DIR/skills/06-live-browser-qa/scripts/live-qa.mjs" ]] && pass "Playwright live-qa script present" || fail "Playwright live-qa script missing"

echo "== 2. Skill names unique and expected inside repo =="
if python3 - "$ROOT_DIR" <<'PY'
import glob, os, re, sys
root = sys.argv[1]
files = [os.path.join(root, "SKILL.md")] + sorted(glob.glob(os.path.join(root, "skills", "*", "SKILL.md")))
names = {}
for f in files:
    text = open(f, encoding="utf-8").read(4000)
    m = re.search(r'^name:\s*["\']?([^\s"\'\n]+)', text, re.M)
    name = m.group(1) if m else "(missing-name)"
    names.setdefault(name, []).append(os.path.relpath(f, root))
expected = {"ultimate-ui-engineering-hub", "ui-ux-pro-max", "design-taste-frontend", "shadcn",
            "frontend-ui-engineering", "impeccable", "live-browser-qa"}
ok = True
for name, paths in sorted(names.items()):
    if len(paths) == 1:
        print(f"  PASS  {name} -> {paths[0]}")
    else:
        ok = False
        print(f"  FAIL  duplicate skill name {name}: {paths}")
missing = expected - set(names)
if missing:
    ok = False
    print(f"  FAIL  missing expected skill names: {sorted(missing)}")
sys.exit(0 if ok else 1)
PY
then
  pass "all 7 skill names unique and expected"
else
  fail "skill name uniqueness check failed"
fi

echo "== 3. Root protocol covers the four mandatory phases =="
for needle in "Phase 1" "Phase 2" "Phase 3" "Phase 4" "DESIGN.md" "HARMONY & INTEGRATION CONTRACT"; do
  if grep -q "$needle" "$ROOT_DIR/SKILL.md"; then
    pass "root SKILL.md mentions: $needle"
  else
    fail "root SKILL.md missing: $needle"
  fi
done

echo "== 4. Local installations in sync =="
for target in "$AGENTS_TARGET" "$HERMES_TARGET"; do
  if [[ ! -f "$target/SKILL.md" ]]; then
    fail "install missing: $target/SKILL.md (run scripts/install-local.sh)"
    continue
  fi
  if diff -qr -x '.git' -x 'node_modules' -x '__pycache__' -x '.ui-qa' -x '.opencode' -x 'AGENTS.md' -x 'graphify-out' "$ROOT_DIR" "$target" >/dev/null 2>&1; then
    pass "in sync: $target"
  else
    fail "out of sync with repo: $target (rerun scripts/install-local.sh)"
  fi
done

echo "== 5. No duplicate owned skills in any agent scan root =="
if python3 - "$HOME" <<'PY'
import os, re, sys
home = sys.argv[1]
owned = {"ultimate-ui-engineering-hub", "ui-ux-pro-max", "design-taste-frontend", "shadcn",
         "frontend-ui-engineering", "impeccable", "live-browser-qa"}
open_roots = [
    os.path.join(home, ".agents/skills"),
    os.path.join(home, ".config/opencode/skills"),
    os.path.join(home, ".opencode/skills"),
    os.path.join(home, ".claude/skills"),
]
hermes_roots = [os.path.join(home, ".hermes/skills")]
cfg = os.path.join(home, ".hermes/config.yaml")
if os.path.exists(cfg):
    lines = open(cfg, encoding="utf-8", errors="ignore").read().splitlines()
    in_ext = False
    for line in lines:
        if re.match(r'^\s*external_dirs:\s*$', line):
            in_ext = True
            continue
        if in_ext:
            m = re.match(r'^\s*-\s*(.+?)\s*$', line)
            if m:
                hermes_roots.append(os.path.expanduser(m.group(1).strip('"\'')))
                continue
            if line.strip() and not line.lstrip().startswith('#'):
                in_ext = False

def frontmatter_name(path, fallback):
    try:
        text = open(path, encoding='utf-8', errors='ignore').read(4000)
    except OSError:
        return fallback
    m = re.search(r'^name:\s*["\']?([^\s"\'\n]+)', text, re.M)
    return m.group(1) if m else fallback

def scan(roots, label):
    found = {}
    for root in roots:
        if not os.path.isdir(root):
            continue
        for dp, dn, fn in os.walk(root, followlinks=False):
            dn[:] = [d for d in dn if d not in ('.git', 'node_modules', '__pycache__', '.venv', 'venv')]
            if 'SKILL.md' not in fn:
                continue
            p = os.path.join(dp, 'SKILL.md')
            name = frontmatter_name(p, os.path.basename(dp))
            if name in owned:
                found.setdefault(name, []).append(p)
    ok = True
    print(f"  [{label}] scan roots: {', '.join(roots)}")
    for name in sorted(found):
        paths = sorted(found[name])
        if len(paths) == 1:
            print(f"  PASS  {name} -> {paths[0]}")
        else:
            ok = False
            print(f"  FAIL  {name} appears {len(paths)} times:")
            for p in paths:
                print(f"          - {p}")
    return ok

ok1 = scan(open_roots, "OpenCode roots")
ok2 = scan(hermes_roots, "Hermes roots")
agents_skills = os.path.realpath(os.path.join(home, ".agents/skills"))
for r in hermes_roots:
    if os.path.realpath(r) == agents_skills:
        ok2 = False
        print("  FAIL  Hermes external_dirs includes ~/.agents/skills; the hub would be registered twice")
sys.exit(0 if (ok1 and ok2) else 1)
PY
then
  pass "no duplicate owned skills in any agent scan root"
else
  fail "duplicate owned skills detected"
fi

echo "== 6. Routing rules installed =="
for f in "$HOME/.config/opencode/AGENTS.md" "$HOME/.hermes/SOUL.md"; do
  if [[ -f "$f" ]] && grep -q "ultimate-ui-engineering-hub" "$f"; then
    pass "routing rule present in $f"
  else
    fail "routing rule missing in $f (rerun scripts/install-local.sh)"
  fi
done

echo "== 7. Playwright available =="
PW_DIR="$HOME/.local/share/ultimate-ui-hub"
if [[ -d "$PW_DIR/node_modules/playwright" ]]; then
  pass "playwright package present at $PW_DIR/node_modules/playwright"
else
  fail "playwright package missing (run scripts/install-local.sh)"
fi
if find "$HOME/.cache/ms-playwright" -maxdepth 1 -type d -name 'chromium*' 2>/dev/null | grep -q .; then
  pass "Chromium browser binary present in ~/.cache/ms-playwright"
else
  fail "Chromium browser missing (run scripts/install-local.sh)"
fi

echo
if [[ "$FAILURES" -eq 0 ]]; then
  echo "VERIFY RESULT: PASS — hub is installed, synced, duplicate-free, and ready."
  exit 0
else
  echo "VERIFY RESULT: FAIL — $FAILURES problem(s) found above."
  exit 1
fi
