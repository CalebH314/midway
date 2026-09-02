/* A hand-built stand-in for three.js r160, just wide enough to let the arcade
   construct itself under node so its logic can be tested headlessly.
   The matrix and quaternion maths is REAL — several bugs this project has hit were
   only catchable because compose() honours euler order and Camera.lookAt() points
   -Z (not +Z) at its target the way the real library does. */
const noop = () => {};

class V3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; this.isVector3 = true; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new V3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; return this.multiplyScalar(1 / l); }
  distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
  lerpVectors(a, b, t) {
    this.x = a.x + (b.x - a.x) * t; this.y = a.y + (b.y - a.y) * t; this.z = a.z + (b.z - a.z) * t;
    return this;
  }
  lerp(v, t) { return this.lerpVectors(this, v, t); }
  applyQuaternion() { return this; }
  applyMatrix4(m) {
    const e = m.e, { x, y, z } = this;
    this.x = e[0]*x + e[4]*y + e[8]*z + e[12];
    this.y = e[1]*x + e[5]*y + e[9]*z + e[13];
    this.z = e[2]*x + e[6]*y + e[10]*z + e[14];
    return this;
  }
  setScalar(s) { this.x = this.y = this.z = s; return this; }
}
class V2 {
  constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  set(x, y) { this.x = x; this.y = y; return this; }
}
class Euler {
  constructor() { this.x = 0; this.y = 0; this.z = 0; this.order = 'XYZ'; }
  set(x, y, z, o) { this.x = x; this.y = y; this.z = z; if (o) this.order = o; return this; }
}
class Mat4 {
  constructor() { this.e = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
  copy(m) { this.e = m.e.slice(); return this; }
  /* honours the euler ORDER — treating everything as XYZ silently gives wrong
     basis vectors for the camera, which uses YXZ */
  compose(px, py, pz, rx, ry, rz, sx, sy, sz, order) {
    const RX = t => { const c = Math.cos(t), s = Math.sin(t); return [[1,0,0],[0,c,-s],[0,s,c]]; };
    const RY = t => { const c = Math.cos(t), s = Math.sin(t); return [[c,0,s],[0,1,0],[-s,0,c]]; };
    const RZ = t => { const c = Math.cos(t), s = Math.sin(t); return [[c,-s,0],[s,c,0],[0,0,1]]; };
    const mul = (A, B) => {
      const C = [[0,0,0],[0,0,0],[0,0,0]];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        let v = 0; for (let k = 0; k < 3; k++) v += A[i][k] * B[k][j]; C[i][j] = v;
      }
      return C;
    };
    const map = { X: RX(rx), Y: RY(ry), Z: RZ(rz) };
    const o = (order || 'XYZ').toUpperCase();
    let R = mul(mul(map[o[0]], map[o[1]]), map[o[2]]);
    this.e = [
      R[0][0]*sx, R[1][0]*sx, R[2][0]*sx, 0,
      R[0][1]*sy, R[1][1]*sy, R[2][1]*sy, 0,
      R[0][2]*sz, R[1][2]*sz, R[2][2]*sz, 0,
      px, py, pz, 1
    ];
    return this;
  }
  static multiplyMatrices(a, b) {
    const ae = a.e, be = b.e, te = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      te[c*4+r] = ae[r]*be[c*4] + ae[4+r]*be[c*4+1] + ae[8+r]*be[c*4+2] + ae[12+r]*be[c*4+3];
    }
    const m = new Mat4(); m.e = te; return m;
  }
  lookAt(eye, target, up) {
    let zx = eye.x - target.x, zy = eye.y - target.y, zz = eye.z - target.z;
    let zl = Math.hypot(zx, zy, zz); if (!zl) zz = 1, zl = 1;
    zx /= zl; zy /= zl; zz /= zl;
    let xx = up.y*zz - up.z*zy, xy = up.z*zx - up.x*zz, xz = up.x*zy - up.y*zx;
    let xl = Math.hypot(xx, xy, xz);
    if (!xl) { xx = up.y*zz - up.z*(zy + 1e-4); xy = up.z*zx - up.x*zz;
               xz = up.x*(zy + 1e-4) - up.y*zx; xl = Math.hypot(xx, xy, xz) || 1; }
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
    this.e = [xx,xy,xz,0, yx,yy,yz,0, zx,zy,zz,0, 0,0,0,1];
    return this;
  }
}
class Quat {
  constructor() { this.x = 0; this.y = 0; this.z = 0; this.w = 1; }
  copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromEuler() { return this; }
  setFromRotationMatrix(m) {
    const te = m.e;
    const m11=te[0],m12=te[4],m13=te[8], m21=te[1],m22=te[5],m23=te[9],
          m31=te[2],m32=te[6],m33=te[10];
    const trace = m11 + m22 + m33;
    if (trace > 0) { const s = .5/Math.sqrt(trace+1);
      this.w = .25/s; this.x = (m32-m23)*s; this.y = (m13-m31)*s; this.z = (m21-m12)*s;
    } else if (m11 > m22 && m11 > m33) { const s = 2*Math.sqrt(1+m11-m22-m33);
      this.w = (m32-m23)/s; this.x = .25*s; this.y = (m12+m21)/s; this.z = (m13+m31)/s;
    } else if (m22 > m33) { const s = 2*Math.sqrt(1+m22-m11-m33);
      this.w = (m13-m31)/s; this.x = (m12+m21)/s; this.y = .25*s; this.z = (m23+m32)/s;
    } else { const s = 2*Math.sqrt(1+m33-m11-m22);
      this.w = (m21-m12)/s; this.x = (m13+m31)/s; this.y = (m23+m32)/s; this.z = .25*s; }
    return this;
  }
  slerpQuaternions(qa, qb, t) {
    let { x:ax, y:ay, z:az, w:aw } = qa;
    let { x:bx, y:by, z:bz, w:bw } = qb;
    let cos = ax*bx + ay*by + az*bz + aw*bw;
    if (cos < 0) { bx=-bx; by=-by; bz=-bz; bw=-bw; cos=-cos; }
    let ra, rb;
    if (cos < .999999) { const h = Math.acos(cos), s = Math.sqrt(1-cos*cos);
      ra = Math.sin((1-t)*h)/s; rb = Math.sin(t*h)/s; }
    else { ra = 1-t; rb = t; }
    this.x = ax*ra + bx*rb; this.y = ay*ra + by*rb;
    this.z = az*ra + bz*rb; this.w = aw*ra + bw*rb;
    return this;
  }
  /* closed form: rotate (0,0,-1) — a camera's forward — by this quaternion */
  forward() {
    const { x, y, z, w } = this;
    return { x: -2*(x*z + w*y), y: -2*(y*z - w*x), z: -1 + 2*(x*x + y*y) };
  }
}

