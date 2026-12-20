# Klecks engine spike (prototype, throwaway)

This prototype answers the map ticket "Klecks engine spike: go/no-go against the eight pass conditions". None of it goes to main. It builds Klecks at a pinned commit with a small patch, then serves a host page that drives the patched engine in an iframe and shows the state of each test.

## Run it

```sh
prototype/klecks-spike/run.sh
```

Then open http://localhost:8765/spike/. The script clones Klecks to `~/.cache/silhoumetry-klecks-spike/klecks` (or `$KLECKS_DIR`), checks out the pinned commit, applies `klecks.patch`, builds the embed and serves it. It needs Node, npm, git and Python 3.

To run the automated checks, paste the contents of `selftest.js` into the DevTools console of the host page. It returns one true or false per check.

## Files

- `klecks.patch`: the fork patch against Klecks `b86ba7d0edb2c48ad21ca58aae4775fccf329632` (4 files, about 190 added lines)
- `engine.html`: the iframe page, which opens a three-layer document (Paper, Artwork, Guide)
- `index.html`: the host page, with Constraint presets, test controls and an event log
- `selftest.js`: automated logic checks using synthetic mouse pointer events

## What the patch adds

The host reaches it as `iframe.contentWindow.silhoumetryHost`.

- `setPolicy({ tools, brushes, palette, strokeLimit, lockDestructive, lockedLayers })`. Checks run at the editor's choke points: tool switching (which covers the toolbar, keyboard and mobile UI), brush switching, colour setting, layer selection, the Enter fill and Delete clear keys, and the start of a stroke.
- `on(listener)`, which emits `gesture-committed`, `gesture-refused`, `gesture-cancelled`, `undo`, `redo`, `tool-changed`, `tool-refused`, `brush-refused`, `layer-refused`, `policy-changed` and `document-changed`. Each event carries `strokesUsed` and `strokeLimit`.
- `undo()`, `redo()`, `getStrokesUsed()`, `getLayerImageData(i)`, `getLayerPNG(i)`, `getProject()`, `setMirrored(b)` and `setTabsVisible(ids, visible)`.
- `activeLayerIndex` on the opened project, so the document starts on the Artwork layer.

Stroke counting is stored on Klecks' own history entries, so undo, redo and a new stroke after an undo all stay consistent without extra bookkeeping. A cancelled pointer commits as usual, is silently undone, and the redo branch is dropped.

## Findings while building it

- The embed bundles the pointer code twice (in `embed.js` and the main chunk), so the two copies don't share module state. The cancel flag has to go through `globalThis`.
- `readPSD` only accepts an `ArrayBuffer` in practice, although its type also allows a `Blob`.
- The document opens with the top layer active, and the pen records its history entry against the history's active layer, not the canvas it paints on. Switching layers without a history entry corrupted the Guide layer. The fix is to open on the right layer (`activeLayerIndex`) and to refuse locked layers before anything is recorded.
- Faint anti-aliased pixels wobble by ±1 on canvas readback even when nothing draws, so pixel comparisons need a tolerance of 1.
- The undo history isn't saved, so the stroke count resets to 0 after a reload. An Attempt has to store the strokes it has used, and the patch needs a way to set a starting count.
