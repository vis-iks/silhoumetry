// PROTOTYPE, throwaway. Automated checks for the spike, run in the host page
// (paste into the DevTools console of http://localhost:8765/spike/, or run through an automation tool).
// Uses synthetic mouse pointer events, so it checks the logic, not pen feel.
async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frame = document.getElementById('engine');
  // start from a fresh document every run
  document.getElementById('restart').click();
  await wait(300);
  for (let i = 0; i < 60 && !frame.contentWindow?.silhoumetryHost; i++) await wait(200);
  await wait(500);
  const w = frame.contentWindow, d = frame.contentDocument;
  const h = w.silhoumetryHost;
  const events = [];
  h.on((e) => { if (e.type !== 'document-changed') events.push(`${e.type}:${e.strokesUsed}`); });

  const rect = frame.getBoundingClientRect();
  const cx = rect.width * 0.7, cy = rect.height / 2;
  let pid = 100;
  async function stroke(dx, opts = {}) {
    const base = { pointerId: ++pid, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true, buttons: 1, button: 0, pressure: 0.5 };
    d.elementFromPoint(cx + dx, cy - 60).dispatchEvent(new w.PointerEvent('pointerdown', { ...base, clientX: cx + dx, clientY: cy - 60 }));
    if (!opts.tap) {
      for (let s = 1; s <= 10; s++) {
        d.dispatchEvent(new w.PointerEvent('pointermove', { ...base, clientX: cx + dx + s * 3, clientY: cy - 60 + s * 12 }));
        await wait(10);
      }
    }
    d.dispatchEvent(new w.PointerEvent(opts.cancel ? 'pointercancel' : 'pointerup', { ...base, buttons: 0, clientX: cx + dx + 30, clientY: cy + 60 }));
    await wait(80);
  }
  const inked = (i) => { const a = h.getLayerImageData(i).data; let n = 0; for (let p = 3; p < a.length; p += 4) if (a[p]) n++; return n; };
  // Canvas readback of faint anti-aliased pixels wobbles by ±1 even when nothing draws, so allow a delta of 1.
  const same = (x, y) => x.data.length === y.data.length && x.data.every((v, i) => Math.abs(v - y.data[i]) <= 1);
  const paper0 = h.getLayerImageData(0), guide0 = h.getLayerImageData(2);
  const r = {};

  document.querySelector('[data-preset="three"]').click();
  await wait(100);
  await stroke(-100);
  await stroke(-50, { tap: true });
  await stroke(0);
  r.budget_threeStrokesIncludingTap = h.getStrokesUsed() === 3;
  const beforeRefused = inked(1);
  await stroke(50);
  r.budget_fourthRefusedAndPaintsNothing = h.getStrokesUsed() === 3 && inked(1) === beforeRefused;
  h.undo(); await wait(50);
  r.undo_givesStrokeBack = h.getStrokesUsed() === 2;
  h.redo(); await wait(50);
  r.redo_spendsItAgain = h.getStrokesUsed() === 3;
  h.undo(); await wait(50);
  const beforeCancel = inked(1);
  await stroke(100, { cancel: true });
  r.cancel_notCounted = h.getStrokesUsed() === 2;
  r.cancel_leavesNoPixels = inked(1) === beforeCancel;
  h.redo(); await wait(50);
  r.cancel_redoCannotRestore = h.getStrokesUsed() === 2 && inked(1) === beforeCancel;

  const key = (k, code) => {
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, code, bubbles: true }));
    d.dispatchEvent(new w.KeyboardEvent('keyup', { key: k, code, bubbles: true }));
  };
  const beforeKeys = inked(1);
  key('Enter', 'Enter'); key('Delete', 'Delete'); key('g', 'KeyG'); key('t', 'KeyT');
  await wait(100);
  r.rules_keysAndToolsBlocked = inked(1) === beforeKeys && events.filter((e) => e.startsWith('tool-refused')).length === 2;

  r.layers_paperUntouched = same(paper0, h.getLayerImageData(0));
  r.layers_guideUntouched = same(guide0, h.getLayerImageData(2));
  r.layers_artworkHasInk = inked(1) > 0;

  r.events = events;
  return r;
}
