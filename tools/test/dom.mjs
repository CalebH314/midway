/* Just enough DOM + 2D canvas + storage to let the arcade build itself under node. */
const noop = () => {};
function ctx2d() {
  const c = { canvas: null, font: '', fillStyle: '', strokeStyle: '', lineWidth: 1,
    globalAlpha: 1, textAlign: 'left', textBaseline: 'alphabetic', globalCompositeOperation: '' };
  return new Proxy(c, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'measureText') return () => ({ width: 40 });
      if (k === 'createLinearGradient' || k === 'createRadialGradient')
        return () => ({ addColorStop: noop });
      if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      return noop;
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}
function classList() {
  const s = new Set();
  return {
    add: (...n) => n.forEach(x => s.add(x)),
    remove: (...n) => n.forEach(x => s.delete(x)),
    toggle: (n, f) => { const on = f === undefined ? !s.has(n) : !!f; on ? s.add(n) : s.delete(n); return on; },
    contains: n => s.has(n)
  };
}
function el(tag) {
  const e = {
    tagName: tag, style: {}, children: [], classList: classList(), dataset: {},
    width: 300, height: 150, innerHTML: '', textContent: '', value: '', id: '',
    addEventListener: noop, removeEventListener: noop, appendChild: noop,
    getContext: () => ctx2d(), requestPointerLock: noop, offsetWidth: 100,
    querySelector: () => el('div'), querySelectorAll: () => [],
    closest: () => null,
    focus() { globalThis.document.activeElement = this; },
    blur() { if (globalThis.document.activeElement === this) globalThis.document.activeElement = null; }
  };
  Object.defineProperty(e, 'parentElement', { get() { return e._p ||= el('div'); } });
  return e;
}
const store = {};
globalThis.document = {
  createElement: el,
  getElementById: id => (store[id] ||= Object.assign(el('div'), { id })),
  querySelector: sel => (store['sel:' + sel] ||= el('div')),
  querySelectorAll: () => [],
  addEventListener: noop,
  pointerLockElement: null,
  activeElement: null,
  exitPointerLock: noop,
  body: el('body')
};
globalThis.window = globalThis;
globalThis.innerWidth = 1440; globalThis.innerHeight = 900; globalThis.devicePixelRatio = 2;
globalThis.addEventListener = noop;
globalThis.requestAnimationFrame = () => 0;
globalThis.performance = globalThis.performance || { now: () => Date.now() };
const _ls = new Map();
globalThis.localStorage = {
  getItem: k => (_ls.has(k) ? _ls.get(k) : null),
  setItem: (k, v) => _ls.set(k, String(v)),
  removeItem: k => _ls.delete(k),
  clear: () => _ls.clear()
};
globalThis.AudioContext = class {
  constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 44100; this.destination = {}; }
  createGain() { return { gain: { value: 0, setValueAtTime: noop, linearRampToValueAtTime: noop,
    exponentialRampToValueAtTime: noop }, connect: noop }; }
  createOscillator() { return { type: '', frequency: { setValueAtTime: noop,
    exponentialRampToValueAtTime: noop }, connect: noop, start: noop, stop: noop }; }
  createBuffer(ch, n) { return { getChannelData: () => new Float32Array(n) }; }
  createBufferSource() { return { buffer: null, connect: noop, start: noop }; }
  createBiquadFilter() { return { type: '', frequency: { value: 0 }, connect: noop }; }
  resume() {}
};
