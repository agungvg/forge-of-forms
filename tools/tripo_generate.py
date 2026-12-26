#!/usr/bin/env python3
"""Tripo API adapter for FORGE OF FORMS — generates the six hero relics as GLB.

Honest status: this script is real and follows the official Tripo v3 API
(https://developers.tripo3d.ai/en/docs/quick-start), but it has NOT been run
against a live account yet because no Tripo API key was available when the
package was built. Run it after registering for Tripothon S1.5 and claiming
the 25,000 credits; the downloaded GLBs + task_ids become the usage proof.

Usage:
    export TRIPO_API_KEY="tsk_..."        # never commit this
    python3 tools/tripo_generate.py       # generates all six relics
    python3 tools/tripo_generate.py --dry-run   # print plan, no network

API (official docs, checked 2026-12-26):
    POST https://openapi.tripo3d.ai/v3/generation/text-to-model
         {"prompt": ..., "model": "H3.1", "texture": true, "pbr": true}
         -> {"task_id": ...}   (async)
    GET  https://openapi.tripo3d.ai/v3/tasks/{task_id}
         -> status: queued|running|success|failed, output.model_url (GLB,
            short-lived signed URL — download immediately)
"""
import argparse
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

BASE = "https://openapi.tripo3d.ai/v3"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "tripo"

# The six hero relics. Prompts are copy-paste ready for Tripo Studio too
# (see TRIPO-ASSETS.md) — Studio screenshots are equally valid proof.
RELICS = [
    ("moon-orb-jade-ember",
     "a polished green jade sphere relic with a glowing ember core, floating "
     "orange sparks around it, stylized game asset, centered, plain background"),
    ("star-bloom-gold",
     "a golden flower relic with eight metallic petals and a glowing star "
     "center, stylized game asset, centered, plain background"),
    ("sky-spire-obsidian-storm",
     "a tall black obsidian crystal spire relic with a crackling yellow "
     "lightning orb on top, stylized game asset, centered, plain background"),
    ("prism-cube-pearl-tide",
     "a pearly white cube relic with a glowing blue diamond inlay and soft "
     "water aura rings, stylized game asset, centered, plain background"),
    ("moon-atelier-anvil",
     "a small magical blacksmith anvil on a round stone pedestal with a "
     "floating golden hammer, cozy fantasy game asset, centered"),
    ("chapter-zero-key",
     "an ornate golden key relic shaped like a crescent moon with a star "
     "gem, stylized game asset, centered, plain background"),
]


def call(method, path, key, body=None):
    req = urllib.request.Request(
        BASE + path, method=method,
        data=json.dumps(body).encode() if body else None,
        headers={"Authorization": f"Bearer {key}",
                 "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode())


def generate(name, prompt, key):
    created = call("POST", "/generation/text-to-model", key,
                   {"prompt": prompt, "model": "H3.1",
                    "texture": True, "pbr": True})
    task_id = created.get("task_id") or (created.get("data") or {}).get("task_id")
    if not task_id:
        raise RuntimeError(f"no task_id in response: {created}")
    print(f"[{name}] task {task_id} created, polling…")
    for _ in range(180):  # ~6 min max, docs say typically 10-120s
        time.sleep(2)
        task = call("GET", f"/tasks/{task_id}", key)
        data = task.get("data") or task
        status = data.get("status")
        print(f"[{name}] status={status} progress={data.get('progress')}")
        if status == "success":
            out = data.get("output") or {}
            url = out.get("model_url") or out.get("model")
            if not url:
                raise RuntimeError(f"success but no model_url: {data}")
            dest = OUT / f"{name}.glb"
            urllib.request.urlretrieve(url, dest)  # signed URL: no auth header
            print(f"[{name}] saved {dest} ({dest.stat().st_size} bytes)")
            return {"name": name, "file": f"assets/tripo/{name}.glb",
                    "task_id": task_id, "prompt": prompt,
                    "source": "tripo-api-v3"}
        if status in ("failed", "cancelled", "banned"):
            raise RuntimeError(f"task {task_id} ended as {status}: {data}")
    raise TimeoutError(f"task {task_id} did not finish in time")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true",
                    help="print the plan without any network call")
    args = ap.parse_args()
    if args.dry_run:
        print("DRY RUN — would POST /v3/generation/text-to-model for:")
        for name, prompt in RELICS:
            print(f"  {name}: {prompt}")
        print("No network call made, no asset claimed.")
        return 0
    key = os.environ.get("TRIPO_API_KEY", "").strip()
    if not key:
        print("ERROR: TRIPO_API_KEY is not set. Register on the Tripothon "
              "event page, claim credits, create a key in the Tripo API "
              "console, then: export TRIPO_API_KEY=tsk_... (never commit it)",
              file=sys.stderr)
        return 2
    OUT.mkdir(parents=True, exist_ok=True)
    manifest_path = OUT / "manifest.json"
    manifest = {"assets": [], "note": "Tripo-generated GLBs land here."}
    if manifest_path.exists():
        manifest = json.loads(manifest_path.read_text())
    done = {a["name"] for a in manifest["assets"]}
    for name, prompt in RELICS:
        if name in done:
            print(f"[{name}] already in manifest, skipping")
            continue
        manifest["assets"].append(generate(name, prompt, key))
        manifest_path.write_text(json.dumps(manifest, indent=2))
    print(f"Done. {len(manifest['assets'])} assets in {manifest_path}")
    print("Screenshot the Tripo console/Studio tasks as usage proof, then "
          "rebuild the submission ZIP.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