class Color { constructor(c) { this.v = c; } setHex(h) { this.v = h; return this; } }
function matProxy(p = {}) {
  const t = { ...p, color: new Color(p.color), isMaterial: true };
  t.clone = () => matProxy(p);
  t.dispose = noop;
  return new Proxy(t, {
    get(t, k) { return k in t ? t[k] : noop; },
    set(t, k, v) { t[k] = v; return true; }
  });
}

let OID = 0;
class Object3D {
  constructor() {
    this.id = OID++; this.position = new V3(); this.rotation = new Euler();
    this.scale = new V3(1,1,1); this.quaternion = new Quat();
    this.children = []; this.parent = null; this.visible = true; this.userData = {};
    this.matrix = new Mat4(); this.matrixWorld = new Mat4(); this.isObject3D = true;
  }
  add(...o) { for (const c of o) if (c) { c.parent = this; this.children.push(c); } return this; }
  remove(o) { const i = this.children.indexOf(o); if (i >= 0) this.children.splice(i, 1); return this; }
  traverse(fn) { fn(this); for (const c of this.children) c.traverse(fn); }
  updateWorldMatrix(up, down) {
    if (up && this.parent) this.parent.updateWorldMatrix(true, false);
    this.matrix.compose(this.position.x, this.position.y, this.position.z,
      this.rotation.x, this.rotation.y, this.rotation.z,
      this.scale.x, this.scale.y, this.scale.z, this.rotation.order);
    this.matrixWorld = this.parent
      ? Mat4.multiplyMatrices(this.parent.matrixWorld, this.matrix)
      : new Mat4().copy(this.matrix);
    if (down !== false) for (const c of this.children) c.updateWorldMatrix(false, true);
    return this;
  }
  updateMatrixWorld() { this.updateWorldMatrix(false, true); return this; }
  /* Object3D points +Z at the target; Camera and Light point -Z. Getting this
     backwards docks every camera facing exactly the wrong way. */
  lookAt(t) {
    const m = new Mat4();
    if (this.isCamera || this.isLight) m.lookAt(this.position, t, { x:0, y:1, z:0 });
    else m.lookAt(t, this.position, { x:0, y:1, z:0 });
    this.quaternion.setFromRotationMatrix(m);
    return this;
  }
  translateX(d) { this.position.x += d; return this; }
  translateY(d) { this.position.y += d; return this; }
  translateZ(d) { this.position.z += d; return this; }
  rotateX(a) { this.rotation.x += a; return this; }
  rotateY(a) { this.rotation.y += a; return this; }
  rotateZ(a) { this.rotation.z += a; return this; }
  clone() { const c = new this.constructor(); c.position.copy(this.position); return c; }
}
class Group extends Object3D {}
class Mesh extends Object3D {
  constructor(g, m) { super(); this.geometry = g || new BufferGeometry(); this.material = m; this.isMesh = true; }
  clone() {
    const c = new Mesh(this.geometry, this.material);
    c.position.copy(this.position);
    c.rotation.set(this.rotation.x, this.rotation.y, this.rotation.z);
    c.scale.copy(this.scale); return c;
  }
}
class Sprite extends Object3D { constructor(m) { super(); this.material = m; this.isSprite = true; } }
class Line extends Object3D {
  constructor(g, m) { super(); this.geometry = g; this.material = m; }
  computeLineDistances() { return this; }
}
class BufferAttribute {
  constructor(a, i) { this.array = a; this.itemSize = i; this.needsUpdate = false; }
}
class BufferGeometry {
  constructor() { this.attributes = {}; this.boundingBox = null; }
  setAttribute(n, a) { this.attributes[n] = a; return this; }
  computeBoundingBox() {
    this.boundingBox = new Box3();
    this.boundingBox.min.set(-.5,-.5,-.5); this.boundingBox.max.set(.5,.5,.5);
    return this;
  }
  dispose() {}
}
class Box3 {
  constructor() { this.min = new V3(Infinity,Infinity,Infinity); this.max = new V3(-Infinity,-Infinity,-Infinity); }
  makeEmpty() { this.min.set(Infinity,Infinity,Infinity); this.max.set(-Infinity,-Infinity,-Infinity); return this; }
  isEmpty() { return this.max.x < this.min.x; }
  copy(b) { this.min.copy(b.min); this.max.copy(b.max); return this; }
  union(b) {
    this.min.set(Math.min(this.min.x,b.min.x), Math.min(this.min.y,b.min.y), Math.min(this.min.z,b.min.z));
    this.max.set(Math.max(this.max.x,b.max.x), Math.max(this.max.y,b.max.y), Math.max(this.max.z,b.max.z));
    return this;
  }
  applyMatrix4(m) {
    const pts = [];
    for (const x of [this.min.x, this.max.x]) for (const y of [this.min.y, this.max.y])
      for (const z of [this.min.z, this.max.z]) pts.push(new V3(x,y,z).applyMatrix4(m));
    this.makeEmpty();
    for (const p of pts) {
      this.min.set(Math.min(this.min.x,p.x), Math.min(this.min.y,p.y), Math.min(this.min.z,p.z));
      this.max.set(Math.max(this.max.x,p.x), Math.max(this.max.y,p.y), Math.max(this.max.z,p.z));
    }
    return this;
  }
}
class G extends BufferGeometry {}
class Scene extends Object3D { constructor() { super(); this.background = null; this.fog = null; } }
class PerspectiveCamera extends Object3D {
  constructor(f, a, n, fa) { super(); this.isCamera = true; this.fov=f; this.aspect=a; this.near=n; this.far=fa; }
  updateProjectionMatrix() {}
}
class Raycaster {
  constructor() { this.ray = { direction: new V3(0,0,-1), origin: new V3() }; }
  setFromCamera() {} intersectObjects() { return []; } intersectObject() { return []; }
}
class CanvasTexture {
  constructor(c) { this.image = c; this.needsUpdate = false; this.repeat = new V2(1,1); this.userData = {}; }
  dispose() {}
}
class Light extends Object3D {
  constructor(c, i) { super(); this.isLight = true; this.color = new Color(c); this.intensity = i;
    this.shadow = { mapSize: new V2(), camera: {}, bias: 0 }; }
}

