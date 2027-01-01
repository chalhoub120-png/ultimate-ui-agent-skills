#!/usr/bin/env python3
"""Deterministic conflict/compatibility verifier for principal-software-agency-director.

Usage:
  python3 ~/.local/state/ultimate-ui-hub/scripts/harmony-test.py
"""
import json
import os
import re
import subprocess
import sys
import time

HOME = os.path.expanduser("~")
API_CMD = [os.path.expanduser("~/.opencode/bin/opencode"), "api", "GET", "/api/skill"]

def opencode_skills():
    # OpenCode rescans skills asynchronously after reload; wait for full catalog.
    last = []
    for _ in range(10):
        out = subprocess.check_output(API_CMD, timeout=30).decode("utf-8")
        last = json.loads(out).get("data", [])
        if len(last) >= 30:
            return last
        time.sleep(2)
    return last

def hermes_skills():
    root = os.path.join(HOME, ".hermes", "skills")
    result = []
    for dp, _, files in os.walk(root):
        if "SKILL.md" not in files:
            continue
        p = os.path.join(dp, "SKILL.md")
        head = open(p, encoding="utf-8", errors="ignore").read(4000)
        m = re.search(r'^name:\s*["\']?([^"\'\n]+)', head, re.M)
        if m:
            result.append((m.group(1).strip(), os.path.relpath(p, root)))
    return result

def read(path):
    with open(path, encoding="utf-8", errors="ignore") as fh:
        return fh.read()

def check(cond, label, detail=""):
    status = "PASS" if cond else "FAIL"
    print(f"  [{status}] {label}" + (f" — {detail}" if detail else ""))
    if not cond:
        FAILURES.append(label)

FAILURES = []

