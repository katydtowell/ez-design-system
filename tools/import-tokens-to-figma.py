#!/usr/bin/env python3
"""
Import the EZFacility design tokens into a Figma library file as native variables.

Reads:    ../assets/downloads/ezfacility-tokens.json
Posts to: https://api.figma.com/v1/files/<FILE_KEY>/variables

Creates three variable collections:
  · Color & Surface  — with Light + Dark modes. Tokens ending in `-light` /
                       `-dark` are merged into a single variable with two
                       mode values (e.g. text/primary-light + text/primary-dark
                       become one `text/primary` variable).
  · Numeric          — radius, spacing, fontSize. One mode. Float type.
  · Type             — fontFamily, fontWeight. One mode. String type.

Skips: boxShadow + motion tokens (Figma variables don't support those types).

USAGE:
    export FIGMA_TOKEN=figd_xxx_personal_access_token
    export FIGMA_FILE_KEY=ABCdefGhi123                 # from the file URL
    python import-tokens-to-figma.py

GET A FIGMA TOKEN:
    Figma → top-right avatar → Settings → Personal access tokens →
    Generate new token. Scopes needed: "File content" (read) and
    "Variables" (read + write).

GET THE FILE KEY:
    Open your library file in Figma. The URL looks like
    https://www.figma.com/design/ABCdefGhi123/EZFacility-Library?...
    The FILE_KEY is the alphanumeric segment between /design/ and the
    next /.
"""

from __future__ import annotations
import json
import os
import re
import sys
import uuid
from pathlib import Path

try:
    import requests
except ImportError:
    print("ERROR: This script needs the 'requests' library. Install with:")
    print("    pip install requests")
    sys.exit(1)


TOKENS_PATH = Path(__file__).resolve().parent.parent / "assets" / "downloads" / "ezfacility-tokens.json"
FIGMA_API   = "https://api.figma.com"


# ────────────────────────────────────────────────────────────────────────────
# Color helpers — Figma wants colors in {r, g, b, a} with 0..1 floats
# ────────────────────────────────────────────────────────────────────────────
def hex_to_rgba(value: str) -> dict:
    """Accept '#rgb', '#rrggbb', 'rgba(r,g,b,a)' → {r, g, b, a} normalised 0..1."""
    s = value.strip()
    if s.startswith("rgba") or s.startswith("rgb"):
        nums = re.findall(r"[\d.]+", s)
        r, g, b = (int(nums[i]) / 255.0 for i in range(3))
        a = float(nums[3]) if len(nums) > 3 else 1.0
        return {"r": r, "g": g, "b": b, "a": a}
    h = s.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return {
        "r": int(h[0:2], 16) / 255.0,
        "g": int(h[2:4], 16) / 255.0,
        "b": int(h[4:6], 16) / 255.0,
        "a": 1.0,
    }


# ────────────────────────────────────────────────────────────────────────────
# Walk the Tokens Studio JSON and bucket each token by collection + type
# ────────────────────────────────────────────────────────────────────────────
def flatten(node, prefix=""):
    """Yield (path, $type, $value) for every leaf token."""
    for key, val in node.items():
        if not isinstance(val, dict):
            continue
        if "$value" in val:
            yield f"{prefix}{key}", val.get("$type", ""), val["$value"]
        else:
            yield from flatten(val, prefix=f"{prefix}{key}/")


def categorise(tokens_json: dict):
    """Return three collections of tokens ready to map to Figma variables."""
    color_tokens = {}      # {logical_name: {"light": value | None, "dark": value | None}}
    numeric_tokens = {}    # {name: float_value}
    string_tokens = {}     # {name: str_value}

    for path, ttype, value in flatten(tokens_json["global"]):
        # Strip the category prefix
        name = path  # e.g. "color/primary-on-dark"

        if ttype == "color":
            # Detect -light / -dark suffix and merge into a single variable
            mode = None
            base = name
            if name.endswith("-dark"):
                mode = "dark"
                base = name[: -len("-dark")]
            elif name.endswith("-light"):
                mode = "light"
                base = name[: -len("-light")]
            entry = color_tokens.setdefault(base, {"light": None, "dark": None})
            if mode is None:
                # Mode-agnostic: applies to both modes
                entry["light"] = value
                entry["dark"] = value
            else:
                entry[mode] = value
        elif ttype in ("borderRadius", "spacing", "fontSizes", "sizing", "dimension"):
            try:
                numeric_tokens[name] = float(value)
            except (TypeError, ValueError):
                print(f"  · skipping non-numeric {name}: {value}")
        elif ttype in ("fontFamilies", "fontWeights"):
            string_tokens[name] = str(value)
        else:
            # boxShadow / duration / cubicBezier — not supported by Figma variables
            print(f"  · skipping unsupported type '{ttype}' for {name}")

    # Backfill missing modes by promoting whichever side has a value
    for base, entry in color_tokens.items():
        if entry["light"] is None and entry["dark"] is not None:
            entry["light"] = entry["dark"]
        if entry["dark"] is None and entry["light"] is not None:
            entry["dark"] = entry["light"]

    return color_tokens, numeric_tokens, string_tokens


# ────────────────────────────────────────────────────────────────────────────
# Build the Figma Variables REST payload
# ────────────────────────────────────────────────────────────────────────────
def temp_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:8]}"