export const Vector3 = V3, Vector2 = V2, Quaternion = Quat, Matrix4 = Mat4;
export { Euler, Object3D, Group, Mesh, Sprite, Line, BufferGeometry, BufferAttribute,
         Box3, Scene, PerspectiveCamera, Raycaster, CanvasTexture, Color };
export class BoxGeometry extends G {}
export class CylinderGeometry extends G {}
export class SphereGeometry extends G {}
export class PlaneGeometry extends G {}
export class TorusGeometry extends G {}
export class TubeGeometry extends G {}
export class CatmullRomCurve3 { constructor(p) { this.points = p; } }
export const MeshStandardMaterial = function (o) { return matProxy(o); };
export const MeshBasicMaterial    = function (o) { return matProxy(o); };
export const MeshPhysicalMaterial = function (o) { return matProxy(o); };
export const SpriteMaterial       = function (o) { return matProxy(o); };
export const LineDashedMaterial   = function (o) { return matProxy(o); };
export class AmbientLight extends Light {}
export class HemisphereLight extends Light {}
export class DirectionalLight extends Light {}
export class PointLight extends Light {}
export class Fog { constructor(c, n, f) { this.color = c; this.near = n; this.far = f; } }
export class WebGLRenderer {
  constructor() {
    this.shadowMap = {}; this.domElement = globalThis.document.createElement('canvas');
    this.outputColorSpace = null; this.toneMapping = null; this.toneMappingExposure = 1;
  }
  setSize() {} setPixelRatio() {} render() {}
}
export const FrontSide = 0, BackSide = 1, DoubleSide = 2;
export const AdditiveBlending = 2, NormalBlending = 1;
export const SRGBColorSpace = 'srgb', LinearFilter = 1006, RepeatWrapping = 1000;
export const ACESFilmicToneMapping = 4;
