# Importing EZFacility design tokens into Figma — for developers

This script (`import-tokens-to-figma.py`) reads `assets/downloads/ezfacility-tokens.json` and creates all of the design system's color, sizing, and type tokens as native Figma variables in a target file. Total runtime: under a minute.

It uses Figma's REST API directly — **no Tokens Studio plugin, no UI clicking** — so it can be re-run any time the tokens JSON changes.

---

## What gets created

Three variable collections in your Figma file:

| Collection | Modes | Variables |
|---|---|---|
| **Color & Surface** | Light + Dark | All color, surface, border, and text tokens. Tokens that have `-light` and `-dark` variants in the JSON are merged into a single variable with two mode values (e.g. `text/primary-light` + `text/primary-dark` → one `text/primary` variable). |
| **Numeric** | Default | Radius (xs–pill), spacing (0–16), and font sizes. FLOAT type. |
| **Type** | Default | Font family, font weight names. STRING type. |

Skipped (Figma variables don't support these types yet): `shadow.*` and `motion.*`. Re-create those manually as Effect styles + values in your code; both groups are documented on the Elevation and Motion docs pages.

---

## Prerequisites

1. **Python 3.8 or newer.** Check with `python3 --version`.
2. **The `requests` library.** Install with:
   ```
   pip install requests
   ```
3. **A Figma personal access token.** Generate one at:
   - Figma → top-right avatar → **Settings** → **Personal access tokens** → **Generate new token**
   - Name it whatever you want.
   - **Scopes required:** `File content` (read) and `Variables` (read + write).
   - Copy the token starting with `figd_…` — Figma only shows it once.
4. **The library file's key.** Open the target Figma library file. The URL looks like:
   ```
   https://www.figma.com/design/ABCdefGhi123/EZFacility-Library?node-id=…
                              ^^^^^^^^^^^^^
                              this is the file key
   ```

---

## Run it

From the project root:

```bash
cd "/Users/katytowell/Documents/Claude/Projects/EZ Design System"

export FIGMA_TOKEN="figd_your_token_here"
export FIGMA_FILE_KEY="ABCdefGhi123"

python tools/import-tokens-to-figma.py
```

Expected output:

```
Reading ezfacility-tokens.json…
Categorising tokens…
  ·  16 color variables (with Light/Dark modes)
  ·  18 numeric variables
  ·   5 string variables
Built payload — 3 collections, 39 variables, 75 mode-values (140 actions).
  · debug payload written to tools/_debug-figma-payload.json
POSTing to Figma file ABCdefGhi123…
HTTP 200
✓ Import complete.
```

Open the Figma file → right rail → **Local variables** panel → confirm the three collections show up with all values.

---

## After the import — set up Effect Styles for shadows

Figma variables don't support shadows yet, so the script skips them. Manually create these three **Effect Styles** in the same library file:

| Style name | Settings |
|---|---|
| `shadow/sm` | Drop shadow · Y 1 · Blur 2 · Color `#0F171A 4%` |
| `shadow/md` | Drop shadow · Y 4 · Blur 16 · Color `#0F171A 6%` |
| `shadow/lg` | Drop shadow · Y 24 · Blur 48 · Color `#000000 50%` |

(Right rail → Effects → click the **+** → name + values → publish.)

---

## Re-running after a token change

The script always uses `CREATE` actions, which means **re-running on the same file will create duplicate variables** rather than updating existing ones. If you change a token and want to reimport:

- **Easiest:** delete the three collections in Figma's Variables panel, then re-run the script.
- **Programmatic:** modify the script to use `UPDATE` actions instead of `CREATE` when a variable with the same name already exists. The Figma Variables API supports both.

---

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `HTTP 401` | Wrong token, or token missing `Variables` scope. Generate a new one with the right scope. |
| `HTTP 403` | Token doesn't have access to that file. Make sure the file is in a team / project the token's account can read. |
| `HTTP 404` | File key is wrong. Re-check the URL. |
| `HTTP 400` with "Invalid value" | A color in the tokens JSON couldn't be parsed. The script handles `#hex`, `#rgb`, `rgb()`, and `rgba()` — anything else needs to be added to the `hex_to_rgba` helper. |
| Script hangs | Network. The Figma API endpoint is `api.figma.com` over HTTPS. Make sure that's reachable. |

The script writes the full request payload to `tools/_debug-figma-payload.json` before sending. If something goes wrong, that file is the first place to look — paste it into a JSON validator and check that the variables you expected are all there.

---

## What the designer's path looks like (for reference)

The non-script equivalent is the **Tokens Studio for Figma** plugin. See `FIGMA-LIBRARY-SETUP.md` in the project root for those steps. Tokens Studio is more flexible (supports shadows, references, theming), but it adds a plugin dependency. The REST API path is friendlier when you only need a one-shot import that any developer can re-run.
