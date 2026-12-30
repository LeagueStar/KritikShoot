# KritikShoot

A zero-dependency top-down arena shooter built with vanilla JavaScript, HTML5 Canvas 2D, and the Web Audio API.

[Play Live](https://leaguestar.github.io/KritikShoot/) · Vanilla JS · [All Rights Reserved](./LICENSE)

<!-- ![KritikShoot gameplay](./assets/preview.png) -->

## Overview

KritikShoot is a client-side survival shooter that runs without bundlers, frameworks, or external image and audio assets. It supports wave-based survival, a 4-stage Boss Rush gauntlet, deterministic Daily Seed runs with ghost replays, 3 playable ship chassis, roguelite 3-card level-up drafts, and offline installation as a Progressive Web App.

## Gameplay Systems

- **Combat & Movement**: Kinetic Dash (`0.16s` burst with `0.20s` invulnerability frames), Bullet Graze Overcharge (`+20%` fire rate and `+10` XP per grazed projectile), Signal Combo multiplier (`1x`–`8x`), physical XP Shard and Credit Cell pickups, and 4 weapons (`Gun`, `Shotgun`, `Laser`, and unlockable `Rail-Arc`) with cross-weapon swap synergies (`PRIMED` marks detonated by Laser, point-blank Shotgun bullet shattering).
- **Progression & Modes**: 3 playable ship chassis (`MK-I Viper`, `MK-II Phantom`, `MK-III Bastion`), 3-card randomized level-up drafts with 12 Build Mods and 3 branching weapon Ascension trees (levels 10, 20, and 30), persistent Upgrade Depot, 4 rotating Boss archetypes (`The Sentinel`, `The Hydra`, `The Architect`, `Signal Zero`), Boss Rush mode, `T1`–`T4` Overdrive Protocols, a Combat Codex tracking bestiary kills and 8 Credit-bounty Medals, and Daily Seed runs with shareable `#challenge=` rival ghost links.

## Architecture

- **Simulation**: Fixed 60Hz physics timestep (`_FIXED_STEP = 1/60`) decoupled from `requestAnimationFrame`, with `prevX`/`prevY` linear interpolation for smooth rendering on high-refresh displays.
- **Collision**: Swept-circle and swept-AABB continuous collision detection (`Utils.sweepCircle`, `Utils.sweepSegmentRect`), pooled `SpatialHash` broad-phase with isolated `_outerCandidates`/`_innerCandidates` scratch buffers, and Liang–Barsky line-of-sight raycasting.
- **Rendering & Memory**: Offscreen `GlowCache` pre-rendering (avoiding per-frame `ctx.shadowBlur`), fading offscreen `DecalLayer`, object pools (`Bullet`, `Particle`, `Pickup`, `DamageNumber`, `TrailManager` ring records), and an adaptive frame-time watchdog that triggers `lowPowerMode`.
- **Audio**: Procedural Web Audio API synthesizer and lookahead 128 BPM reactive step-sequencer routed through a shared `DynamicsCompressorNode` and state-driven lowpass filter, using zero external audio files.
- **Determinism & Offline**: Dual-stream `Mulberry32` seeded PRNG (`worldRng` and `combatRng`) for Daily Seed runs, `stride`-compensated `v3` ghost recording/playback, and Cache API Service Worker (`sw.js`) + `manifest.json` for offline play.

## Controls

| Action | Keyboard & Mouse | Gamepad | Touch |
|---|---|---|---|
| Move | `W` `A` `S` `D` | `Left Stick` | Left-half floating analog stick |
| Aim | `Mouse` or `Arrow Keys` | `Right Stick` | Right-half floating stick (`AUTO` or `TWIN`) |
| Fire | `Left Click` or `Space` | `RT` | Auto-fire in `AUTO`; right-stick deflection in `TWIN` |
| Kinetic Dash | `Shift` or `Right Click` | `LT` or `A` | `DASH` button (lower-right arc) |
| Cycle Weapon | `E` | `LB` / `RB` | `WEAPON` button (lower-right arc) |
| Select Weapon | `1` `2` `3` `4` | — | — |
| Draft Pick / Reroll | `1`–`3` / `R` | `X` `Y` `B` / `Back` | Tap card / `REROLL` |
| Deploy / Redeploy | `Enter` (Menu) / `R` (Game Over) | `A` (Game Over) | Tap `DEPLOY` / `REDEPLOY` |
| Pause / Quit | `Esc` / `Q` (while paused) | `Start` / — | `PAUSE` / `QUIT` (while paused) |

## Project Structure

```text
KritikShoot-main/
├── index.html          # Viewport layout, launch bay, and modal markup
├── style.css           # Signal Zero CSS tokens, chamfered plates, and responsive breakpoints
├── game.js             # 60Hz engine, Canvas 2D renderer, Web Audio synth, and Gamepad API
├── manifest.json       # Relative-path PWA manifest
├── sw.js               # Cache API service worker (kritikshoot-v1)
├── icon.svg            # 512x512 vector app icon
└── tests/
    └── engine.test.js  # Zero-dependency Node unit test suite
```

## Development & Testing

Serve the static files locally from `KritikShoot-main/`:

```bash
python3 -m http.server 8000
# or: npx serve .
```

Run syntax checks and the Node built-in test suite:

```bash
node --check game.js && node --check sw.js
node --test tests/engine.test.js
```

To inspect frame timings and active entity counts at runtime, set `const DEBUG = true;` at the top of `game.js` and press `` ` `` in-game.

## License

All Rights Reserved © 2025-2026 [LeagueStar](./LICENSE). Official deployment: https://leaguestar.github.io/KritikShoot/
