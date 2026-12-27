<div align="center">

# ◈ KRITIKSHOOT
### *signal zero — tactical void survival*

<sub>a zero-dependency top-down arena shooter built from scratch — vanilla JS, HTML5 Canvas, Web Audio synth, and offline PWA</sub>

<br/>

[![Play Live](https://img.shields.io/badge/▶_PLAY_NOW-FF4D1A?style=for-the-badge&logo=googlechrome&logoColor=white)](https://leaguestar.github.io/KritikShoot/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-F5B82E?style=for-the-badge&logo=javascript&logoColor=black)]()
[![HTML5 Canvas](https://img.shields.io/badge/HTML5-Canvas-38D9F5?style=for-the-badge&logo=html5&logoColor=black)]()
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-0B0D10?style=for-the-badge)]()
[![Web Audio](https://img.shields.io/badge/Audio-Procedural-FF2A5F?style=for-the-badge)]()
[![Offline PWA](https://img.shields.io/badge/Offline-PWA-A3E635?style=for-the-badge)]()
[![Gamepad Ready](https://img.shields.io/badge/Gamepad-Dual_Rumble-E8EEF2?style=for-the-badge)]()

</div>

<br/>

> international signal orange, ice-steel cyan, and phosphor amber burning against a matte carbon-slate void. pilot 3 specialized tactical chassis through relentless vector swarms, bend corruption zones to your build, and race your own or a rival's ghost in real time.

<br/>

## ⚡ tl;dr

| | |
|---|---|
| 🎮 **genre** | top-down survival arena shooter (Standard, Daily Seed, Boss Rush) |
| 🧠 **built with** | pure vanilla JS + Canvas 2D + Web Audio API — zero libraries, zero build step |
| 🕹️ **plays on** | **Desktop** (KBM), **Mobile** (floating twin-stick + AUTO/TWIN), and **Gamepad** (dual-rumble) |
| 🚀 **hangar** | 3 playable ship chassis (**MK-I VIPER**, **MK-II PHANTOM**, **MK-III BASTION**) |
| 🔥 **endgame** | **Boss Rush** 4-boss gauntlet + **T1–T4 Overdrive Protocols** |
| 📖 **progression** | **Combat Codex** (Bestiary + 8 Credit-bounty Medals), Upgrade Depot, 3-card drafts |
| 👻 **the hook** | arena-reshaping corruption zones + shareable `#challenge=` Rival Ghost links |
| 📦 **installable** | offline-capable **PWA** (`manifest.json` + `sw.js` + `icon.svg`) |

<br/>

## 🌌 overview

**KritikShoot** is a zero-dependency survival shooter where you pilot 3 distinct vector hulls against escalating waves of tactical Signal Zero silhouettes. Dynamic wave budgeting, 4 rotating multi-phase bosses, Boss Rush gauntlets, T1–T4 Overdrive risk modifiers, a persistent meta-economy, Combat Codex medals, and deterministic Daily Challenges with shareable Rival Ghost links — all engineered natively in a single JS engine.

<br/>

## 👻 the hook — corruption & rival ghosts

corruption zones spread across the arena on a rolling schedule — and from defeated bosses — actively warping combat:

- standing inside one **buffs specific ascension mods**: ricochets bounce an extra time, detonator blasts deal double damage, beams pierce one more enemy
- zone density drives an **ambient corruption level** that feeds into the procedural 128 BPM synth sequencer in real time
- every kill can leave its own small corruption pulse via **Corrosive Rounds**, while **Corruption Siphon** turns toxic zones into `+6 HP/s` healing fields

on **Daily Seed** runs, your personal-best **v3 Ghost** replays alongside you — and sharing a `#challenge=<payload>` link lets friends race your phosphor-amber **Rival Ghost** live under identical `worldRng` / `combatRng` seeds.

<br/>

## 🛠️ core engine & micro-optimizations

built for locked 60Hz simulation and high-Hz displays, entirely hand-rolled:

- **Fixed-Timestep Physics + Temporal Interpolation** — an accumulator decouples physics (locked `1/60s`) from `requestAnimationFrame`; every entity caches `prevX`/`prevY` and renders via `lerp` for zero stutter on 120Hz/144Hz monitors
- **Swept-Circle & Swept-AABB CCD Collision** — fast bullets and entities resolve with continuous collision detection (`sweepCircle` + `sweepSegmentRect`) against enemies, walls, and indestructible crates
- **SpatialHash Broad-Phase** — O(N) queries via spatial hashing with isolated `_outerCandidates` / `_innerCandidates` scratch buffers and zero per-tick allocations
- **GameFSM State Management** — clean finite state machine driving `MENU`, `PLAYING`, `PAUSED`, `WAVE_TRANSITION`, `LEVEL_UP` (with queued multi-kill level-ups & Boss Rush intermission drafts), and `GAME_OVER`
- **GlowCache Pre-Rendering** — glow sprites are cached by color/size to an offscreen canvas, eliminating live `ctx.shadowBlur` inside entity, boss, pillar, and trail loops
- **Zero-GC Hot Loops & Cached Assets** — cached `BackgroundLayer` grid pattern + `256×256` scaled vignette, pooled `TrailManager` ring records, scalar Liang–Barsky raycasting, cached `isMobile` media-query listener, persistent `_combatCtx` / `_waveCtx` / `_enemyIndexMap` / `_wallHash` / `_spawnPool` / `_synergyCache` buffers, and a shared white-noise `AudioBuffer`
- **Adaptive Performance Budgeting** — rolling frame-time watchdog detects struggling hardware and engages `lowPowerMode`, trimming particles/glow, disabling `DecalLayer`, and simplifying synth voices without interrupting play
- **Persistent Fading `DecalLayer`** — offscreen arena canvas stamping dash thruster arcs, blast scorch rings, Rail-Arc/Laser streaks, and collapsed wall rubble with a lightweight 15-frame `destination-out` fade pass
- **Object Pooling & Compaction** — `Bullet`, `Particle`, `DamageNumber`, `Pickup` shards/cells, `0.75s` geometric spawn portals, and 5 dash ghost-afterimages all run through static/object pools with bulk compaction
- **Stride-Compensated Rival Ghosts** — downsampled `#challenge=` payloads encode `st: stride` so rival runs replay at true `1:1` wall-clock speed

<br/>

## 📱 full mobile parity

first-class mobile engineering, not bolted-on touch:

- **HiDPI & logical arena scaling** — DPR-capped canvas (`<= 2x`) with `worldScale` guaranteeing at least a `960×540` logical arena on phones, paired with a separate `1:1` CSS-pixel `dpr` pass so HUD text and floating stick rings render razor-sharp under your thumbs
- **compact landscape HUD & safe areas** — on `< 500px` landscape viewports, the top-left HUD collapses into a `<= 46px` horizontal strip measured via a `#safeAreaProbe` `env(safe-area-inset-*)` DOM probe and clamped clear of right-side buttons
- **orientation lock + rotate prompt** — locks landscape where supported and pauses cleanly with a rotate prompt in portrait
- **floating dual-zone twin-stick + AUTO/TWIN toggle** — left half spawns a floating analog move stick (dead-zone curve + soft tether); right half spawns a floating directional aim stick with ±12° LOS aim-assist. Defaults to **AUTO** (auto-aim + auto-fire when right thumb is lifted, instant manual override on drag) or switch anytime to **TWIN** (manual twin-stick firing)
- **mobile fairness tuning & thumb-arc controls** — `0.8×` graze hurtbox (clamped `>= 0.65×` with chassis modifiers), `0.9×` enemy bullet speed, lower-right thumb-arc `DASH` and `WEAPON` buttons, and 120ms-throttled `navigator.vibrate` pulses

<br/>

## 🚀 ship chassis & game modes

### 3 playable ship chassis (Launch Bay Hangar)
1. **MK-I VIPER** *(Default)* — balanced delta-wing (`100%` HP, `100%` speed, `1` dash charge)
2. **MK-II PHANTOM** *(`180 CR`)* — stealth interceptor (`-25%` HP, `+8%` speed, `-20%` hitbox, `2` dash charges, `+50%` graze radius & `3.0s` Overcharge)
3. **MK-III BASTION** *(`240 CR`)* — heavy twin-hull gunship (`+40%` HP, `-12%` speed, `+30%` blast radius & `+3px` Rail-Arc width, `115px` Armor-Plating shockwave on hull hit with `4.0s` CD)

### boss rush & overdrive protocols (`T1`–`T4`)
- **Boss Rush Mode** — fight **THE SENTINEL → THE HYDRA → THE ARCHITECT → SIGNAL ZERO** back-to-back with smooth tier scaling (`650 + t0 * 380` HP), full HP restoration + enemy-bullet clear + bonus **Intermission 3-Card Draft** (`1` Prototype + `2` Overclocked) between stages, and a `+200 CR` **MISSION ACCOMPLISHED** clear bounty
- **Overdrive Protocols (`[OPS] PROTOCOLS`)** — toggle up to 4 pre-run modifiers (`Hyper-Hostiles` +30% enemy / +20% boss speed, `Glass Hull` -50% max HP, `Perma-Corrupt` 2+ permanent zones, `Titan Bosses` 2.0× Boss HP) for Threat Rating `T1`–`T4` (`+25% CR` per tier). Automatically locked to `T0` on Daily Seeds for fairness

### combat codex & 8 medals (`[CDX] CODEX`)
tracks lifetime kills across all 7 enemies and 4 bosses, best combo, total grazes, and **8 unlockable Medals** paying one-time Depot Credit bounties with non-blocking mid-run banners:

`UNTOUCHABLE (+75 CR)` · `BULLET DANCER (+50 CR)` · `ARCHITECT'S BANE (+40 CR)` · `SIGNAL OVERDRIVE (+50 CR)` · `HYDRA SLAYER (+60 CR)` · `CORRUPTION WALKER (+40 CR)` · `APEX OPERATOR (+100 CR)` · `GAUNTLET MASTER (+100 CR)`

<br/>

## 🎮 gameplay systems

### dynamic wave budgeting, anomalies & daily rival challenges
enemies spawn via a **Threat Budget System** scaling with `Math.min(60, 4 + wave * 3)` (Wave 1 onboarding at `4`) into pooled `0.75s` geometric warp-in portals:

- **Tactical Wave Anomalies** — starting at Wave 4, every 3rd non-boss wave rolls a deterministic `worldRng` **Arena Anomaly** (`SWARM SURGE`, `OVERCLOCKED CRITS`, `VOLATILE ARENA`, `ION STORM — LOW COVER`) awarding bonus Credits on clear
- **Daily Seed & Rival Links** — deterministic dual-stream (`worldRng` + `combatRng`) seeded run keyed to UTC date, with streak tracking, rolling history strip, Wordle-style **COPY LOG**, and `#challenge=<payload>` **CHALLENGE LINK** URLs

### kinetic dash, bullet graze & signal combo
- **Kinetic Dash (`Shift` / `Right-Click` / Mobile `DASH` / Gamepad `LT` or `A`)** — `0.16s` burst at `3.1×` speed with `0.20s` i-frames, `1.5s` recharge, 5 pooled cyan ghost-afterimages, and a diegetic cooldown arc around your ship
- **Bullet Graze & Overcharge** — dashing through or passing within `24px` (`36px` on Phantom) of an enemy bullet triggers **GRAZE** (`+20%` fire rate Overcharge, `+10` XP, harmonic synth ping)
- **Physical Pickups & Signal Combo** — defeated enemies scatter pooled **XP Shards** and **Credit Cells** that magnetize into your ship and auto-vacuum on wave clear, scaled by a **Signal Combo Multiplier** (`1x → 2x → 4x → 8x` with `3.5s` decay, reset on unshielded hull damage)

### environment, cover & hazards
- **line-of-sight AI** — ranged enemies and bosses use Liang–Barsky raycasting to check cover before firing
- **environmental destruction** — from Wave 13 onward, central cover blocks fracture on a rolling cadence, with a pulsing HUD warning below 30% cover

### end-of-run debrief & build strip
ending a run displays **MISSION FAILED** (or **MISSION ACCOMPLISHED** on Boss Rush Stage 4 clear) with the **Black-Box Debrief** (Mode/Threat, Total Kills, Wave/Stage, Time, Level, Chassis, Most-Used Weapon, Credits Earned), a color-coded **Post-Run Build Strip** (Chassis, Mode/Threat, Prototype Build Mods, and Ascension chain), local leaderboard persistence, and Daily **COPY LOG** / **CHALLENGE LINK** exports.

<br/>

## ⚔️ arsenal & progression

### weapons — cycle with `E` / `LB` / `RB` or select `1` / `2` / `3` / `4`
1. **Default Gun (`1`)** — `1.0×` fire delay; hits apply a `4s` **PRIMED** lock-on marker
2. **Shotgun / Spread (`2`)** — `1.35×` fire delay, 6-pellet burst in a 40° cone; point-blank pellets (`< 150px`) shatter incoming enemy bullets and apply heavy knockback
3. **Piercing Laser (`3`)** — `1.25×` fire delay, high-velocity cyan (`#38D9F5`, `#F5B82E` on crit) bolt punching through 4–6 targets; detonates **PRIMED** marks for `1.6×` AoE shockwaves
4. **Rail-Arc (`4`, Depot Unlock)** — `2.1×` fire delay, heavy wall-piercing plasma beam (`maxPierce: 8`) leaving glowing decal streaks

### in-run 3-card roguelite draft & 12 build mods
leveling up opens a **3-card randomized draft** across **Standard** (`+1` tier), **Overclocked** (`+2` tiers), and **Prototype** (`BUILD_MODS`, guaranteed every 3rd level) with **Rerolls (`[R]`)**:

- **12 Prototype Build Mods** — `Corrosive Rounds`, `Kinetic Overload`, `Glass Cannon Core`, `Cryo Rounds`, `Tesla Arc`, `Orbital Drone`, `Corruption Siphon`, `Explosive Swap`, `Graze Nova`, `Vampire Shield`, `Rail Velocity`, and `Scrap Salvage`
- **weapon synergies** *(tier 3+)* — **⚡ Piercing Overload**, **🩸 Vampiric Rage**, and **☢ Overcharged Beam**

### 🌳 ascension — three branching trees, three tiers deep
unlocked at levels **10 → 20 → 30** (guaranteeing your equipped/most-used weapon at Level 10):

| weapon | base mod | tier 2 (pick one) | mastery |
|---|---|---|---|
| default gun | `[RIC]` Ricochet Rounds | `[CHN]` Chain Ricochet *or* `[COR]` Volatile Ricochet | `[MST]` Ricochet Mastery |
| shotgun | `[DET]` Detonator Pellets | `[WID]` Wide Blast *or* `[COR]` Corrosive Blast | `[MST]` Detonator Mastery |
| laser | `[SPL]` Beam Split | `[TRP]` Triple Split *or* `[AMP]` Amplified Beam | `[MST]` Beam Mastery |

### 🪙 persistent upgrade depot
Credits earned from waves, anomalies, Credit Cells, Boss Rush clears, and Codex Medals carry over between runs:

`[ROF] Fire Rate` · `[HP+] Max HP` · `[DMG] Damage` · `[SPD] Move Speed` · `[VEL] Bullet Speed` · `[SHD] Starting Ward` · `[MAG] Magnetism` · `[LDT] Loadout Swap` · `[RRL] Draft Rerolls` · `[RLA] Rail-Arc Prototype`

<br/>

## 👾 enemy bestiary

*(Signal Zero default palette; see Accessibility for Colorblind-Safe Palette & Shape-Only Enemy ID toggles)*

| type | look | behavior |
|---|---|---|
| **Normal** | 🟧 signal orange square (`#FF4D1A`) | standard pursuer, balanced HP/speed |
| **Rusher** | 🔺 crimson-rose triangle (`#FF2A5F`) | fragile, high-speed melee interceptor (enters Wave 2) |
| **Fast** | 🟨 phosphor amber triangle (`#F5B82E`) | agile hit-and-run flanker |
| **Ranged** | 🟠 tangerine octagon (`#FF7A45`) | orbits at standoff range with `0.30s` muzzle charge glint |
| **Spread** | 🟥 alert-red pentagon (`#E03A3E`) | fires 3-way fan volleys preceded by a `0.30s` muzzle charge glint |
| **Exploder** | 🟧 hazard-orange square (`#FF9F1C`) | primes `0.6s` expanding blast-ring telegraph within `135px` (`105px` AoE) |
| **Tank** | ⬜ armored slate hexagon (`#94A3B8`) | slow behemoth, 250% base HP, heavy melee knockback |

### ☠️ 4 rotating boss archetypes
every 5th wave (or every stage in Boss Rush) spawns a tier-scaled boss encounter:

1. **Wave 5 — THE SENTINEL** — radial bullet rings, aimed volleys, and telegraphed charge dashes
2. **Wave 10 — THE HYDRA** — twin cores linked by a lethal rotating crimson tether (dash through for **Super Graze**; killing one enrages the survivor)
3. **Wave 15 — THE ARCHITECT** — materializes destructible barrier walls around the arena while firing 3-way volleys
4. **Wave 20 — SIGNAL ZERO** — rotating spiral bullet corridors and `0.9s` telegraphed phase-teleports that seed corruption zones

<br/>

## 🎵 procedural audio & haptics

**zero audio files.** synthesized live via Web Audio API (`OscillatorNode`, `BiquadFilterNode`, `GainNode`, `DynamicsCompressorNode`):

- **128 BPM reactive dark-synth sequencer** — lookahead-scheduled 3-layer industrial pulse (D-minor bass + kick, wave/combo hi-hats & snare, corruption-detuned cyber-arp lead, plus halftime Boss override) routed through a dynamic `BiquadFilterNode` sweeping down to `380Hz` on pause/draft/transition and opening to `6500Hz` in combat
- **SFX jitter & shared noise buffer** — randomized frequency sweeps on hit/shoot/dash/graze/pickup SFX reusing a single cached procedural white-noise `AudioBuffer`
- **hit-stop & dual-rumble** — boss deaths, crits, and player hits pair camera shake and hit-stop with 120ms-throttled mobile vibration and 100ms-throttled Gamepad dual-rumble

<br/>

## 🖥️ launch bay & controls

| button | opens |
|---|---|
| `[RANK] RECORDS` | **Leaderboard** — local high scores with Mode & Threat (`T1`–`T4`) badges |
| `[MOD] DEPOT` | **Upgrade Depot** — persistent Credit upgrades |
| `[OPS] PROTOCOLS` | **Overdrive Protocols** — `T1`–`T4` risk modifiers & Credit multiplier |
| `[CDX] CODEX` | **Combat Codex** — Bestiary intel, lifetime stats, and 8 Credit-bounty Medals |
| `INTEL` | **How to Play** — objective, desktop/mobile/gamepad controls, weapons, drafts |
| `CFG` | **Accessibility** — shake/rumble intensity, text scale, shape ID, colorblind palette, mobile mode, synth music |
| `SFX` | master mute toggle |

### desktop & gamepad
| action | keyboard / mouse | gamepad |
|---|---|---|
| move | `W` `A` `S` `D` | `Left Stick` |
| aim | `mouse` or `arrow keys` *(arrows override mouse while held)* | `Right Stick` |
| fire | `left click` or `space` | `RT` |
| kinetic dash | `Shift` or `right click` | `LT` or `A` |
| cycle / select weapon | `E` · `1` (Gun) · `2` (Shotgun) · `3` (Laser) · `4` (Rail-Arc) | `LB` / `RB` |
| draft pick / reroll | `1`–`3` · `R` *(while on Level-Up draft screen)* | `X` / `Y` / `B` · `Back` |
| instant deploy / redeploy | `Enter` *(Menu)* · `R` *(Game Over)* | `A` *(Game Over)* |
| pause | `Esc` | `Start` |
| quit to menu | `Q` *(while paused)* | — |

### mobile
| action | control |
|---|---|
| move | left half — floating analog stick *(dead-zone curve + soft tether)* |
| aim | right half — floating directional stick *(±12° LOS aim-assist)* |
| fire | `AUTO` mode auto-aims & fires when right thumb lifted *(drag right half to override)*; `TWIN` mode fires past 25% right-stick deflection |
| aim mode toggle | `AUTO` / `TWIN` button *(top-right safe area)* |
| kinetic dash & weapon | lower-right thumb-arc `DASH` and `WEAPON` buttons |
| pause / quit | `PAUSE` · `QUIT` *(while paused)* |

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

typeset in **Chakra Petch** for display headings, **JetBrains Mono** for tabular telemetry, and **Barlow Condensed** for UI text.

**accessibility, built in, not bolted on:**
- 🎚 **screen shake & rumble intensity** — adjustable slider scaling both camera shake and Gamepad dual-rumble, independent of reduced-motion
- 🔠 **HUD text scale** — Normal (`1x`) / Large (`1.25x`) / X-Large (`1.5x`)
- ▲ **shape-only enemy ID** — thicker high-contrast outlines so enemy type reads from silhouette alone
- 🎨 **colorblind-safe palette** — deuteranopia/protanopia-safe remap for enemies and health bars
- 📱 **mobile control mode** — switch between `Auto-Aim` (default) and manual `Twin-Stick`
- 🎵 **synth music toggle & volume slider** — independent soundtrack mute and `0–100%` level control
- **reduced motion compliance** — hooks `prefers-reduced-motion` to auto-dampen shake, rumble, particles, and hit-stop flashes

**other UI touches:**
- **Vector Tactical Cockpit** — chamfered architectural plates (`clip-path`), crisp `1px` borders, slanted segmented canvas HUD bars, zero live `backdrop-filter` blur, and a live animated menu backdrop that renders whichever **Ship Chassis** is currently selected in the Hangar
- colorblind-friendly powerup glyphs (`+` health, `✦` XP, `◈` shield, `Ξ` triple shot, `»` speed boost, `✹` rage)
- zero-cost dev HUD — backtick (`` ` ``) toggles a frametime/entity-count overlay when `DEBUG` is enabled

<br/>

## 📂 project structure & local dev

```text
KritikShoot-main/
├── index.html          # Tactical cockpit DOM, modals & PWA head tags
├── style.css           # Signal Zero design tokens, chamfered plates & mobile breakpoints
├── game.js             # Single-file 60Hz engine, Canvas renderer, Web Audio synth & Gamepad API
├── manifest.json       # Relative-path PWA manifest
├── sw.js               # Offline Cache API service worker (kritikshoot-v1)
├── icon.svg            # 512x512 Signal Zero vector emblem
└── tests/
    └── engine.test.js  # Zero-dependency Node unit test suite
```

**run locally:**
```bash
npx serve .
# or: python3 -m http.server 8080
```

**run unit tests & syntax checks:**
```bash
node --check game.js && node --check sw.js
node --test tests/engine.test.js
```

<br/>

---

<div align="center">

### built with ◈ by **LeagueStar**

**happy shooting 🚀**

</div>
