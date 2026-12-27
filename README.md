<div align="center">

# ◈ KRITIKSHOOT
### *signal zero — tactical void survival*

<sub>a top-down arena shooter built completely from scratch — no engine, no libraries, no image assets, just vanilla JS doing the most</sub>

<br/>

[![Play Live](https://img.shields.io/badge/▶_PLAY_NOW-FF4D1A?style=for-the-badge&logo=googlechrome&logoColor=white)](https://leaguestar.github.io/KritikShoot/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-F5B82E?style=for-the-badge&logo=javascript&logoColor=black)]()
[![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas-38D9F5?style=for-the-badge&logo=html5&logoColor=black)]()
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-0B0D10?style=for-the-badge)]()
[![Web Audio](https://img.shields.io/badge/Audio-Procedural-FF2A5F?style=for-the-badge)]()

</div>

<br/>

> international signal orange, ice-steel cyan, and phosphor amber burning against a matte carbon-slate void. you fly a delta-wing fighter through relentless geometric swarms, and the arena itself starts corrupting around you. every frame is earned, not borrowed.

<br/>

## ⚡ tl;dr

| | |
|---|---|
| 🎮 **genre** | top-down survival arena shooter |
| 🧠 **built with** | pure vanilla JS + Canvas + Web Audio API — zero libraries, zero frameworks |
| 📱 **plays on** | desktop *and* mobile, first-class parity, not bolted-on touch |
| 🔒 **runs at** | locked, interpolated 60Hz |
| 💾 **saves** | persistent meta-progression + local leaderboard + ghost replays, no backend required |
| 🎨 **theme** | "Signal Zero" — matte carbon-slate void with signal orange, ice-steel cyan, and phosphor amber |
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
- **Swept-Circle & Swept-AABB CCD Collision** — fast bullets and entities resolve with continuous collision detection (`sweepCircle` + `sweepSegmentRect`) against both enemies and walls/crates so nothing tunnels through at speed
- **SpatialHash Broad-Phase** — O(N) collision queries via a spatial hash grid with pooled bucket arrays and isolated `_outerCandidates` / `_innerCandidates` scratch buffers, zero per-tick GC allocation
- **GameFSM State Management** — a finite state machine drives menu, playing, paused, level-up (with queued multi-kill level-ups), ascension, and game-over transitions, with fault-tolerant save/resume hooked to tab visibility
- **GlowCache Pre-Rendering** — every glow effect is pre-rendered to an offscreen canvas and cached by color/size, eliminating live `shadowBlur` calls in hot entity, boss, pillar, and trail render loops
- **Zero-GC Hot Loops & Cached Assets** — cached `BackgroundLayer` grid pattern + `256×256` scaled vignette, pooled `TrailManager` ring records with 3-bucket stroke alpha rendering, scalar Liang–Barsky raycasting, cached `isMobile` media-query listener, persistent `_combatCtx` / `_waveCtx` / `_enemyIndexMap` / `_wallHash` / `_spawnPool` / `_synergyCache` buffers, and a shared procedural noise `AudioBuffer`
- **Adaptive Performance Budgeting** — a rolling frame-time watchdog detects `hardwareConcurrency` and struggling hardware, triggering a one-way `lowPowerMode` that trims particles/glow, disables `DecalLayer`, and simplifies synth sequencer voices without interrupting play
- **Persistent Fading `DecalLayer`** — an offscreen arena canvas stamps dash thruster arcs, exploder/boss scorch rings, Rail-Arc wall streaks, and collapsed wall rubble with a lightweight 15-frame `destination-out` fade pass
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

### dynamic wave budgeting, anomalies & daily rival challenges
enemies spawn via a **Threat Budget System** scaling with `Math.min(60, 4 + wave * 3)` (with Wave 1 onboarding at `4`), buying enemies from an unlocked bestiary until budget's spent — a smooth escalating curve instead of flat random spawns.

- **Tactical Wave Anomalies** — starting at Wave 4, every 3rd non-boss wave rolls a deterministic `worldRng` **Arena Anomaly** (`SWARM SURGE`, `OVERCLOCKED CRITS`, `VOLATILE ARENA`, `ION STORM — LOW COVER`) announced during wave transition and awarding bonus Credits on clear
- **Daily Challenge Mode & Rival Links** — a deterministic dual-stream (`worldRng` + `combatRng`) seeded run via `Mulberry32` keyed to the current UTC date, with a day-streak counter, rolling history strip, resolution-independent normalized `v3` ghost replay, Wordle-style **COPY LOG** export, and shareable `#challenge=<payload>` **CHALLENGE LINK** URLs that spawn your friend's amber rival ghost live in your arena

### kinetic dash, bullet graze & signal combo
- **Kinetic Dash (`Shift` / `Right-Click` / Mobile `DASH`)** — `0.16s` burst at `3.1×` speed with `0.20s` invulnerability frames, `1.5s` cooldown, 5 pooled cyan ghost-afterimages, and a diegetic cooldown arc around the ship
- **Bullet Graze & Overcharge** — dashing through or passing within `24px` of an enemy bullet triggers **GRAZE** (`+20%` fire rate Overcharge for `2.0s`, `+10` XP, and harmonic synth ping)
- **Physical Pickups & Signal Combo** — defeated enemies scatter pooled **XP Shards** and **Credit Cells** that magnetize into your ship and auto-vacuum on wave clear, scaled by a **Signal Combo Multiplier** (`1x → 2x → 4x → 8x` with `3.5s` decay, reset on unshielded hull damage)

### environment, cover & hazards
- **line-of-sight AI** — ranged enemies and bosses use Liang–Barsky parametric clipping raycasts to check cover before engaging
- **environmental destruction** — from wave 13 on, the arena targets central cover blocks on a rolling cadence, with a pulsing HUD warning under 30% cover
- **corruption zones** — spread periodically across the arena (and always from a defeated boss), dealing damage-over-time to player and enemies alike while amplifying specific ascension mods and the ambient audio bed

### end-of-run summary
dying displays the **MISSION FAILED** overlay with a **Run Summary** card (Total Run Kills, Wave, Time, Level, Most-Used Weapon, and Coins Earned), persists your local leaderboard entry and personal-best Daily Challenge ghost, and enables the Wordle-style **Copy Result** clipboard export on Daily runs.

<br/>

### 🚀 3 playable ship chassis
select or unlock specialized hulls directly in the **Launch Bay Hangar** (live-rendered on the menu backdrop):

1. **MK-I VIPER** *(Default)* — balanced delta-wing (`100%` HP, `100%` speed, `1` dash charge)
2. **MK-II PHANTOM** *(`180 CR`)* — stealth interceptor (`-25%` HP, `+8%` speed, `-20%` hitbox, `2` dash charges, `+50%` graze radius & Overcharge duration)
3. **MK-III BASTION** *(`240 CR`)* — heavy twin-hull gunship (`+40%` HP, `-12%` speed, `+30%` blast radius & wider Rail-Arc, radial Armor-Plating shockwave on hull hit)

### 🔥 boss rush & overdrive protocols (T1–T4)
- **Boss Rush Mode** — fight **THE SENTINEL → THE HYDRA → THE ARCHITECT → SIGNAL ZERO** back-to-back with smooth tier scaling, full HP restoration + bonus Prototype/Overclocked intermission drafts between stages, and a `+200 CR` **MISSION ACCOMPLISHED** clear bounty
- **Overdrive Protocols (`[OPS] PROTOCOLS`)** — toggle up to 4 pre-run risk modifiers (`Hyper-Hostiles`, `Glass Hull`, `Perma-Corrupt`, `Titan Bosses`) for Threat Rating `T1`–`T4` (`+25% CR` per tier). Automatically locked to `T0` on Daily Seeds for fairness

### 📖 combat codex, medals & build strip
- **`[CDX] CODEX`** — tracks lifetime kills across all 7 enemies and 4 bosses, best combo, total grazes, and **8 unlockable Medals** (`Untouchable`, `Bullet Dancer`, `Architect's Bane`, `Signal Overdrive`, `Hydra Slayer`, `Corruption Walker`, `Apex Operator`, `Gauntlet Master`) paying one-time Credit bounties
- **Post-Run Build Strip** — summarizes your Chassis, Mode/Threat, Prototype Build Mods, and Ascension chain below the Black-Box Debrief

### ⚔️ arsenal & progression

### weapons — cycle with `E` or select directly with `1` / `2` / `3` / `4`
1. **Default Gun (`1`)** — `1.0×` base fire delay; hits apply a `4s` **PRIMED** lock-on marker
2. **Shotgun / Spread (`2`)** — `1.35×` fire delay, 6-pellet burst in a 40° cone; point-blank pellets (`< 150px`) shatter incoming enemy bullets and apply heavy knockback
3. **Piercing Laser (`3`)** — `1.25×` fire delay, high-velocity cyan (`#38D9F5`, `#F5B82E` on crit) bolt punching through 4–6 targets; detonates **PRIMED** marks for `1.6×` AoE shockwaves
4. **Rail-Arc (`4`, Depot Unlock)** — heavy wall-piercing plasma beam that punches straight through destructible cover and leaves glowing decal streaks

### in-run 3-card roguelite draft & 12 build mods
kills and grazes grant XP. leveling up opens a **3-card randomized draft** across **Standard** (`+1` tier), **Overclocked** (`+2` tiers), and **Prototype** (`BUILD_MODS`, guaranteed every 3rd level) with **Rerolls (`[R]`)**:

- **12 Prototype Build Mods** — `Corrosive Rounds`, `Kinetic Overload`, `Glass Cannon Core`, `Cryo Rounds`, `Tesla Arc`, `Orbital Drone`, `Corruption Siphon`, `Explosive Swap`, `Graze Nova`, `Vampire Shield`, `Rail Velocity`, and `Scrap Salvage`
- **weapon synergies** *(tier 3+)* — **⚡ Piercing Overload**, **🩸 Vampiric Rage**, and **☢ Overcharged Beam**

### 🌳 ascension — three branching trees, three tiers deep
every weapon has its own ascension line, unlocked at levels **10 → 20 → 30**:

| weapon | base mod | tier 2 (pick one) | mastery |
|---|---|---|---|
| default gun | 🔁 Ricochet Rounds | 🌀 Chain Ricochet *or* ☣️ Volatile Ricochet | 🔥 Ricochet Mastery |
| shotgun | 💣 Detonator Pellets | 💥 Wide Blast *or* ☣️ Corrosive Blast | 🔥 Detonator Mastery |
| laser | 🍴 Beam Split | 🔱 Triple Split *or* ☣️ Amplified Beam | 🔥 Beam Mastery |

each tree's "corrupt" branch gets stronger while you're standing inside a corruption zone — mixing your ascension path with arena hazards on purpose.

### 🪙 persistent meta-progression
coins earned from waves, anomalies, and Credit Cells carry over between runs, spendable in the **Upgrade Depot**:

`[ROF] Fire Rate` `[HP+] Max HP` `[DMG] Damage` `[SPD] Move Speed` `[VEL] Bullet Speed` `[SHD] Starting Ward` `[MAG] Magnetism` `[LDT] Loadout Swap` `[RRL] Draft Rerolls` `[RLA] Rail-Arc Prototype`

<br/>

## 👾 enemy bestiary

*(Signal Zero default palette; see Accessibility for Colorblind-Safe Palette & Shape-Only Enemy ID toggles)*

| type | look | behavior |
|---|---|---|
| **Normal** | 🟧 signal orange square (`#FF4D1A`) | standard rusher, balanced HP/speed |
| **Rusher** | 🔺 crimson-rose triangle (`#FF2A5F`) | fragile, incredibly fast, proximity melee |
| **Fast** | 🟨 phosphor amber triangle (`#F5B82E`) | agile hit-and-run flanker |
| **Ranged** | 🟠 tangerine octagon (`#FF7A45`) | holds distance, LoS raycasting, orbital strafing |
| **Spread** | 🟥 alert-red pentagon (`#E03A3E`) | fires a deadly 3-way bullet spread |
| **Exploder** | 🟧 hazard-orange square (`#FF9F1C`) | detonates on proximity, massive AoE + screen shake |
| **Tank** | ⬜ armored slate hexagon (`#94A3B8`) | slow behemoth, 250% base HP, heavy melee |

### ☠️ 4 rotating boss archetypes
every 5th wave halts standard spawning for a tier-scaled boss encounter (`650 HP` at Wave 5, escalating across Waves 10/15/20+):

1. **Wave 5 — THE SENTINEL** — radial bullet rings, aimed volleys, and telegraphed charge dashes
2. **Wave 10 — THE HYDRA** — twin cores linked by a lethal rotating crimson tether (dash through for **Super Graze**; killing one enrages the survivor)
3. **Wave 15 — THE ARCHITECT** — materializes destructible barrier walls around the arena while firing 3-way volleys
4. **Wave 20 — SIGNAL ZERO** — rotating spiral bullet corridors and `0.9s` telegraphed phase-teleports that seed corruption zones

<br/>

## 🎵 procedural audio & haptics

**zero audio files.** everything's synthesized live via the Web Audio API (`OscillatorNode`, `BiquadFilterNode`, `GainNode`, `DynamicsCompressorNode`):

- **128 BPM reactive dark-synth sequencer** — lookahead-scheduled 3-layer industrial pulse (D-minor bass + kick, wave/combo hi-hats & snare, corruption-detuned cyber-arp lead, plus halftime Boss override) routed through a dynamic `BiquadFilterNode` that sweeps down to `380Hz` on pause/draft/transition and opens to `6500Hz` in combat (with dedicated Music toggle & volume slider)
- **SFX jitter & shared noise buffer** — randomized frequency sweeps on hit/shoot/dash/graze/pickup SFX reusing a single cached procedural white-noise `AudioBuffer`
- **hit-stop** — boss deaths and heavy explosions briefly freeze the physics accumulator and thud the camera, paired with 120ms-throttled mobile vibration

<br/>

## 🖥️ main menu

the menu keeps things clean — everything non-essential lives behind its own modal, launched from a dedicated button, instead of cluttering the start screen:

| button | opens |
|---|---|
| `[RANK] RECORDS` | **Leaderboard** — local high scores with Mode & Threat (`T1`–`T4`) badges |
| `[MOD] DEPOT` | **Upgrades** — the persistent Upgrade Depot |
| `[OPS] PROTOCOLS` | **Overdrive Protocols** — `T1`–`T4` risk modifiers & Credit multiplier |
| `[CDX] CODEX` | **Combat Codex** — Bestiary intel, lifetime stats, and 8 Credit-bounty Medals |
| `INTEL` | **How to Play** — objective, controls (desktop/mobile/gamepad), weapons, upgrades |
| `CFG` | **Accessibility** — shake intensity, text scale, shape ID, colorblind palette, mobile mode, music |
| `SFX` | mute toggle |

plus a callsign field, Launch Bay **Hangar** chassis selector, **DEPLOY** button, **Daily Seed** toggle (with streak & rolling history), and **Boss Rush** toggle.

<br/>

## ⌨️ controls

### desktop & gamepad
| action | keyboard / mouse | gamepad |
|---|---|---|
| move | `W` `A` `S` `D` | `Left Stick` |
| aim | `mouse` or `arrow keys` | `Right Stick` |
| fire | `left click` or `space` | `RT` |
| kinetic dash | `Shift` or `right click` | `LT` or `A` |
| cycle weapon | `E` (or `1`–`4` direct) | `LB` / `RB` |
| draft pick / reroll | `1`–`3` · `R` | `X` / `Y` / `B` · `Back` |
| instant redeploy | `R` *(on Game Over)* | `A` |
| pause | `Esc` | `Start` |
| quit to menu | `Q` *(while paused)* | — |

Dual-rumble haptics fire on damage, boss kills, and heavy crits (scaled by Accessibility Shake Intensity). Also ships as an **offline installable PWA** (`manifest.json` + `sw.js` + `icon.svg`).

### mobile
| action | control |
|---|---|
| move | left half — floating analog stick *(dead-zone curve + soft tether)* |
| aim | right half — floating directional stick *(±12° LOS aim-assist)* |
| fire | `AUTO` mode auto-aims & fires when right thumb lifted *(drag right half to override)*; `TWIN` mode fires past 25% right-stick deflection |
| aim mode toggle | `AUTO` / `TWIN` button *(top-right safe area)* |
| kinetic dash | lower-right thumb-arc `DASH` button |
| switch weapon | lower-right thumb-arc weapon button |
| pause | `⏸` |
| quit to menu | `⌂` *(while paused)* |

<br/>

## 🎨 design system — "signal zero"

matte carbon-slate plates paired with international signal orange, ice-steel cyan, and phosphor amber across DOM *and* canvas rendering — separating ally cyan projectiles from hot hostile silhouettes and toxic-lime hazards.

| token | swatch | hex |
|---|---|---|
| void background | ⬛ | `#0B0D10` |
| panel surface | 🪨 | `#14181F` |
| signal orange (primary / HP) | 🟧 | `#FF4D1A` |
| deep orange | 🟥 | `#C9320B` |
| ice-steel cyan (ally / laser / XP) | 🟦 | `#38D9F5` |
| phosphor amber (crits / credits) | 🟨 | `#F5B82E` |
| toxic lime (corruption zones) | 🟩 | `#A3E635` |
| crimson-rose alert (boss) | 🚨 | `#FF2A5F` |
| titanium white (text primary) | ⬜ | `#E8EEF2` |
| muted slate | 🩶 | `#8B98A9` |

typeset in **Chakra Petch** for display headings, **JetBrains Mono** for tabular telemetry, and **Barlow Condensed** for UI text, loaded via Google Fonts.

> high-contrast titanium white text and crisp `1px` borders keep every interactive control legible over the matte `#0B0D10` void without relying on heavy blur or neon halos.

**accessibility, built in, not bolted on:**

- 🎚 **screen shake intensity** — adjustable slider, independent of reduced-motion
- 🔠 **HUD text scale** — Normal / Large / X-Large
- ▲ **shape-only enemy ID** — thicker high-contrast outlines so enemy type reads from silhouette alone
- 🎨 **colorblind-safe palette** — deuteranopia/protanopia-safe remap for enemies and health bars
- 📱 **mobile control mode** — switch between `Auto-Aim` (default) and manual `Twin-Stick` (also accessible via the in-game `AUTO`/`TWIN` HUD button)
- **reduced motion compliance** — hooks `prefers-reduced-motion` to auto-dampen shake, particles, and hit-stop flashes

**other UI touches:**
- **Vector Tactical Cockpit** — chamfered architectural plates (`clip-path`), crisp `1px` borders, L-bracket corner accents, slanted segmented canvas HUD bars, a live animated delta-wing schematic menu backdrop, and zero live `backdrop-filter` blur
- colorblind-friendly powerup glyphs (`+` health, `✦` XP, `◈` shield, `Ξ` triple shot, `»` speed boost, `✹` rage), independent of color
- responsive docking — floating panels reparent into normal flow on small/landscape viewports
- zero-cost dev HUD — backtick (`` ` ``) toggles a frametime/entity-count overlay, fully stripped from the loop when off
- zero-dependency unit tests — run `node --test tests/engine.test.js` locally using Node's built-in test runner

<br/>

---

<div align="center">

### built with 🩸 by **LeagueStar**

**happy shooting 🚀**

</div>