def build_payload(color_tokens, numeric_tokens, string_tokens):
    """Build the body for POST /v1/files/:key/variables."""
    payload = {
        "variableCollections": [],
        "variableModes":       [],
        "variables":           [],
        "variableModeValues":  [],
    }

    # ── Collection 1: Color & Surface, with Light + Dark modes ────────────
    color_col = temp_id("col_color")
    light_mode = temp_id("mode_light")
    dark_mode  = temp_id("mode_dark")
    payload["variableCollections"].append({
        "action": "CREATE",
        "id": color_col,
        "name": "Color & Surface",
        "initialModeId": light_mode,
    })
    payload["variableModes"].append({
        "action": "CREATE", "id": light_mode, "name": "Light",
        "variableCollectionId": color_col,
    })
    payload["variableModes"].append({
        "action": "CREATE", "id": dark_mode, "name": "Dark",
        "variableCollectionId": color_col,
    })
    for name, modes in sorted(color_tokens.items()):
        var_id = temp_id("var")
        payload["variables"].append({
            "action": "CREATE",
            "id": var_id,
            "name": name,
            "variableCollectionId": color_col,
            "resolvedType": "COLOR",
        })
        payload["variableModeValues"].append({
            "variableId": var_id, "modeId": light_mode,
            "value": hex_to_rgba(modes["light"]),
        })
        payload["variableModeValues"].append({
            "variableId": var_id, "modeId": dark_mode,
            "value": hex_to_rgba(modes["dark"]),
        })

    # ── Collection 2: Numeric (radius, spacing, fontSize) ─────────────────
    num_col = temp_id("col_num")
    num_mode = temp_id("mode_num")
    payload["variableCollections"].append({
        "action": "CREATE", "id": num_col, "name": "Numeric",
        "initialModeId": num_mode,
    })
    payload["variableModes"].append({
        "action": "CREATE", "id": num_mode, "name": "Default",
        "variableCollectionId": num_col,
    })
    for name, value in sorted(numeric_tokens.items()):
        var_id = temp_id("var")
        payload["variables"].append({
            "action": "CREATE", "id": var_id, "name": name,
            "variableCollectionId": num_col, "resolvedType": "FLOAT",
        })
        payload["variableModeValues"].append({
            "variableId": var_id, "modeId": num_mode, "value": value,
        })

    # ── Collection 3: Type (fontFamily, fontWeight) ───────────────────────
    str_col = temp_id("col_str")
    str_mode = temp_id("mode_str")
    payload["variableCollections"].append({
        "action": "CREATE", "id": str_col, "name": "Type",
        "initialModeId": str_mode,
    })
    payload["variableModes"].append({
        "action": "CREATE", "id": str_mode, "name": "Default",
        "variableCollectionId": str_col,
    })
    for name, value in sorted(string_tokens.items()):
        var_id = temp_id("var")
        payload["variables"].append({
            "action": "CREATE", "id": var_id, "name": name,
            "variableCollectionId": str_col, "resolvedType": "STRING",
        })
        payload["variableModeValues"].append({
            "variableId": var_id, "modeId": str_mode, "value": value,
        })

    return payload


# ────────────────────────────────────────────────────────────────────────────
# Main
# ────────────────────────────────────────────────────────────────────────────
def main():
    file_key = os.environ.get("FIGMA_FILE_KEY")
    token    = os.environ.get("FIGMA_TOKEN")
    if not file_key or not token:
        print("ERROR: please set FIGMA_TOKEN and FIGMA_FILE_KEY environment variables.")
        print("       See the docstring at the top of this file for instructions.")
        sys.exit(1)

    if not TOKENS_PATH.exists():
        print(f"ERROR: tokens file not found at {TOKENS_PATH}")
        sys.exit(1)

    print(f"Reading {TOKENS_PATH.name}…")
    with TOKENS_PATH.open() as f:
        tokens_json = json.load(f)

    print("Categorising tokens…")
    color_tokens, numeric_tokens, string_tokens = categorise(tokens_json)
    print(f"  · {len(color_tokens):3d} color variables (with Light/Dark modes)")
    print(f"  · {len(numeric_tokens):3d} numeric variables")
    print(f"  · {len(string_tokens):3d} string variables")

    payload = build_payload(color_tokens, numeric_tokens, string_tokens)
    total = (len(payload["variables"])
             + len(payload["variableCollections"])
             + len(payload["variableModes"])
             + len(payload["variableModeValues"]))
    print(f"Built payload — {len(payload['variableCollections'])} collections, "
          f"{len(payload['variables'])} variables, "
          f"{len(payload['variableModeValues'])} mode-values "
          f"({total} actions).")

    # Optional: dump to disk for inspection / debugging
    debug_path = Path(__file__).resolve().parent / "_debug-figma-payload.json"
    with debug_path.open("w") as f:
        json.dump(payload, f, indent=2)
    print(f"  · debug payload written to {debug_path.relative_to(Path.cwd())}")

    print(f"\nPOSTing to Figma file {file_key}…")
    resp = requests.post(
        f"{FIGMA_API}/v1/files/{file_key}/variables",
        headers={"X-Figma-Token": token, "Content-Type": "application/json"},
        json=payload,
        timeout=60,
    )
    print(f"HTTP {resp.status_code}")
    try:
        body = resp.json()
    except Exception:
        body = resp.text
    if resp.status_code >= 400:
        print("ERROR response:")
        print(json.dumps(body, indent=2) if isinstance(body, dict) else body)
        sys.exit(2)

    print("✓ Import complete.")
    print("Open the Figma file → right rail → Variables panel to confirm.")
    if isinstance(body, dict):
        for k, v in body.items():
            if isinstance(v, list):
                print(f"  · {k}: {len(v)} returned")


if __name__ == "__main__":
    main()
