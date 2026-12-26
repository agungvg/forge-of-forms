# ⚒ FORGE OF FORMS — Chapter Zero

**Read the riddle. Forge the relic.**

A 3–5 minute browser game for **Tripothon S1.5 Game Jam: Chapter Zero** (Tripo AI).
Solo build by Agung Premana ([@agungvg](https://github.com/agungvg)).
Track: **Casual & Simulation** (alternate: Puzzle & Strategy).

![Forge of Forms coin logo](assets/logo.png)

## Play

Open `index.html` in any modern browser — or play the hosted build (GitHub Pages).
No sign-up, no wallet, no build step, works offline after load, mobile-first.

Eight customers visit the Moon Atelier before dawn. Each describes a 3D relic
**in riddles, never by name** — *"round as a full moon, green as a river stone,
sparks like campfire fireflies."* Decode the form, material and aura, choose your
three prompt chips, hit **FORGE**, and deliver before their patience (the moon
timer) runs out.

- **64 relic combinations** (4 forms × 4 materials × 4 auras)
- Perfect forge pays reward + 40 + time left + combo bonus; 2/3 still earns
- **3 reforges** per shift — spend them like gold
- **Seed of the day**: everyone gets the same shift today; share your score
- **Free Forge sandbox**: type any prompt, get a deterministic relic + collection
- Share-card PNG export, local leaderboard, sound toggle (muted by default),
  reduced-motion support

## The Tripo story (honest)

The game's core verb *is* text-to-3D generation: prompt → parse → sculpt → paint
→ polish → relic. Two generators plug into that verb:

| Generator | Status |
|---|---|
| **Demo Forge** (procedural, in-browser) | ✅ Running today, labelled everywhere it appears |
| **Tripo API / Studio assets** | ⏳ Adapter ready, **no asset claimed yet** — no Tripo account/API key was available when this package was built |

`tools/tripo_generate.py` calls the real Tripo v3 API
(`POST /v3/generation/text-to-model`, poll `GET /v3/tasks/{id}`, download GLB)
using `TRIPO_API_KEY` from the environment and writes `assets/tripo/manifest.json`,
which the game page loads automatically. Six hero-relic prompts are ready to
copy-paste into Tripo Studio as an alternative — see
[TRIPO-ASSETS.md](TRIPO-ASSETS.md). After registering and claiming the 25,000
jam credits, generating the assets + proof screenshots takes ~15 minutes.

**Nothing in this repo fakes Tripo usage, results, or proof.**

## Run / test

```bash
# play: just open index.html, or
python3 -m http.server 8000   # then http://localhost:8000

# tests (pure logic, no deps)
node tests/test.mjs           # 22 tests

# Tripo adapter plan (no network, no key needed)
python3 tools/tripo_generate.py --dry-run
```

## Structure

```
index.html          page + game screens
style.css           atelier theme, mobile-first, reduced-motion
logic.js            pure game logic (shared by browser + tests)
game.js             canvas relic renderer, state machine, share card
assets/logo.png     glossy coin logo (anvil + hammer + star)
assets/cover.png    submission cover art
assets/tripo/       manifest.json (+ GLBs after Tripo generation)
tools/tripo_generate.py   Tripo v3 API adapter
tests/test.mjs      22 logic tests
screenshots/        PNG screenshots of the real build
```

## Submission package

`PITCH.md` · `POC-REPORT.md` · `DEMO-SCRIPT.md` · `SUBMISSION-DRAFT.md` ·
`DEVLOG.md` · `TRIPO-ASSETS.md`

Jam: submit 1–31 Jan 2027 (closes 31 Jan 23:59 UTC+8) on the
[official event page](https://studio.tripo3d.ai/event/gamejam-2027).
Headline pool $100,000; itemized cash $74,200 (Global $10k/$8k/$5k, 4 tracks
$2k/$1.8k/$1.5k, up to 20 Outstanding $1k, specials incl. Best Solo $2k).
