#!/usr/bin/env python3
"""Fail if a pinned (sticky) phone section opens a gap under the header.

The scroll-led sections (reviews deck, "How it works" chat, and so on) pin to the screen on phones. Their
height follows the screen, not their content, so shorter content or a taller phone leaves empty space. This
check pins each section at several phone sizes and measures the space between the header and the first
visible piece of content. Run it against a local build before opening a PR that touches them:

    npm run build && npx next start -p 3101 &
    python3 scripts/check-pinned-gaps.py http://localhost:3101

Needs Playwright for Python and Chrome at /usr/bin/google-chrome (set CHROME to change).
"""
import os
import sys

from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3101").rstrip("/")
PAGES = ["/locations/bristol", "/locations/southampton"]
SIZES = [(360, 640), (390, 844), (430, 932), (393, 852)]
# Most space allowed between the bottom of the header and the first visible content, in px.
MAX_GAP = 72

FIND = """
() => [...document.querySelectorAll('*')]
  .filter((el) => { const c = getComputedStyle(el); return c.position === 'sticky' && el.offsetHeight > 300; })
  .map((el) => el.parentElement.getBoundingClientRect().top + scrollY - el.getBoundingClientRect().top + el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).top))
"""

MEASURE = """
(i) => {
  const stage = [...document.querySelectorAll('*')].filter((el) => { const c = getComputedStyle(el); return c.position === 'sticky' && el.offsetHeight > 300; })[i];
  const header = document.querySelector('header').getBoundingClientRect().bottom;
  const tops = [...stage.querySelectorAll('h1,h2,h3,p,a,li,svg')]
    .filter((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && getComputedStyle(el).visibility !== 'hidden' && Number(getComputedStyle(el).opacity) > 0.5; })
    .map((el) => el.getBoundingClientRect().top);
  return { header, first: Math.min(...tops), name: (stage.querySelector('h2') || {}).textContent };
}
"""

failures = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
    for path in PAGES:
        for w, h in SIZES:
            page = browser.new_page(viewport={"width": w, "height": h})
            page.goto(BASE + path, wait_until="networkidle")
            try:
                page.get_by_text("Reject", exact=True).first.click(timeout=2000)
            except Exception:
                pass
            page.wait_for_timeout(1500)
            page.evaluate("document.documentElement.style.scrollBehavior='auto'")
            starts = page.evaluate(FIND)
            for i, start in enumerate(starts):
                page.evaluate(f"window.scrollTo(0, {start} + {h} * 0.3)")
                page.wait_for_timeout(600)
                m = page.evaluate(MEASURE, i)
                gap = m["first"] - m["header"]
                ok = gap <= MAX_GAP
                print(f"{'ok  ' if ok else 'FAIL'} {path} {w}x{h} section {i + 1} ({(m['name'] or '').strip()[:30]!r}): {gap:.0f}px under the header")
                if not ok:
                    failures.append((path, w, h, i + 1, gap))
            page.close()
    browser.close()

sys.exit(1 if failures else 0)
