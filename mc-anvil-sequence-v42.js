// Complete rendered 3D geometry morph, shared by header and Drop. No optical handoff.
const VERSION = new URL(import.meta.url).searchParams.get('v') || 'mc-v42-geometry-sequence';
const BASE = new URL('./', import.meta.url);
const cache = new Map(), pending = new Map();
const manifest = fetch(new URL(`mc-anvil-sequence-v42.json?v=${VERSION}`, BASE)).then(r => {
  if (!r.ok) throw Error('The anvil frame map could not load');
  return r.json();
});
let frameData;
manifest.then(data => { frameData = data.frames; });
const frameURL = f => frameData[f];
function image(f, priority = 'auto') {
  if (cache.has(f)) { const im = cache.get(f); cache.delete(f); cache.set(f, im); return Promise.resolve(im); }
  if (pending.has(f)) return pending.get(f);
  const task = new Promise((resolve, reject) => {
    const im = new Image(); im.decoding = 'async'; im.fetchPriority = priority;
    im.onload = () => resolve(im); im.onerror = () => reject(Error(`Anvil frame ${f + 1} could not load`)); im.src = frameURL(f);
  }).then(im => {
    pending.delete(f); cache.set(f, im);
    for (const k of cache.keys()) if (cache.size > 48 && k !== 0 && k !== 329 && k !== f) cache.delete(k);
    return im;
  }, e => { pending.delete(f); throw e; });
  pending.set(f, task); return task;
}
// The entire animation loads atomically. No separate old model, overlay atlas or final model.
export function warmAnvilFrames() { return manifest; }
export class MCSequencePlayer {
  constructor(canvas, {layout = null, onFrame = () => {}} = {}) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.layout = layout; this.onFrame = onFrame;
    this.meta = null; this.current = -1; this.serial = 0; this.destroyed = false;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.ready = manifest.then(data => { this.meta = data; return data; });
    this.resize = new ResizeObserver(() => { if (this.current >= 0) this.draw(this.current); }); this.resize.observe(canvas);
  }
  async setProgress(progress, {respectReducedMotion = true} = {}) {
    const ticket = ++this.serial; const data = this.meta || await this.ready;
    let f = Math.round(Math.max(0, Math.min(1, Number(progress) || 0)) * (data.count - 1));
    if (respectReducedMotion && this.motion.matches) f = progress <= 0 ? 0 : data.count - 1;
    await image(f, 'high');
    if (this.destroyed || ticket !== this.serial) return false;
    if (!this.draw(f)) return false;
    this.current = f; this.canvas.dataset.frame = String(f); this.onFrame(f);
    if (!this.motion.matches) for (let d = 1; d <= 10; d++) for (const n of [f-d, f+d]) if (n >= 0 && n < data.count && pending.size < 8) image(n).catch(() => {});
    return true;
  }
  draw(f) {
    const im = cache.get(f); if (!im) return false;
    const r = this.canvas.getBoundingClientRect(); if (!r.width || !r.height) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width*dpr), h = Math.round(r.height*dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    const box = this.layout?.({frame:f, bounds:this.meta.bounds[f], width:r.width, height:r.height, meta:this.meta}) || {side:Math.min(r.width,r.height), cx:r.width/2, cy:r.height/2, imageCX:.5, imageCY:.5};
    this.ctx.clearRect(0,0,w,h);
    this.ctx.drawImage(im, (box.cx-box.side*(box.imageCX ?? .5))*dpr, (box.cy-box.side*(box.imageCY ?? .5))*dpr, box.side*dpr, box.side*dpr);
    return true;
  }
  destroy() { this.destroyed = true; this.serial++; this.resize.disconnect(); }
}
