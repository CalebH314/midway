# Headless test harness

Lives here (not in a temp dir) because the scratchpad gets wiped and took the whole
suite with it once already.

    python3 build-test.py <tail>_tail.js <out>.mjs && node <out>.mjs

* `three.mjs` — hand-built three.js stand-in. The matrix/quaternion maths is real:
  `compose()` honours euler order (the camera is YXZ) and `Camera.lookAt()` points
  −Z at its target the way the real library does. Both details have caught bugs.
* `dom.mjs` — DOM, 2D canvas, `localStorage`, `AudioContext`.
* `build-test.py` — splices the game body out of `Arcade.html` and prints the source
  hash, so a stale build can't quietly pass.

Tails: `smoke` (builds, plays every machine, walks the collision grid),
`uxtest` (sound / pause / quit), `featuretest` (hair, lighting, view toggle).
