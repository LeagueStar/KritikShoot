<div align="center">

# 🩸 KRITIKSHOOT
### *crimson-void survival, no cap*

<sub>a top-down arena shooter built completely from scratch — no engine, no libraries, no image assets, just vanilla JS doing the most</sub>

<br/>

[![Play Live](https://img.shields.io/badge/▶_PLAY_NOW-CD1C18?style=for-the-badge&logo=googlechrome&logoColor=white)](https://leaguestar.github.io/KritikShoot/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)]()
[![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas-9400D3?style=for-the-badge&logo=html5&logoColor=white)]()
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-14040D?style=for-the-badge)]()
[![Web Audio](https://img.shields.io/badge/Audio-Procedural-ED80E9?style=for-the-badge)]()

</div>

<br/>

> blood-red primaries, electric violet accents, lavender highlights, burning against a near-black void. you fly a delta-wing fighter through relentless neon swarms, and the arena itself starts corrupting around you. every frame is earned, not borrowed.

<br/>

## ⚡ tl;dr

| | |
|---|---|
| 🎮 **genre** | top-down survival arena shooter |
| 🧠 **built with** | pure vanilla JS + Canvas + Web Audio API — zero libraries, zero frameworks |
| 📱 **plays on** | desktop *and* mobile, first-class parity, not bolted-on touch |
| 🔒 **runs at** | locked, interpolated 60Hz |
| 💾 **saves** | persistent meta-progression + local leaderboard + ghost replays, no backend required |
| 🎨 **theme** | "Blood Orchid" — chili-spice reds fused with wisteria-bloom violets |
| 👻 **the hook** | corruption zones reshape the arena and your build, and your daily-challenge ghost races you |

<br/>

## 🌌 overview

**KritikShoot** is a high-octane survival shooter where you pilot a sharp, swept-back delta-wing fighter against escalating waves of neon geometric enemies. Dynamic wave generation, deep in-run progression, a persistent meta-economy, daily seeded challenges with ghost replays, and multi-phase boss fights — all engineered natively, no shortcuts.

<br/>

## 👻 the hook — corruption isn't just a boss drop anymore

corruption zones spread across the arena on a rolling schedule — not only from boss deaths — and they actively warp how you play:

- standing inside one **buffs specific ascension mods**: ricochets bounce an extra time, detonator blasts deal double damage, beams pierce one more enemy
- zone density drives an **ambient corruption level** that bleeds into the procedural audio bed in real time
- every kill can leave its own small corruption pulse via the **Corrosive Rounds** build mod, turning the arena into a slow-burning hazard of your own making

and on **Daily Challenge** runs, a translucent **ghost of your personal-best run** replays alongside you — same seed, same waves, racing your own best pace in real time.

<br/>

## 🛠️ core engine & micro-optimizations

built for flawless high-Hz performance, entirely hand-rolled:

- **Fixed-Timestep Physics + Temporal Interpolation** — an accumulator decouples physics (locked 60Hz) from the render loop; every entity caches `prevX`/`prevY` and renders via `lerp`, eliminating stutter on 120Hz/144Hz displays
- **Swept-Circle CCD Collision** — fast bullets and entities resolve with continuous collision detection so nothing tunnels through at speed
- **SpatialHash Broad-Phase** — O(N) collision queries via a spatial hash grid with pooled bucket arrays, zero per-tick GC allocation
- **GameFSM State Management** — a finite state machine drives menu, playing, paused, level-up, ascension, and game-over transitions, with fault-tolerant save/resume hooked to tab visibility
- **GlowCache Pre-Rendering** — every glow effect is pre-rendered to an offscreen canvas and cached by color/size, eliminating live `shadowBlur` calls in hot entity, boss, pillar, and trail render loops
- **Zero-GC Hot Loops & Cached Assets** — cached `BackgroundLayer` grid pattern + `256×256` scaled vignette, pooled `TrailManager` ring records with 3-bucket stroke alpha rendering, persistent `_combatCtx` / `_waveCtx` / `_enemyIndexMap` / `_spawnPool` / `_outerCandidates` / `_innerCandidates` buffers (zero per-tick allocations), and a shared procedural noise `AudioBuffer`
- **Adaptive Performance Budgeting** — a rolling frame-time watchdog detects `hardwareConcurrency` and struggling hardware, triggering a one-way `lowPowerMode` that trims particles and glow without interrupting play
- **Advanced Memory Pooling & Compaction** — bullets, particles, and floating damage numbers run through custom object pools; dead entities are bulk-compacted, and active in-game HUD buttons omit live `backdrop-filter` blur over the canvas
- **Batched Rendering Passes** — `ctx.save()`/`restore()` grouped by category to cut draw-call overhead

<br/>

## 📱 full mobile parity

not a desktop game with touch duct-taped on — mobile is a first-class citizen:

- **HiDPI & logical arena scaling** — DPR-capped canvas (`<= 2x`) with `worldScale` guaranteeing at least a `960×540` logical arena on phones, paired with a separate `1:1` CSS-pixel `dpr` pass so HUD text and floating stick rings render razor-sharp directly under your thumbs
- **compact landscape HUD & safe areas** — on `< 500px` landscape screens, the top-left HUD collapses into a `<= 46px` horizontal strip measured via a DOM `env(safe-area-inset-*)` probe and clamped clear of right-side buttons, keeping the left move zone unobstructed
- **orientation lock + rotate prompt** — locks landscape where supported, prompts if held in portrait
- **floating dual-zone twin-stick + AUTO/TWIN toggle** — left half spawns a floating analog move stick (dead-zone curve + soft tether); right half spawns a floating directional aim stick with subtle ±12° LOS aim-assist. Defaults to **AUTO** (smooth auto-aim + auto-fire when your right thumb is lifted, instant manual override on drag) or switch anytime to **TWIN** (manual twin-stick firing)
- **mobile fairness tuning & haptics** — `0.8×` graze hurtbox, `0.9×` enemy bullet speed, lower-right thumb-arc weapon button, and 120ms-throttled `navigator.vibrate` pulses

<br/>

## 🎮 gameplay systems

### dynamic wave budgeting & daily challenges
enemies spawn via a **Threat Budget System** scaling with `Math.min(60, 8 + wave * 3)`, buying enemies from an unlocked bestiary until budget's spent — a smooth escalating curve instead of flat random spawns.

- **Daily Challenge Mode** — a deterministic seeded run via a `Mulberry32` PRNG keyed to the current UTC date (driving spawns, crits, powerup drops, and mod rolls), with a 🔥 day-streak counter, a rolling history strip, a position-interpolated personal-best ghost replay, and a Wordle-style "Copy Result" clipboard export

### environment, cover & hazards
- **line-of-sight AI** — ranged enemies and bosses use Liang–Barsky parametric clipping raycasts to check cover before engaging
- **environmental destruction** — from wave 13 on, the arena targets central cover blocks on a rolling cadence, with a pulsing HUD warning under 30% cover
- **corruption zones** — spread periodically across the arena (and always from a defeated boss), dealing damage-over-time to player and enemies alike while amplifying specific ascension mods and the ambient audio bed

### end-of-run summary
dying displays the **MISSION FAILED** overlay with a **Run Summary** card (Total Run Kills, Wave, Time, Level, Most-Used Weapon, and Coins Earned), persists your local leaderboard entry and personal-best Daily Challenge ghost, and enables the Wordle-style **Copy Result** clipboard export on Daily runs.

<br/>

## ⚔️ arsenal & progression

### weapons — cycle with `E` / `Shift` or select directly with `1` / `2` / `3`
1. **Default Gun (`1`)** — `1.0×` base fire delay, reliable single-target damage
2. **Shotgun / Spread (`2`)** — `1.35×` fire delay, dense 6-pellet burst in a 40° cone balanced for mid-range burst
3. **Piercing Laser (`3`)** — `1.25×` fire delay, high-velocity warm-glow (`#FFA896`) bolt punching through up to 4 distinct targets (6 under Piercing Overload)

### in-run leveling
kills grant XP. leveling up pauses the game for a stackable upgrade:

`⚡ Move Speed` `❤ Max Health` `💥 Damage` `🔥 Fire Rate` `🚀 Bullet Speed` `🎯 Crit Chance` `🩸 Lifesteal`

- **weapon synergies** *(tier 3+)* — stack Crit Chance on Laser to unlock **⚡ Piercing Overload**, Lifesteal during Rage for **🩸 Vampiric Rage**, or Fire Rate on Laser for **☢ Overcharged Beam**
- **build mods** *(from level 3)* — pick a defining trait for the run: **☣️ Corrosive Rounds** (kills leave a corruption pulse, -10% damage), **🎱 Kinetic Overload** (25% ricochet chance on non-crits, -5% crit), or **💀 Glass Cannon Core** (+40% damage, -25% max HP)

### 🌳 ascension — three branching trees, three tiers deep
every weapon has its own ascension line, unlocked at levels **10 → 20 → 30**:

| weapon | base mod | tier 2 (pick one) | mastery |
|---|---|---|---|
| default gun | 🔁 Ricochet Rounds | 🌀 Chain Ricochet *or* ☣️ Volatile Ricochet | 🔥 Ricochet Mastery |
| shotgun | 💣 Detonator Pellets | 💥 Wide Blast *or* ☣️ Corrosive Blast | 🔥 Detonator Mastery |
| laser | 🍴 Beam Split | 🔱 Triple Split *or* ☣️ Amplified Beam | 🔥 Beam Mastery |

each tree's "corrupt" branch gets stronger while you're standing inside a corruption zone — mixing your ascension path with arena hazards on purpose.

### 🪙 persistent meta-progression
coins earned from wave completion and survival time carry over between runs, spendable in the **Upgrade Depot**:

`⚡ Fire Rate` `❤ Max HP` `💥 Damage` `🏃 Move Speed` `🚀 Bullet Speed` `🛡 Starting Ward` `🧲 Magnetism` `🔫 Loadout Swap`

<br/>

## 👾 enemy bestiary

*(Blood Orchid default palette; see Accessibility for Colorblind-Safe Palette & Shape-Only Enemy ID toggles)*

| type | look | behavior |
|---|---|---|
| **Normal** | 🟥 crimson square (`#CD1C18`) | standard rusher, balanced HP/speed |
| **Rusher** | 🔺 deep crimson triangle (`#9B1313`) | fragile, incredibly fast, proximity melee |
| **Fast** | 🔸 warm-glow triangle (`#FFA896`) | agile hit-and-run flanker |
| **Ranged** | 🩷 magenta octagon (`#ED80E9`) | holds distance, LoS raycasting, orbital strafing |
| **Spread** | 🛑 deep crimson pentagon (`#9B1313`) | fires a deadly 3-way bullet spread |
| **Exploder** | 🟧 coral-red square (`#E66257`) | detonates on proximity, massive AoE + screen shake |
| **Tank** | 🟣 electric-violet hexagon (`#9400D3`) | slow behemoth, 250% base HP, heavy melee |

### ☠️ boss encounters
every 5th wave halts standard spawning for a three-phase fight, and death seeds a fresh corruption zone on the spot:

1. **Radial Hell** — expanding, interleaved bullet rings
2. **Rest & Volley** — tracks the player with a targeted 3-round burst
3. **Charge Dash** — telegraphed flash, then a hyper-speed dash to the player's last known position

<br/>

## 🎵 procedural audio & haptics

**zero audio files.** everything's synthesized live via the Web Audio API (`OscillatorNode`, `BiquadFilterNode`, `GainNode`):

- **dynamic ambient bed** — detuned drones with a slow breathing LFO scaling with wave progress, enemy density, *and* live corruption-zone coverage, automatically suspended on tab hide and resumed on return
- **SFX jitter & shared noise buffer** — randomized frequency sweeps on hit/shoot SFX to dodge auditory fatigue, reusing a single cached procedural white-noise `AudioBuffer`
- **hit-stop** — boss deaths and heavy explosions briefly freeze the physics accumulator and thud the camera, paired with 120ms-throttled mobile vibration

<br/>

## 🖥️ main menu

the menu keeps things clean — everything non-essential lives behind its own modal, launched from a dedicated button, instead of cluttering the start screen:

| button | opens |
|---|---|
| 🏆 | **Leaderboard** — local high scores |
| 🛠 | **Upgrades** — the persistent Upgrade Depot |
| ❓ | **How to Play** — objective, controls, weapons, upgrades |
| ⚙ | **Accessibility** — shake intensity, text scale, shape ID, colorblind palette, mobile control mode |
| 🔊 | mute toggle |

plus a callsign field, a **DEPLOY** button, and a **Daily Challenge** toggle showing today's date, your streak, and a rolling history strip of past results.

<br/>

## ⌨️ controls

### desktop
| action | key |
|---|---|
| move | `W` `A` `S` `D` |
| aim | `mouse` or `arrow keys` *(arrows override mouse while held)* |
| fire | `left click` or `space` |
| cycle weapon | `E` or `Shift` |
| select weapon directly | `1` (Gun) · `2` (Shotgun) · `3` (Laser) |
| pause | `Esc` |
| quit to menu | `Q` *(while paused)* |

### mobile
| action | control |
|---|---|
| move | left half — floating analog stick *(dead-zone curve + soft tether)* |
| aim | right half — floating directional stick *(±12° LOS aim-assist)* |
| fire | `AUTO` mode auto-aims & fires when right thumb lifted *(drag right half to override)*; `TWIN` mode fires past 25% right-stick deflection |
| aim mode toggle | `AUTO` / `TWIN` button *(top-right safe area)* |
| switch weapon | lower-right thumb-arc weapon button |
| pause | `⏸` |
| quit to menu | `⌂` *(while paused)* |

<br/>

## 🎨 design system — "blood orchid"

chili-spice reds fused with wisteria-bloom violets, applied across DOM *and* canvas rendering — not just the menu.

| token | swatch | hex |
|---|---|---|
| void background | ⬛ | `#14040D` |
| panel surface | 🟪 | `#2A0A1C` |
| primary crimson | 🟥 | `#CD1C18` |
| primary deep | 🟥 | `#9B1313` |
| accent violet | 🟣 | `#9400D3` |
| accent magenta | 🩷 | `#ED80E9` |
| text highlight | ⬜ | `#D3D3FF` |
| warm glow | 🟧 | `#FFA896` |

typeset in **Cinzel** for display headings and **Barlow Condensed** for UI text, loaded via Google Fonts.

> primary crimson runs low-contrast against the void by design — interactive labels default to white/highlight text instead of color-on-color, so nothing gets lost.

**accessibility, built in, not bolted on:**

- 🎚 **screen shake intensity** — adjustable slider, independent of reduced-motion
- 🔠 **HUD text scale** — Normal / Large / X-Large
- ▲ **shape-only enemy ID** — thicker high-contrast outlines so enemy type reads from silhouette alone
- 🎨 **colorblind-safe palette** — deuteranopia/protanopia-safe remap for enemies and health bars
- 📱 **mobile control mode** — switch between `Auto-Aim` (default) and manual `Twin-Stick` (also accessible via the in-game `AUTO`/`TWIN` HUD button)
- **reduced motion compliance** — hooks `prefers-reduced-motion` to auto-dampen shake, particles, and hit-stop flashes

**other UI touches:**
- glassmorphism overlays — `backdrop-filter: blur` + glowing borders across menu modals (kept off active in-game HUD buttons for 60fps mobile performance)
- colorblind-friendly powerup glyphs (`+` health, `✦` XP, `◈` shield, `Ξ` triple shot, `»` speed boost, `✹` rage), independent of color
- responsive docking — floating panels reparent into normal flow on small/landscape viewports
- zero-cost dev HUD — backtick (`` ` ``) toggles a frametime/entity-count overlay, fully stripped from the loop when off

<br/>

---

<div align="center">

### built with 🩸 by **LeagueStar**

**happy shooting 🚀**

</div>
