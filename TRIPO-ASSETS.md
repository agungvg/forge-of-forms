# TRIPO-ASSETS — the 15-minute swap (do this after registering)

## Route A — Tripo Studio (also produces screenshot proof)
1. Register on https://studio.tripo3d.ai/event/gamejam-2027 and submit the
   credit application form → 25,000 Tripo Studio/API credits.
2. In Tripo Studio, text-to-3D each prompt below. Screenshot each generation
   (prompt + result visible) — that is the usage proof.
3. Download each GLB into `assets/tripo/` with the listed filename.
4. Add entries to `assets/tripo/manifest.json`:
   `{"name":"moon-orb-jade-ember","file":"assets/tripo/moon-orb-jade-ember.glb","source":"tripo-studio"}`
5. Reload the game — the Tripo section lists the assets automatically.
   Re-zip for submission.

## Route B — Tripo API (adapter included)
```bash
export TRIPO_API_KEY="tsk_..."   # from the Tripo API console; never commit
python3 tools/tripo_generate.py  # creates tasks, polls, downloads GLBs,
                                 # writes manifest with task_ids as proof
```

## The six hero relics (prompts)
1. **moon-orb-jade-ember** — a polished green jade sphere relic with a glowing
   ember core, floating orange sparks around it, stylized game asset, centered,
   plain background
2. **star-bloom-gold** — a golden flower relic with eight metallic petals and a
   glowing star center, stylized game asset, centered, plain background
3. **sky-spire-obsidian-storm** — a tall black obsidian crystal spire relic with
   a crackling yellow lightning orb on top, stylized game asset, centered,
   plain background
4. **prism-cube-pearl-tide** — a pearly white cube relic with a glowing blue
   diamond inlay and soft water aura rings, stylized game asset, centered,
   plain background
5. **moon-atelier-anvil** — a small magical blacksmith anvil on a round stone
   pedestal with a floating golden hammer, cozy fantasy game asset, centered
6. **chapter-zero-key** — an ornate golden key relic shaped like a crescent moon
   with a star gem, stylized game asset, centered, plain background

API reference used: POST https://openapi.tripo3d.ai/v3/generation/text-to-model,
GET https://openapi.tripo3d.ai/v3/tasks/{task_id} (official quick-start,
checked 2026-12-26). Signed model URLs are short-lived — download immediately
(the adapter does).
