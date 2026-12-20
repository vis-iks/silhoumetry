# Can a host app control Klecks through its embed API?

Research for [issue #2](https://github.com/vis-iks/silhoumetry/issues/2), part of the map in #1. The target interface is the `DrawingEngine` adapter sketch in section 8 of the design document.

## Short answer

No, not through the embed API alone. The public embed API is five methods: `openProject`, `readPSD`, `getPNG`, `getPSD` and `initError`. It has no events, no tool or colour control, no undo/redo, no way to hide UI and no destructor. It is enough for "open a layered file, let someone draw, save a layered file", which is what drawing communities use it for.

Everything else Silhoumetry needs lives inside one large constructor in `src/app/script/app/kl-app.ts`, as local closures. The good news is that the inputs funnel through a few choke points: a single `undo`/`redo` pair, a single draw-event chain that every brush stroke passes through, `Easel.setTool`, and the colour service. A small maintained fork that adds a host API at those points looks feasible. Excluding cancelled input is the one piece that needs changes in the pointer layer as well.

Klecks must run in its own iframe. It mounts full-screen on `document.body`, allows one instance per page and cannot be torn down, so reloading a document means reloading the iframe.

| Item | Verdict |
|---|---|
| Tool policy (tools, palette, stroke budget) across toolbar, gestures and shortcuts | Needs a small patch |
| One semantic event per committed gesture, taps included, pan/zoom/cancel excluded; undo and redo reported | Needs a small patch (cancel exclusion is the largest part) |
| Serialize and reload a layered document without changing marks | Supported (PSD round trip, iframe reload); losslessness must be tested in the spike |
| Silhouette, grayscale, mirror previews and thumbnails without touching the artwork | Static previews supported from exports; artwork-only export and live in-editor previews need a small patch |
| Hide nonessential chrome | Needs a small patch |
| License, notices, branding, bundled assets | Compatible: MIT code, MIT dependencies, OFL fonts; avoid the Kleki name and replace the Klecks/bitbof logos |

## Source and method

- Repository: https://github.com/bitbof/klecks
- Pinned commit: [`b86ba7d0edb2c48ad21ca58aae4775fccf329632`](https://github.com/bitbof/klecks/tree/b86ba7d0edb2c48ad21ca58aae4775fccf329632) ("fix vulnerabilities", 2026-11-12), the head of the default branch when cloned on 2026-12-20.
- All file paths and line numbers below are at that commit. Paths are relative to the repository root. To open one, append it to `https://github.com/bitbof/klecks/blob/b86ba7d0edb2c48ad21ca58aae4775fccf329632/`.
- I read the README, LICENSE, `package.json`, the embed example and the source. I did not build or run Klecks. Statements marked **Verified** come from reading the code. Statements marked **Inferred** are my reading of how the code will behave at runtime, or estimates; the spike should test them.

## What the embed API is

**Verified.**

- The embed build is `npm run build:embed`, which runs `parcel build src/embed.ts src/help.html` (`package.json`, `scripts`). The README's only embed documentation is a pointer to `/examples/embed/` (`README.md:61-62`).
- `src/embed.ts:8-10` defines `window.Klecks` as `EmbedWrapper`.
- `src/app/script/embed/bootstrap/embed-wrapper.ts`:
  - `:28-31` throws `'Already created an embed'` on a second instance. Upstream issue [bitbof/klecks#62](https://github.com/bitbof/klecks/issues/62) covers this, and the owner wrote there that "Klecks has no destructor yet".
  - Public methods: `openProject` (`:115-124`), `initError` (`:126-132`), `readPSD` (`:134-153`), `getPNG` (`:155-160`), `getPSD` (`:162-167`). Nothing else is public.
- `src/app/script/main-embed.ts`:
  - `:14-23` `TEmbedParams`: `project`, `onSubmit`, `embedUrl`, `logoImg`, `bottomBar`, `aboutEl`, `disableAutoFit`, `enableImageDropperImport`. That is the whole configuration surface.
  - `:55-59` a second `openProject` is rejected (`'Already called openProject'`).
  - `:64-73` creates `KlApp` without a `klRecoveryManager`, so the embed does no IndexedDB autosave. The host owns persistence.
  - `:79` appends the app to `document.body`. `src/app/script/app/kl-app.ts:290-299` gives the root element `position: absolute` with all four edges at 0, and `:2312-2314` add `gesturestart`/`gesturechange`/`gestureend` listeners on `window`. The app expects to own the page.
- `examples/embed/example.html:41-101` shows the intended flow: construct with `onSubmit`, then `readPSD` → `openProject`, or `openProject` with hand-built layers; on submit, call `getPNG`/`getPSD` and upload.

**Inferred.** `Embed.klApp` and `EmbedWrapper.embed` are TypeScript `private` fields (`main-embed.ts:49`, `embed-wrapper.ts:24`). TypeScript does not enforce `private` at runtime, so `klecks.embed.klApp` is probably reachable from a same-origin host, along with fields such as `klHistory`, `klCanvas` and `easel`. That would be an unsupported, minifier-dependent hack. It also would not reach the closures that matter (`undo`, `redo`, the draw-event chain, the colour service), which are local variables in the `KlApp` constructor. I don't recommend building on it.

## Item 1: enforce a tool policy

**Verdict: needs a small patch.** The embed API has no tool, colour or budget control.

### Where tools can change (verified, all in `src/app/script/app/kl-app.ts` unless noted)

- Tool ids: `'hand' | 'brush' | 'select' | 'eyedropper' | 'paintBucket' | 'gradient' | 'text' | 'shape' | 'rotate' | 'zoom'` (`:145-155`). Brushes are a second axis, `KL.BRUSHES_UI`: pen, blend, sketchy, pixel, chemy, smudge, eraser (README features list; brush tab row at `:1457-1505`).
- Toolbar: `ToolspaceToolRow.onActivate` → `easel.setTool(...)` (`:1311-1336`).
- Keyboard: a `BB.KeyListener` (`:843-1080`). `e`, `b`, `h`, `g`, `t`, `u`, `l` switch tools (`:993-1062`). `Enter` fills the whole layer with the current colour (`:965-980`). `Delete`/`Backspace` clears the layer (`:986-988`). `Ctrl+Shift+E` opens the merge dialog (`:989-992`). `Shift+E` toggles the eraser (`:993-995`).
- Mobile UI: `MobileToolUi.onBrush` and `onTool` (`:1136-1162`).
- Eyedropper: from the colour slider (`:1381-1390`) and the mobile colour UI (`:1164-1173`).
- Temporary tools: middle and right mouse buttons (`src/app/script/klecks/ui/easel/easel.ts:422-446`) and held keys (`:565`) push temporary tools inside the easel.
- Other ways to change pixels: the paint bucket (`:678-692`), gradient (`:694-704`), shape (`:630-640`) and text (`:705-759`) tools, the Edit tab's filters (`:2096-2109`), and the Layers tab (`:2081-2095`).

### Where colour can change (verified)

`brushSettingService.setColor` → `onSetColor` (`:402-408`), and the colour slider's `onPick` → `setBrushColor` (`:1367-1374`). The bucket (`:684`), gradient (`:1551`), shape (`:1600`) and `Enter` fill (`:969`) read `this.klColorSlider.getColor()` directly. Text uses the slider's primary and secondary colours (`:714-735`).

### Where a stroke begins (verified)

Every brush stroke goes through `drawEventChain` (`:432-458`). The `'down'` branch calls `currentBrushUi.startLine(...)`. `PenBrush.startLine` paints a dot on the layer immediately (`src/app/script/klecks/brushes/pen-brush.ts:264-300`), so a stroke budget must refuse at `'down'`. Refusing at commit time would be too late.

### Patch shape (inferred)

Add a `policy` parameter to `TKlAppParams` and check it at:

1. `Easel.setTool` (or the handful of call sites above) to reject disallowed tools. This one gate covers the toolbar, keyboard, mobile UI and eyedropper.
2. `setCurrentBrush` (`:1403-1426`) to reject disallowed brushes, and hide their tabs.
3. The two colour paths, snapping to the nearest palette colour or rejecting.
4. The `'down'` branch of `drawEventChain`, plus the bucket, gradient, shape and text callbacks and the `Enter` fill, for the stroke budget.
5. Disable the Edit tab and the destructive layer operations when the policy says so.

I estimate a few hundred lines, nearly all in `kl-app.ts`. The cost is a fork that touches the most-changed file upstream, so rebases will conflict there.

## Item 2: semantic events, including undo and redo

**Verdict: needs a small patch.** Excluding cancelled input is the largest part of it.

### What exists (verified)

- `KlHistory.addListener` (`src/app/script/klecks/history/kl-history.ts:84-86`) fires on push, undo and redo. The listener takes no arguments, runs asynchronously via `setTimeout` (`:36-43`), and also fires for non-stroke entries such as layer, selection and active-layer changes (entry type at `src/app/script/klecks/history/history.types.ts:40-70`; `description` is optional and unused for this). The embed does not expose it.
- Undo and redo are a single pair of closures, `undo`/`redo` (`kl-app.ts:513-539`). Keyboard (`:862-875`), toolbar (`:1357-1362`), mobile (`:1188-1189`) and touch gestures (two-finger tap for undo, three-finger tap for redo: `easel.ts:364-365`, `src/app/script/klecks/ui/easel/easel-pointer-preprocessor.ts:33-46`, wired at `kl-app.ts:787-793`) all call these. One hook here reports every undo and redo.
- A brush commit is the `'up'` branch of `drawEventChain` → `currentBrushUi.endLine()` (`kl-app.ts:448-452`). `PenBrush.endLine` pushes one history entry when tiles changed (`pen-brush.ts:334-375`). `LineSanitizer` guarantees down → move* → up (`src/app/script/klecks/events/line-sanitizer.ts:18-43`).

### Taps

A tap is `pointerdown` then `pointerup`. `startLine` paints a dot and `endLine` pushes history, so a tap commits exactly like a stroke (verified in `pen-brush.ts`; other brushes have their own `endLine`, which I did not read line by line).

### Pan and zoom

- Touch pinch goes through `PinchZoomer` (`src/app/script/bb/input/event-chain/pinch-zoomer.ts`). When a first finger lands, its events are held back (`:155-174`). If a second finger arrives within 250 ms (`:43`), the held events are swallowed and become a pinch; otherwise they are released to the brush (`:69-82`). Hand, zoom and rotate are separate easel tools that never touch `drawEventChain`.
- **Inferred:** a second finger that lands more than 250 ms after the first is not treated as a pinch, so the first finger's stroke continues and commits. The spike should test this on a tablet.

### Cancelled input

`PointerListener` maps `pointercancel` to its leave handler (`src/app/script/bb/input/pointer-listener.ts:414`), which emits a synthetic `'pointerup'` (`:624-648`). The brush cannot tell a cancel from a normal lift, so the stroke commits. To exclude cancels, the patch must carry a cancelled flag from the pointer listener through the easel to `drawEventChain`. There, the simplest fix is to let `endLine` commit and then silently undo that entry and emit nothing (**inferred** approach).

### Patch shape (inferred)

Emit `gesture-committed` from the `'up'` branch of `drawEventChain` and from the bucket, gradient, shape and text callbacks. Emit `undone`/`redone` from the `undo`/`redo` closures. Emit `document-changed` from `KlHistory.addListener`. Expose a `subscribe` on the embed. Dirty state can come from the existing `lastSavedHistoryIndex` (`kl-app.ts:191-199`).

## Item 3: serialize and reload a layered document

**Verdict: supported by the embed API**, as long as each reload uses a fresh iframe. Whether the marks survive unchanged needs a test.

### Verified

- Save: `getPSD()` → `klCanvasToPsdBlob(klCanvas, false)` (`kl-app.ts:2368-2370`). Each layer is written with its name, hidden flag, opacity, blend mode, clipping and full canvas (`src/app/script/klecks/storage/kl-canvas-to-psd-blob.ts:22-38`), using ag-psd.
- Load: `readPSD(blob)` → ag-psd `readPsd` → `psdToKlPsd` → `klPsdToKlProject` (`main-embed.ts:129-143`; `src/app/script/klecks/storage/psd.ts:56`). Then `openProject(project)`.
- `openProject` works only once per instance (`main-embed.ts:55-59`), and only one instance can exist per page (`embed-wrapper.ts:28-31`). To open a different document, the host reloads the iframe.
- At most 16 layers (`src/app/script/klecks/canvas/kl-canvas.ts:51`). Maximum canvas size is 2048 px, or the screen size up to 4096 (`kl-app.ts:276-281`).
- Undo history is not saved; a reloaded document starts with empty history.

### Inferred, to test in the spike

- Pixels pass through `HTMLCanvasElement` 2D contexts on save and load. Browsers store canvas pixels with premultiplied alpha, so RGB values of semi-transparent pixels can shift slightly on a round trip. Opaque pixels and alpha should be exact. The spike should save, reload and diff `getImageData` per layer.
- `getProject()` (`kl-app.ts:2372-2374`) returns layers as live canvases, which would be a faster, PSD-free format. It is not exposed through the embed, so using it needs the item 1/2 patch.

## Item 4: previews and thumbnails

**Verdict:** static previews and thumbnails are supported from exports. Exporting only the artwork layer cleanly, and live previews inside the editor, need a small patch.

### Verified

- `getPNG()` exports `klCanvas.getCanvas()` (`kl-app.ts:2364-2366`), which composites all visible layers via `drawProject` (`kl-canvas.ts:1179-1181`, `src/app/script/klecks/canvas/draw-project.ts:9-49`). It is a new canvas, so the artwork is not touched. It includes every visible layer, so reference or guide layers kept as Klecks layers would appear in the export.
- The PNG is transparent where every visible layer is transparent. The host chooses the layers in `openProject`; the example's opaque white "Background" fill (`example.html:73`) is just the example's choice.
- The eraser on the bottom layer (index 0) paints white rather than clearing to transparent, unless the user turns on the eraser's transparent-background option (`src/app/script/klecks/brushes/eraser-brush.ts:52-59`). `clearLayer` likewise uses alpha lock on layer 0 (`kl-app.ts:360-367`). The editable artwork layer should therefore sit above a paper layer, never at index 0.
- The editor already has a view-only mirror: `Easel.setIsMirrored` (`src/app/script/klecks/ui/easel/easel.ts:885-905`), reachable from the Hand tab. It is not exposed through the embed.
- I found no grayscale or silhouette view mode in the easel.

### Ways to get artwork-only pixels

1. Hide reference and guide layers before export. Not possible through the embed API.
2. Parse `getPSD()` in the host with ag-psd and read the artwork layer. Works without a patch, but means a full PSD encode and decode for every preview (**inferred** cost).
3. Patch in a `getLayerPNG(index)` or expose `getProject()`. Small.

Silhouette, grayscale and thumbnail images can then be computed in the host from that bitmap without touching the document.

### Live previews in the editor

- Mirror: expose `setIsMirrored` (small patch).
- Grayscale: **inferred** that a CSS `filter: grayscale(1)` on the iframe works with no patch, but it greys the UI too.
- Silhouette: needs a render hook in the easel, or a host overlay that tracks the viewport transform. The transform is not exposed either, so both are patches.

The same viewport transform is what a host-drawn guide overlay would need.

## Item 5: hide nonessential chrome

**Verdict: needs a small patch.**

### Verified

- Embed options that touch the UI: `logoImg` (loading screen only, `embed-wrapper.ts:66-74`), `bottomBar` (an element added under the toolspace, `kl-app.ts:2155-2158`), and `aboutEl` (replaces the About block in Settings, `src/app/script/klecks/ui/tool-tabs/settings-ui.ts:236-260`). There is no option to hide tools, tabs or buttons.
- The embed already drops the File tab (`fileUi` is `null` in embed mode, `kl-app.ts:1886`, tab `isVisible: !!fileUi` at `:2112`) and swaps the top row for `EmbedToolspaceTopRow` with Submit, Help and left/right buttons (`:1212-1283`).
- Tabs and tools are built with visibility switches already in place: `TabRow` tabs take `isVisible` and `setIsVisible` (`kl-app.ts:1961-2147`, `updateMainTabVisibility` at `:812-841`).
- Below 820 px of width the UI collapses to the mobile layout (`collapseThreshold`, `kl-app.ts:177`; `updateCollapse` at `:200-242`). Tablets in portrait will often get this layout.

### Inferred

A same-origin host could inject CSS into the iframe to hide elements without a patch. That only hides things; keyboard shortcuts still work, so it is no substitute for item 1. A patch that passes visible tabs and tools into `KlApp` and uses the existing `isVisible` switches would be small.

## Item 6: license, notices, branding and bundled assets

**Verdict: compatible with an MIT open-source project.** Keep the notices, don't use the Kleki name, and replace the logos.

### Verified

- `LICENSE`: MIT, "Copyright (c) 2026 bitbof (bitbof.com)". The copyright and permission notice must ship with the code.
- `README.md:129-130`: icons by bitbof are public domain, except the Klecks logo and the bitbof logo. "Kleki" is a separate brand that the license does not cover: "you may not use Klecks to offer a service branded or presented as 'Kleki' without a license from bitbof." The README places no restriction on the name "Klecks".
- Branded assets in the embed build: `src/app/img/klecks-logo.png` (loading screen, replaceable via `logoImg`), the Klecks and bitbof logos in the Settings About block (replaceable via `aboutEl`, `settings-ui.ts:6`, `:17`, `:236-260`), and `src/help.html`, which links a Kleki tutorial video and kleki.com (`:223-224`, `:463`). The embed's Help button loads that file (`kl-app.ts:1214-1216`).
- Third-party notices are listed in `src/app/script/klecks/ui/modals/licenses-dialog/licenses.ts`: glfx.js (MIT), FileSaver.js (MIT), ag-psd (MIT), MDN polyfills (link to MDN's terms), Gonkees-Shaders (MIT) and GLSL Simplex Noise by Inigo Quilez (MIT). They are shown from Settings → Licenses (`settings-ui.ts:228-234`).
- 16 bundled fonts in `src/app/fonts/`, all under the SIL Open Font License 1.1, with full texts in `src/app/fonts/font-licenses.ts`. OFL 1.1 requires the copyright notice and license to accompany the fonts. Several declare Reserved Font Names, such as "Correction Brush" and "Pixeloid".
- Brush textures are generated in code (`src/app/script/klecks/brushes/alphas/brush-alphas.ts`), not shipped as images. Other bundled images are UI cursors and filter icons in `src/app/img/ui/`.
- Runtime npm dependencies (`package.json`): ag-psd, buffer, js-beautify, json5, polygon-clipping, transformation-matrix and @parcel/service-worker are all MIT (`npm view <pkg> license`, 2026-12-20). parcel and its transformers are build tools.

### Inferred, for Silhoumetry

- If we hide the Settings tab, the Licenses dialog goes with it, so we must show the same Klecks, third-party and font notices somewhere in our own app.
- Attribution such as "Drawing engine: Klecks by bitbof (MIT)" is fine. The product must not be called or look like Kleki.
- Replace both logos, and replace or rewrite `help.html` so it does not send learners to Kleki.
- Keep a `PATCHES.md` (or similar) in the fork recording the upstream commit and each change, as the design doc asks.

## What this means for the `DrawingEngine` adapter

| Adapter method | Embed API today | With a small fork |
|---|---|---|
| `openDocument` | `readPSD` + `openProject`, once per iframe | Same, or a direct project hand-off |
| `serializeDocument` | `getPSD` | Same |
| `configure(policy)` | No | Gates at `setTool`, `setCurrentBrush`, colour set, draw-chain `'down'` |
| `setPreview` | No (CSS grayscale on the iframe only) | Expose `setIsMirrored`, add a render hook |
| `undo` / `redo` | No | Expose the existing closures |
| `exportPNG({ transparent })` | `getPNG`, all visible layers | Per-layer export |
| `thumbnail` | Host-side from `getPNG` | Same, from the artwork layer |
| `onEvent` | No | Draw chain, history listener, undo/redo hooks |

## Open questions for the spike

- Measure the PSD round trip per layer for semi-transparent pixels.
- Test a late second finger (over 250 ms) during a stroke, and `pointercancel` from palm rejection, on iPad and Android.
- Confirm the other brushes' `endLine` commit exactly once per tap, as the pen brush does.
- Check whether the fork can cleanly force the artwork layer to sit above a locked paper layer. Klecks has no per-layer lock.
- Measure memory and responsiveness with 2048 px canvases and several layers. History is capped by memory: up to 200 MB is always kept, with a hard cap of 1 GB (`src/app/script/klecks/history/trim-oldest-entries.ts:20-29`).
