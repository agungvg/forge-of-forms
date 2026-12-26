# POC REPORT — verification evidence (2026-12-26)

## What was actually run
- `node tests/test.mjs` → **ALL 22 TESTS PASSED** (shift structure, seed
  determinism, clue non-leakage + uniqueness, scoring incl. caps/floors,
  perfect-shift winnability 1,826 coins ≥ 1,500 top-rank gate, max shift
  344s inside the 3–15 min window, Free Forge determinism/rarities).
- `python3 tools/tripo_generate.py --dry-run` → prints the six-relic plan,
  **no network call, no asset claimed**.
- `python3 tools/tripo_generate.py` without `TRIPO_API_KEY` → exits 2 with
  registration instructions (fails closed, never fakes a generation).
- Headless-Chromium playthrough (screenshots/ + demo video): hero → order →
  perfect forge → delivery → end screen → Free Forge, desktop + mobile widths.
- Secret grep over the repo: clean (no keys/tokens/.env; key is env-only).

## Rules cross-check (official page + itch mirror, checked 2026-12-26)
- Solo or team 2–5 ✓ solo · one primary track ✓ Casual & Simulation
- 3–15 min playable HTML/Web ✓ ~3–5 min, static ZIP-able (index.html at root)
- Must use Tripo Studio/API + proof ⚠️ **adapter ready, proof pending
  registration** — the one open gate, by design not faked
- Devlog ✓ DEVLOG.md · gameplay video ✓ demo.mp4 (script in DEMO-SCRIPT.md)
- Beyond Chapter Zero trailer 30–90s: script ready, record after Tripo swap
- Submit 1–31 Jan 2027, closes 31 Jan 23:59 UTC+8, on the Tripo event page
  (itch.io is supplementary); awards 15 Mar 2027
- Prizes: headline $100,000 pool; itemized cash $74,200

## Known limits
- Relics are pseudo-3D canvas renders until Tripo GLBs land in the manifest.
- Leaderboard/gallery are localStorage-only (no backend, no tracking).
- Peer-review duty after submission (per jam rules) is on the entrant.