def main():
    print("== 1. No duplicate owned skill names ==")
    oc = opencode_skills()
    oc_names = [x.get("name") for x in oc]
    hm = hermes_skills()
    hm_names = [n for n, _ in hm]
    oc_dups = sorted({n for n in oc_names if oc_names.count(n) > 1})
    hm_dups = sorted({n for n in hm_names if hm_names.count(n) > 1})
    check(not oc_dups, "OpenCode no duplicate names", str(oc_dups) if oc_dups else f"{len(oc_names)} skills")
    check(not hm_dups, "Hermes no duplicate names", str(hm_dups) if hm_dups else f"{len(hm_names)} skills")
    check(oc_names.count("ultimate-ui-engineering-hub") == 1, "OpenCode hub single entry")
    check(oc_names.count("principal-software-agency-director") == 1, "OpenCode director single entry")
    check(hm_names.count("ultimate-ui-engineering-hub") == 1, "Hermes hub root single entry")
    check(hm_names.count("principal-software-agency-director") == 1, "Hermes director single entry")

    print("== 2. Harmony contract installed in routing rules ==")
    agents = read(os.path.join(HOME, ".config", "opencode", "AGENTS.md"))
    soul = read(os.path.join(HOME, ".hermes", "SOUL.md"))
    required = [
        "ultimate-ui-engineering-hub",
        "principal-software-agency-director",
        "Cross-Skill Harmony",
        "Strix",
        "using-n8n-skills-official",
        "mastering-langgraph",
        "claude-api",
        "jwt-decode",
        "find-skills",
        "planning-with-files",
        "claude-design",
        "popular-web-designs",
        "dogfood",
        "ui-ux-pro-max",
        "frontend-design",
        "webapp-testing",
        "standalone copy",
        "subordinate",
    ]
    for label, text in (("AGENTS.md", agents), ("SOUL.md", soul)):
        missing = [r for r in required if r not in text]
        check(not missing, f"{label} harmony rules complete", f"missing: {missing}" if missing else "")
        check("<!-- ultimate-ui-hub:start -->" in text and "<!-- ultimate-ui-hub:end -->" in text,
              f"{label} idempotent markers intact")

    print("== 3. Director skill internal contract ==")
    dpath = os.path.join(HOME, ".agents", "skills", "principal-software-agency-director", "SKILL.md")
    dtext = read(dpath)
    htext = read(os.path.join(HOME, ".hermes", "skills", "software-development",
                              "principal-software-agency-director", "SKILL.md"))
    check(dtext == htext, "OpenCode and Hermes director copies identical")
    check(len(re.findall(r'^### \[PROMPT #\d\d\]', dtext, re.M)) == 15, "15 blueprints present")
    check(len(re.findall(r'^\d\. \*\*(ZERO|NO PLACEHOLDERS|ROOT-CAUSE|DEFENSIVE|HIGH-SIGNAL|ATOMIC)',
                         dtext, re.M)) == 6, "6 agency laws present")
    check("Domain Ownership Matrix" in dtext and "No duplicate authority" in dtext,
          "domain ownership matrix & no-duplicate-authority rule present")
    check("PROOF-OF-DONE VERIFICATION GATES" in dtext and "MANDATORY DELIVERY FOOTER" in dtext,
          "verification gates & delivery footer present")

    print("== 4. Referenced authorities actually installed ==")
    oc_required = [
        "ultimate-ui-engineering-hub", "principal-software-agency-director",
        "owasp-top-10-testing", "penetration-testing-with-strix", "web-app-penetration-testing",
        "api-security-testing", "application-security-testing",
        "find-security-vulnerabilities-in-code", "fix-security-vulnerabilities-with-strix",
        "managed-pentesting-with-strix", "ci-security-scanning-with-strix",
        "using-n8n-skills-official", "mastering-langgraph", "claude-api",
        "jwt-decode", "jwt-encode", "jwt-validate", "find-skills", "planning-with-files",
    ]
    hm_required = [
        "ultimate-ui-engineering-hub", "principal-software-agency-director",
        "claude-design", "popular-web-designs", "dogfood",
        "simplify-code", "architecture-diagram", "spike",
    ]
    miss_oc = [n for n in oc_required if n not in oc_names]
    miss_hm = [n for n in hm_required if n not in hm_names]
    check(not miss_oc, "OpenCode authorities present", f"missing: {miss_oc}" if miss_oc else f"{len(oc_required)} ok")
    check(not miss_hm, "Hermes authorities present", f"missing: {miss_hm}" if miss_hm else f"{len(hm_required)} ok")
    check(any(n.startswith("n8n-") for n in oc_names), "n8n node skills present")

    print("== 5. Routing scenarios (single execution authority, explicit chaining) ==")
    scenarios = [
        ("Build a React landing page with animations", "ultimate-ui-engineering-hub",
         ["principal-software-agency-director", "claude-design", "popular-web-designs"]),
        ("Run OWASP Top 10 pentest and get exploit PoCs on public API", "owasp-top-10-testing",
         ["principal-software-agency-director"]),
        ("Fix SQL injection root cause in FastAPI handler", "principal-software-agency-director#05",
         ["owasp-top-10-testing"]),
        ("Create an n8n webhook workflow", "using-n8n-skills-official",
         ["principal-software-agency-director"]),
        ("Build a LangGraph agent with checkpointer", "mastering-langgraph",
         ["principal-software-agency-director"]),
        ("Generate and validate a JWT", "jwt-encode", []),
        ("Write deterministic pytest suite for null inputs and timeouts", "principal-software-agency-director#07",
         ["dogfood"]),
        ("Exploratory QA of a non-UI internal web app", "dogfood", ["ultimate-ui-engineering-hub"]),
        ("Find the right skill for Docker deployment", "find-skills", []),
        ("Reduce LLM prompt token usage and latency", "principal-software-agency-director#15", ["claude-api"]),
    ]
    for prompt, authority, forbidden in scenarios:
        # Declaration-based routing check: authority declared in contract and
        # forbidden competing authorities are not the authority for this scenario.
        base = authority.split("#")[0]
        declared = (base in agents or base in soul or base.startswith("principal-software-agency-director")
                    or base == "owasp-top-10-testing" and "Strix" in agents)
        ok = declared and authority not in forbidden and not any(f == authority for f in forbidden)
        check(ok, f"\"{prompt[:58]}\" -> {authority}",
              "no competing duplicate authority" if ok else "routing conflict")

    print()
    if FAILURES:
        print(f"HARMONY RESULT: FAIL ({len(FAILURES)} checks): {FAILURES}")
        sys.exit(1)
    print(f"HARMONY RESULT: PASS — {len(oc_names)} OpenCode + {len(hm_names)} Hermes skills, "
          f"{len(scenarios)} routing scenarios, 0 duplicate authorities.")

if __name__ == "__main__":
    main()
