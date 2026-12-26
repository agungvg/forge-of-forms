# DEVLOG — FORGE OF FORMS (solo, Agung Premana)

- **2026-12-26 — Chapter Zero begins.** Scouted Tripothon S1.5 (headline $100k,
  itemized cash $74.2k, submit 1–31 Jan 2027). Chose the one mechanic that makes
  Tripo the game instead of the garnish: prompt-to-3D as the core verb, wrapped
  in riddle-decoding so reading is gameplay.
- Built the full loop in one sitting: 8 seeded orders, 64 relic combinations,
  combo/reforge economy, moon timer, Free Forge sandbox, share-card PNG, local
  leaderboard. Pure logic split into `logic.js` so Node tests (22) run the exact
  code the browser runs.
- Relic renderer: procedural pseudo-3D canvas (form × material × aura, orbiting
  aura particles, rarity rays, forge burst) — labelled **Demo Forge** everywhere,
  because no Tripo key existed yet and faking proof is how you get disqualified.
- Wrote the real Tripo v3 adapter (`tools/tripo_generate.py`) + six hero prompts
  so the asset swap is a 15-minute job after registration/credit claim.
- Glossy coin logo (anvil + hammer + star), ticker, count-ups, scroll story,
  reduced-motion + sound toggles, mobile-first layout.
- Next: register → claim 25,000 credits → generate six relics in Studio/API →
  screenshot proof → swap manifest → record trailer → submit before 31 Jan.
