# The Midway

A full-scale 3D arcade and sports bar that runs entirely in one HTML file. No build
step, no backend, no dependencies at runtime.

**Play it:** https://YOUR-USERNAME.github.io/midway/

## What's in here

| file | what it is |
|---|---|
| `Arcade.html` | the source you edit — pulls three.js from a CDN |
| `index.html` | the built page GitHub Pages serves — three.js inlined, **zero** network requests |
| `tools/build.py` | bakes `Arcade.html` → `index.html` |
| `tools/three.module.js` | vendored three.js r160 |

After editing `Arcade.html`:

```bash
python3 tools/build.py
git commit -am "..." && git push
```

The live site updates on push. `index.html` is committed deliberately — Pages serves
static files, so the built artifact has to be in the repo.

## The floor

40-odd original cabinets, each built to the real thing's geometry and mechanics:
skee-ball with a real 30° jump ramp, a coin pusher, a light-gun cabinet that reloads
when you shoot off-screen, bowling, air hockey, a high striker, four ticket wheels,
video poker, cornhole, a batting cage, Pop the Lock, Stacker, and more.

Plus a sports bar, a dining room, billiards, working restrooms, and a crowd of 24
people who wander the floor, play the machines, and come over to talk to you every
few minutes.

### Economy
Tickets are the only currency. Win them on the cabinets, trade them at a kiosk for
credits, bank them at the ATM (banked tickets earn 1%/min while you're away, capped
at 30 minutes a visit), and spend them at the armoury on explosives.

### The back door
There is a diagnostic combo left in the credit kiosks. Using it has consequences.

## Notes

* Everything is original work — no real company's brands, cabinets or artwork.
* The page is deliberately self-contained: `index.html` fetches nothing at runtime,
  so it works offline, from a `file://` URL, or on any static host.
