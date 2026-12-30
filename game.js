"use strict";

const DEBUG = false;

// =============================================================================
// SECTION 1 — CONFIGURATION
// =============================================================================
const CONFIG = Object.freeze({

  PLAYER_SIZE:          20,
  PLAYER_BASE_SPEED:    300,
  PLAYER_BASE_HEALTH:   200,
  PLAYER_SHOOT_DELAY:   0.20,
  PLAYER_BULLET_SPEED:  600,
  PLAYER_BASE_DAMAGE:   10,

  BASE_ENEMY_SPEED:     90,
  ENEMY_BULLET_SPEED:   360,
  WAVE_MULTIPLIER:      0.5,

  ONBOARDING_WAVE1_BUDGET: 4,
  ONBOARDING_HINT_DURATION: 6,

  AMBIENT_MAX_GAIN:     0.06,

  CORRUPTION_START_WAVE:   10,
  CORRUPTION_START_RADIUS: 18,
  CORRUPTION_MAX_RADIUS:   150,
  CORRUPTION_SPREAD_RATE:  12,
  CORRUPTION_LIFETIME:     18,
  CORRUPTION_FADE_TIME:    2.5,
  CORRUPTION_DPS:          8,
  CORRUPTION_MOTE_COUNT:   9,

  SHAKE_MAX:            14,
  SHAKE_DECAY:          6.5,
  SHAKE_FREQ:           55,
  SHAKE_THUD_FREQ:      10,

  WEAPON_FEEL: {
    default: { hitStop: 0, critHitStop: 1, shake: 1.4, critShake: 3.2, big: false },
    spread:  { hitStop: 2, critHitStop: 3, shake: 3.5, critShake: 6.5, big: true, pelletShakeStep: 1.15, pelletShakeCapHits: 4 },
    laser:   { hitStop: 0, critHitStop: 0, shake: 0.7, critShake: 1.3, big: false },
    rail:    { hitStop: 2, critHitStop: 4, shake: 4.5, critShake: 8.0, big: true },
  },

  CAMERA_LEAD_MAX:         22,
  CAMERA_LEAD_AIM_WEIGHT:  0.6,
  CAMERA_LEAD_MOVE_WEIGHT: 0.4,
  CAMERA_LEAD_SMOOTH:      7,

  PARTICLE_DENSITY_CULL_START: 35,
  PARTICLE_DENSITY_CULL_MAX:   70,
  PARTICLE_DENSITY_MIN_ALPHA:  0.32,

  DUCK_HITSTOP_DEPTH:   0.5,
  DUCK_HITSTOP_HOLD:    0.08,
  DUCK_DAMAGE_DEPTH:    0.65,
  DUCK_DAMAGE_HOLD:     0.15,

  AMBIENT_WAVE_DIVISOR:       15,
  AMBIENT_DENSITY_DIVISOR:    25,
  AMBIENT_CORRUPTION_DIVISOR: 3,
  AMBIENT_WAVE_WEIGHT:        0.5,
  AMBIENT_DENSITY_WEIGHT:     0.2,
  AMBIENT_CORRUPTION_WEIGHT:  0.3,
  AMBIENT_UPDATE_INTERVAL:    1.2,

  PACE_UPDATE_INTERVAL: 0.5,

  LOW_HEALTH_THRESHOLD: 0.25,
  LOW_HEALTH_CUE_COOLDOWN: 2.2,

  PARTICLE_FRICTION:    0.88,
  PARTICLE_DECAY:       0.94,

  POOL_BULLETS:         300,
  POOL_PARTICLES:       500,

  COMPACT_THRESHOLD_BULLETS:   0.35,
  COMPACT_THRESHOLD_PARTICLES: 0.35,

  POWERUP_TYPES:  ["health", "xp", "shield", "triple_shot", "speed_boost", "rage"],
  POWERUP_COLORS: {
    health:       "#FF4D1A",
    xp:           "#F5B82E",
    shield:       "#38D9F5",
    triple_shot:  "#E8EEF2",
    speed_boost:  "#A3E635",
    rage:         "#FF2A5F",
  },
  POWERUP_GLYPHS: {
    health:       "+",
    xp:           "\u2726",
    shield:       "\u25C8",
    triple_shot:  "\u039E",
    speed_boost:  "\u00BB",
    rage:         "\u2739",
  },

  HUD_FONT:             "'Barlow Condensed', -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  HUD_FONT_DISPLAY:     "'Chakra Petch', sans-serif",
  HUD_FONT_MONO:        "'JetBrains Mono', ui-monospace, monospace",
  HUD_COLOR_MAIN:       "#E8EEF2",
  HUD_COLOR_HP_BG:      "rgba(30, 36, 46, 0.72)",
  HUD_COLOR_HP_FG:      "#FF4D1A",
  HUD_COLOR_XP_BG:      "rgba(30, 36, 46, 0.65)",
  HUD_COLOR_XP_FG:      "#38D9F5",
  WALL_COLOR:           "#1E2530",
  WALL_HP_COLOR:        "#14181F",
  WALL_HP_GOOD_COLOR:   "#FF4D1A",
  PACE_AHEAD_COLOR:  "#38D9F5",
  PACE_BEHIND_COLOR: "#FF4D1A",
  PACE_NEW_COLOR:    "#F5B82E",

  COLORBLIND_OVERRIDES: {
    HUD_COLOR_HP_FG:    "#0072B2", 
    WALL_HP_GOOD_COLOR: "#0072B2",
    PACE_AHEAD_COLOR:   "#0072B2", 
  },

  COLORBLIND_ENEMY_COLORS: {
    normal:   "#009E73",
    rusher:   "#D55E00",
    fast:     "#F0E442",
    ranged:   "#56B4E9",
    spread:   "#CC79A7",
    exploder: "#E69F00",
    tank:     "#0072B2",
  },
});


// ── ENEMY_TABLE ─────────────────────────────────────────────────
const ENEMY_TABLE = Object.freeze([
  { type: "normal",   cost: 1, unlockWave: 1, weight: 5 },
  { type: "rusher",   cost: 1, unlockWave: 2, weight: 4 },
  { type: "fast",     cost: 2, unlockWave: 2, weight: 3 },
  { type: "ranged",   cost: 2, unlockWave: 3, weight: 3 },
  { type: "spread",   cost: 2, unlockWave: 4, weight: 2 },
  { type: "exploder", cost: 3, unlockWave: 5, weight: 2 },
  { type: "tank",     cost: 3, unlockWave: 6, weight: 1 },
]);

// ── ENEMY_TYPES ─────────────────────────────────────────────────
const ENEMY_TYPES = Object.freeze({
  normal: {
    color: "#FF4D1A", baseSize: 20, speed: CONFIG.BASE_ENEMY_SPEED,
    hpMul: 1.0, shootDelay: 2.0, sides: 4, rotSpeed: 1.2,
  },
  rusher: {
    color: "#FF2A5F", baseSize: 14, speed: 240,
    hpMul: 0.4, shootDelay: 99, sides: 3, rotSpeed: 4.0,
    meleeCooldown: 0.4, meleeDamageMult: 1.0,
  },
  fast: {
    color: "#F5B82E", baseSize: 16, speed: 185,
    hpMul: 0.6, shootDelay: 1.5, sides: 3, rotSpeed: 4.0,
  },
  ranged: {
    color: "#FF7A45", baseSize: 18, speed: 60,
    hpMul: 0.8, shootDelay: 1.2, sides: 8, rotSpeed: 1.2,
    preferredDistMul: 260,
  },
  spread: {
    color: "#E03A3E", baseSize: 20, speed: 70,
    hpMul: 1.0, shootDelay: 2.5, sides: 5, rotSpeed: 1.2,
  },
  exploder: {
    color: "#FF9F1C", baseSize: 22, speed: 105,
    hpMul: 1.0, shootDelay: 4.0, sides: 4, rotSpeed: 1.2,
  },
  tank: {
    color: "#94A3B8", baseSize: 30, speed: 40,
    hpMul: 2.5, shootDelay: 99, sides: 6, rotSpeed: 0.3,
    meleeCooldown: 0.9, meleeDamageMult: 2.5,
  },
});

// ── WEAPON_TUNING ───────────────────────────────────────────────
const WEAPON_TUNING = Object.freeze({
  spread: {
    pellets:              6,
    spreadHalfAngle:      0.35,
    damageMult:           0.38,
    critRageDamageMult:   2,
    fireRateMult:         1.35,
    velocitySpreadMin:    0.85,
    velocitySpreadRange:  0.3,
    bulletSizeNormal:     4,
    bulletSizeCrit:       6,
    maxPierce:            4,
  },
  laser: {
    baseMultiplier:              1.4,
    critMultiplier:              1.8,
    fireRateMult:                1.25,
    overchargedBeamBonusPerTier: 0.08,
    velocityMultiplier:          1.5,
    bulletSizeNormal:            7,
    bulletSizeCrit:               9,
    maxPierceBase:                4,
    maxPiercePiercingOverload:    6,
  },
  default: {
    tripleShotSpreadAngle: 0.2,
    critRageDamageMult:    2,
    fireRateMult:          1.0,
    bulletSizeNormal:      5,
    bulletSizeCrit:        7,
    maxPierce:             4,
  },
  rail: {
    baseMultiplier:        2.6,
    critMultiplier:        2.0,
    fireRateMult:          2.1,
    velocityMultiplier:    2.4,
    bulletSizeNormal:      9,
    bulletSizeCrit:        12,
    maxPierce:             8,
  },
});

const SHIP_CHASSIS = Object.freeze({
  viper: Object.freeze({
    id:              "viper",
    name:            "MK-I VIPER",
    shortName:       "VIPER",
    cost:            0,
    metaKey:         null,
    hpMult:          1.0,
    speedMult:       1.0,
    hitboxMult:      1.0,
    dashCharges:     1,
    grazeRadiusBonus: 0,
    overchargeMult:  1.0,
    blastRadiusMult: 1.0,
    armorPulse:      false,
    specs:           "BALANCED DELTA-WING // 1 DASH // STANDARD HULL",
  }),
  phantom: Object.freeze({
    id:              "phantom",
    name:            "MK-II PHANTOM",
    shortName:       "PHANTOM",
    cost:            180,
    metaKey:         "chassis_phantom",
    hpMult:          0.75,
    speedMult:       1.08,
    hitboxMult:      0.80,
    dashCharges:     2,
    grazeRadiusBonus: 12,
    overchargeMult:  1.5,
    blastRadiusMult: 1.0,
    armorPulse:      false,
    specs:           "-25% HP · +8% SPD · -20% HITBOX · 2x DASH · +50% GRAZE",
  }),
  bastion: Object.freeze({
    id:              "bastion",
    name:            "MK-III BASTION",
    shortName:       "BASTION",
    cost:            240,
    metaKey:         "chassis_bastion",
    hpMult:          1.40,
    speedMult:       0.88,
    hitboxMult:      1.10,
    dashCharges:     1,
    grazeRadiusBonus: 0,
    overchargeMult:  1.0,
    blastRadiusMult: 1.30,
    armorPulse:      true,
    specs:           "+40% HP · -12% SPD · +30% BLAST · ARMOR SHOCKWAVE",
  }),
});

const PROTOCOL_MODIFIERS = Object.freeze([
  { id: "hyperHostiles", label: "HYPER-HOSTILES", desc: "+30% enemy speed & +20% boss dash/orbit speed" },
  { id: "glassHull",     label: "GLASS HULL",     desc: "-50% max HP" },
  { id: "permaCorrupt",  label: "PERMA-CORRUPT",  desc: "Maintains 2+ active non-reshaping corruption zones from Wave 1" },
  { id: "titanBosses",   label: "TITAN BOSSES",   desc: "Double Boss HP (2.0x)" },
]);

const CODEX_MEDALS = Object.freeze([
  { id: "untouchable",      name: "UNTOUCHABLE",      reward: 75,  desc: "Defeat any Boss without taking hull damage during the fight." },
  { id: "bulletDancer",     name: "BULLET DANCER",    reward: 50,  desc: "Trigger 20 Bullet Grazes in a single run." },
  { id: "architectsBane",   name: "ARCHITECT'S BANE", reward: 40,  desc: "Clear a wave with < 20% cover remaining." },
  { id: "signalOverdrive",  name: "SIGNAL OVERDRIVE", reward: 50,  desc: "Reach an 8x Signal Combo multiplier." },
  { id: "hydraSlayer",      name: "HYDRA SLAYER",     reward: 60,  desc: "Super-Graze The Hydra's laser tether and defeat The Hydra." },
  { id: "corruptionWalker", name: "CORRUPTION WALKER", reward: 40, desc: "Survive 10 cumulative seconds inside Corruption Zones in one run." },
  { id: "threatFour",       name: "APEX OPERATOR",    reward: 100, desc: "Reach Wave 10+ (or clear Boss Rush) at Threat Rating T4." },
  { id: "gauntletMaster",   name: "GAUNTLET MASTER",  reward: 100, desc: "Complete Boss Rush mode." },
]);

const CODEX_BESTIARY = Object.freeze([
  { id: "normal",   kind: "enemy", name: "DRONE",     sides: 4, color: "#FF4D1A", intel: "Standard pursuer; maintains steady pursuit vector." },
  { id: "rusher",   kind: "enemy", name: "RUSHER",    sides: 3, color: "#FF2A5F", intel: "High-velocity melee interceptor; enters Wave 2." },
  { id: "fast",     kind: "enemy", name: "FLANKER",   sides: 3, color: "#F5B82E", intel: "Agile striker that closes distance on off-angles." },
  { id: "ranged",   kind: "enemy", name: "SNIPER",    sides: 8, color: "#FF7A45", intel: "Orbits at standoff range; telegraph glint precedes shot." },
  { id: "spread",   kind: "enemy", name: "VOLLEY",    sides: 5, color: "#E03A3E", intel: "Fires 3-way fan volleys when holding line-of-sight." },
  { id: "exploder", kind: "enemy", name: "BREACHER",  sides: 4, color: "#FF9F1C", intel: "Primes 0.6s proximity fuse within 135px; 105px blast." },
  { id: "tank",     kind: "enemy", name: "BASTION-E", sides: 6, color: "#94A3B8", intel: "Heavy armored hull with high HP and melee knockback." },
  { id: "sentinel",   kind: "boss", name: "THE SENTINEL",   sides: 6, color: "#FF2A5F", intel: "Radial bullet rings, aimed volleys, and telegraphed dash." },
  { id: "hydra",      kind: "boss", name: "THE HYDRA",      sides: 5, color: "#FF2A5F", intel: "Twin orbiting cores linked by a Super-Grazeable laser tether." },
  { id: "architect",  kind: "boss", name: "THE ARCHITECT",  sides: 4, color: "#F5B82E", intel: "Deploys arena barrier walls while firing 3-way bursts." },
  { id: "signalZero", kind: "boss", name: "SIGNAL ZERO",    sides: 8, color: "#A3E635", intel: "Spiral bullet corridors and telegraphed phase teleports." },
]);

class CodexManager {
  constructor() {
    this._data = this._defaultData();
    this.load();
  }

  _defaultData() {
    return {
      killsByType: { normal: 0, rusher: 0, fast: 0, ranged: 0, spread: 0, exploder: 0, tank: 0 },
      bossesDefeated: { sentinel: 0, hydra: 0, architect: 0, signalZero: 0 },
      bossesEncountered: { sentinel: false, hydra: false, architect: false, signalZero: false },
      bestCombo: 0,
      totalGrazes: 0,
      totalRuns: 0,
      bossRushClears: 0,
      unlockedMedals: {},
    };
  }

  load() {
    const def = this._defaultData();
    try {
      const raw = JSON.parse(localStorage.getItem("ks_codex") || "null");
      if (raw && typeof raw === "object" && !Array.isArray(raw)) {
        this._data = {
          killsByType: { ...def.killsByType, ...(raw.killsByType || {}) },
          bossesDefeated: { ...def.bossesDefeated, ...(raw.bossesDefeated || {}) },
          bossesEncountered: { ...def.bossesEncountered, ...(raw.bossesEncountered || {}) },
          bestCombo: Number.isFinite(raw.bestCombo) ? raw.bestCombo : 0,
          totalGrazes: Number.isFinite(raw.totalGrazes) ? raw.totalGrazes : 0,
          totalRuns: Number.isFinite(raw.totalRuns) ? raw.totalRuns : 0,
          bossRushClears: Number.isFinite(raw.bossRushClears) ? raw.bossRushClears : 0,
          unlockedMedals: (raw.unlockedMedals && typeof raw.unlockedMedals === "object" && !Array.isArray(raw.unlockedMedals))
            ? { ...raw.unlockedMedals }
            : {},
        };
      } else {
        this._data = def;
      }
    } catch {
      this._data = def;
    }
    return this._data;
  }

  save() {
    try { localStorage.setItem("ks_codex", JSON.stringify(this._data)); } catch { }
  }

  getData() { return this._data; }

  recordKill(type) {
    if (type in this._data.killsByType) {
      this._data.killsByType[type]++;
    }
  }

  recordGraze() {
    this._data.totalGrazes++;
  }

  recordCombo(mult) {
    if (mult > this._data.bestCombo) this._data.bestCombo = mult;
  }

  recordBossEncounter(archetype) {
    if (archetype in this._data.bossesEncountered && !this._data.bossesEncountered[archetype]) {
      this._data.bossesEncountered[archetype] = true;
      this.save();
    }
  }

  recordBossKill(archetype) {
    if (archetype in this._data.bossesDefeated) {
      this._data.bossesDefeated[archetype]++;
      this._data.bossesEncountered[archetype] = true;
      this.save();
    }
  }

  recordRunEnd({ bossRushClear = false } = {}) {
    this._data.totalRuns++;
    if (bossRushClear) this._data.bossRushClears++;
    this.save();
  }

  unlockMedal(medalId, meta, onUnlock) {
    if (this._data.unlockedMedals[medalId]) return null;
    const medal = CODEX_MEDALS.find(m => m.id === medalId);
    if (!medal) return null;
    this._data.unlockedMedals[medalId] = Date.now();
    meta?.addCoins?.(medal.reward);
    this.save();
    onUnlock?.(medal);
    return medal;
  }
}

function drawShipHull(ctx, chassisId, s, fillColor, strokeColor, cockpitColor) {
  ctx.beginPath();
  if (chassisId === "phantom") {
    // Forward-swept stealth interceptor with dual wingtip needles
    ctx.moveTo( s * 1.18,   0);
    ctx.lineTo( s * 0.25,   s * 0.14);
    ctx.lineTo( s * 0.42,   s * 0.68);
    ctx.lineTo(-s * 0.30,   s * 0.88);
    ctx.lineTo(-s * 0.52,   s * 0.28);
    ctx.lineTo(-s * 0.28,   0);
    ctx.lineTo(-s * 0.52,  -s * 0.28);
    ctx.lineTo(-s * 0.30,  -s * 0.88);
    ctx.lineTo( s * 0.42,  -s * 0.68);
    ctx.lineTo( s * 0.25,  -s * 0.14);
  } else if (chassisId === "bastion") {
    // Armored twin-hull catamaran gunship with forward cannon nacelles
    ctx.moveTo( s * 0.92,   s * 0.24);
    ctx.lineTo( s * 0.82,   s * 0.62);
    ctx.lineTo(-s * 0.48,   s * 0.82);
    ctx.lineTo(-s * 0.60,   s * 0.28);
    ctx.lineTo(-s * 0.24,   s * 0.18);
    ctx.lineTo( s * 0.32,   s * 0.14);
    ctx.lineTo( s * 0.46,   0);
    ctx.lineTo( s * 0.32,  -s * 0.14);
    ctx.lineTo(-s * 0.24,  -s * 0.18);
    ctx.lineTo(-s * 0.60,  -s * 0.28);
    ctx.lineTo(-s * 0.48,  -s * 0.82);
    ctx.lineTo( s * 0.82,  -s * 0.62);
    ctx.lineTo( s * 0.92,  -s * 0.24);
    ctx.lineTo( s * 0.52,   0);
  } else {
    // MK-I Viper: swept delta-wing
    ctx.moveTo( s * 1.1,   0);
    ctx.lineTo( s * 0.1,   s * 0.18);
    ctx.lineTo(-s * 0.35,  s * 0.85);
    ctx.lineTo(-s * 0.5,   s * 0.22);
    ctx.lineTo(-s * 0.22,  0);
    ctx.lineTo(-s * 0.5,  -s * 0.22);
    ctx.lineTo(-s * 0.35, -s * 0.85);
    ctx.lineTo( s * 0.1,  -s * 0.18);
  }
  ctx.closePath();

  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth   = 1.5;
    ctx.stroke();
  }

  if (cockpitColor) {
    ctx.fillStyle = cockpitColor;
    if (chassisId === "phantom") {
      ctx.beginPath();
      ctx.moveTo(s * 0.68, 0);
      ctx.lineTo(s * 0.18, s * 0.08);
      ctx.lineTo(s * 0.05, 0);
      ctx.lineTo(s * 0.18, -s * 0.08);
      ctx.closePath();
      ctx.fill();
    } else if (chassisId === "bastion") {
      ctx.fillRect(-s * 0.10, -s * 0.12, s * 0.42, s * 0.24);
      ctx.fillStyle = "#FF4D1A";
      ctx.fillRect(s * 0.54, -s * 0.54, s * 0.22, s * 0.12);
      ctx.fillRect(s * 0.54,  s * 0.42, s * 0.22, s * 0.12);
    } else {
      ctx.beginPath();
      ctx.ellipse(s * 0.45, 0, s * 0.18, s * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ── ASCENSION_LEVELS ────────────────────────────────────────────
const ASCENSION_LEVELS = Object.freeze([10, 20, 30]);

const ASCENSION_TREE = {
  ricochet: {
    id: "ricochet", weapon: "default", masteryId: "ricochetMastery",
    label: "[RIC] Ricochet Rounds",
    desc: "Gun bullets bounce off one wall instead of dying on contact.",
    tier2: [
      { id: "ricochetChain",   label: "[CHN] Chain Ricochet",     desc: "Bullets bounce off two walls instead of one." },
      { id: "ricochetCorrupt", label: "[COR] Volatile Ricochet", desc: "Bullets gain an extra bounce while inside a corruption zone." },
    ],
    tier3: { label: "[MST] Ricochet Mastery", desc: "Ricocheted bullets deal +50% damage; volatile bounces emit a corrosive pulse." },
  },
  detonatorPellets: {
    id: "detonatorPellets", weapon: "spread", masteryId: "detonatorMastery",
    label: "[DET] Detonator Pellets",
    desc: "Shotgun pellets chain-explode in a small radius on enemy kill.",
    tier2: [
      { id: "detonatorWide",    label: "[WID] Wide Blast",       desc: "Chain-explosion radius +60%." },
      { id: "detonatorCorrupt", label: "[COR] Corrosive Blast", desc: "Explosions inside a corruption zone deal double damage." },
    ],
    tier3: { label: "[MST] Detonator Mastery", desc: "Wide blasts knock enemies back; corrosive blasts emit a toxic pulse on kill." },
  },
  beamSplit: {
    id: "beamSplit", weapon: "laser", masteryId: "beamMastery",
    label: "[SPL] Beam Split",
    desc: "Laser bolts fork into two thinner beams on their first pierce.",
    tier2: [
      { id: "beamTriple",  label: "[TRP] Triple Split",     desc: "Laser forks into three beams instead of two." },
      { id: "beamCorrupt", label: "[AMP] Amplified Beam", desc: "Beams pierce one extra enemy while inside a corruption zone." },
    ],
    tier3: { label: "[MST] Beam Mastery", desc: "Triple split beams deal +25% damage; amplified beams emit a toxic pulse on kill." },
  },
};

// Flat set of every valid ascension flag (base + tier2 + mastery ids), used
// by Player.applyAscensionMod for validation.
const ASCENSION_ID_SET = new Set();
for (const base of Object.values(ASCENSION_TREE)) {
  ASCENSION_ID_SET.add(base.id);
  for (const t2 of base.tier2) ASCENSION_ID_SET.add(t2.id);
  ASCENSION_ID_SET.add(base.masteryId);
}

const STAT_UPGRADES = Object.freeze([
  { id: "speed",       tag: "[SPD]", label: "MOVE SPEED",      desc: "+30 move speed per tier." },
  { id: "health",      tag: "[HP+]", label: "MAX HEALTH",      desc: "+20 max HP and full heal." },
  { id: "damage",      tag: "[DMG]", label: "DAMAGE",          desc: "+2 base weapon damage per tier." },
  { id: "fireRate",    tag: "[ROF]", label: "FIRE RATE",       desc: "-0.02s base shot delay per tier." },
  { id: "bulletSpeed", tag: "[VEL]", label: "BULLET VELOCITY", desc: "+30 projectile speed per tier." },
  { id: "critChance",  tag: "[CRT]", label: "CRIT CHANCE",     desc: "+5% critical hit chance per tier." },
  { id: "lifesteal",   tag: "[SYP]", label: "LIFESTEAL",       desc: "+5% life stolen on hit per tier." },
]);

const BUILD_MODS = Object.freeze([
  {
    id: "corrosiveRounds", minLevel: 3,
    label: "[TOX] Corrosive Rounds",
    desc: "Kills leave a small corruption pulse that burns nearby enemies. -10% damage.",
  },
  {
    id: "kineticOverload", minLevel: 3,
    label: "[KIN] Kinetic Overload",
    desc: "25% chance for a non-crit hit to ricochet into the next enemy. -5% crit chance.",
  },
  {
    id: "glassCannonCore", minLevel: 3,
    label: "[GLS] Glass Cannon Core",
    desc: "+40% damage. -25% max health.",
  },
  {
    id: "cryoRounds", minLevel: 2,
    label: "[CRY] Cryo Rounds",
    desc: "Hits slow enemies by 30% for 1.5s.",
  },
  {
    id: "teslaArc", minLevel: 3,
    label: "[TES] Tesla Arc",
    desc: "Every 4th shot arcs lightning to 2 nearby enemies within 160px.",
  },
  {
    id: "orbitalDrone", minLevel: 3,
    label: "[DRN] Orbital Drone",
    desc: "Deploys an autonomous turret drone orbiting you that shoots nearby threats.",
  },
  {
    id: "corruptionSiphon", minLevel: 3,
    label: "[SIP] Corruption Siphon",
    desc: "Standing inside corruption zones heals +6 HP/s instead of damaging you.",
  },
  {
    id: "explosiveSwap", minLevel: 2,
    label: "[SWP] Explosive Swap",
    desc: "Switching weapons triggers a shockwave (3s CD) pushing enemies and clearing enemy bullets.",
  },
  {
    id: "grazeNova", minLevel: 2,
    label: "[GRZ] Graze Nova",
    desc: "Bullet grazes launch 3 homing micro-shards at the nearest enemy.",
  },
  {
    id: "vampireShield", minLevel: 3,
    label: "[VSH] Vampire Shield",
    desc: "Every 15 kills restores 2.5s of Shield.",
  },
  {
    id: "railVelocity", minLevel: 2,
    label: "[RLV] Rail Velocity",
    desc: "+50% bullet speed and +25% damage to targets > 260px away.",
  },
  {
    id: "scrapSalvage", minLevel: 2,
    label: "[SCR] Scrap Salvage",
    desc: "Destroying walls drops 2 Credit Cells and +8 HP micro-heal.",
  },
]);

const Utils = {

  distSq(x1, y1, x2, y2) {
    return (x2 - x1) ** 2 + (y2 - y1) ** 2;
  },

  removeFast(arr, index) {
    arr[index] = arr[arr.length - 1];
    arr.pop();
  },

  circleRect(cx, cy, r, rx, ry, rw, rh) {
    const clampX = Math.max(rx, Math.min(cx, rx + rw));
    const clampY = Math.max(ry, Math.min(cy, ry + rh));
    return Utils.distSq(cx, cy, clampX, clampY) <= r * r;
  },

  lerp(a, b, t) { return a + (b - a) * t; },

  clamp(v, min, max) { return Math.max(min, Math.min(max, v)); },

  ALLOWED_HOSTS: Object.freeze(["leaguestar.github.io", "localhost", "127.0.0.1", ""]),

  checkOfficialDeployment(hostname, isFramed = false) {
    const host = String(hostname || "").toLowerCase();
    const isUnofficialHost = !Utils.ALLOWED_HOSTS.includes(host);
    return {
      allowed: !isUnofficialHost && !isFramed,
      isUnofficialHost,
      isFramed: !!isFramed,
    };
  },

    sweepCircle(x0, y0, x1, y1, cx, cy, combinedR) {
    const dx  = x1 - x0,  dy  = y1 - y0;
    const fx  = x0 - cx,  fy  = y0 - cy;
    const rSq = combinedR * combinedR;
    const c0   = fx * fx + fy * fy - rSq;
    if (c0 <= 0) return 0;
    const a   = dx * dx + dy * dy;
    if (a < 1e-10) return -1;
    const b    = 2 * (fx * dx + fy * dy);
    const c    = c0;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return -1;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    return (t >= 0 && t <= 1) ? t : -1;
  },

  sweepSegmentRect(x0, y0, x1, y1, rx, ry, rw, rh, out) {
    const rx2 = rx + rw;
    const ry2 = ry + rh;
    if (x0 >= rx && x0 <= rx2 && y0 >= ry && y0 <= ry2) {
      const dl = x0 - rx, dr = rx2 - x0, dt = y0 - ry, db = ry2 - y0;
      const m = Math.min(dl, dr, dt, db);
      if (out) {
        out.t = 0;
        if (m === dl)      { out.nx = -1; out.ny = 0; }
        else if (m === dr) { out.nx =  1; out.ny = 0; }
        else if (m === dt) { out.nx =  0; out.ny = -1; }
        else               { out.nx =  0; out.ny =  1; }
      }
      return 0;
    }

    const dx = x1 - x0;
    const dy = y1 - y0;
    let tMin = 0, tMax = 1;
    let hitNx = 0, hitNy = 0;

    if (Math.abs(dx) < 1e-10) {
      if (x0 < rx || x0 > rx2) return -1;
    } else {
      const invDx = 1 / dx;
      let t1 = (rx - x0) * invDx;
      let t2 = (rx2 - x0) * invDx;
      let nx = -1;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; nx = 1; }
      if (t1 > tMin) { tMin = t1; hitNx = nx; hitNy = 0; }
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return -1;
    }

    if (Math.abs(dy) < 1e-10) {
      if (y0 < ry || y0 > ry2) return -1;
    } else {
      const invDy = 1 / dy;
      let t1 = (ry - y0) * invDy;
      let t2 = (ry2 - y0) * invDy;
      let ny = -1;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; ny = 1; }
      if (t1 > tMin) { tMin = t1; hitNx = 0; hitNy = ny; }
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return -1;
    }

    if (tMin < 0 || tMin > 1) return -1;
    if (out) { out.t = tMin; out.nx = hitNx; out.ny = hitNy; }
    return tMin;
  },

    lineIntersectsRect(x0, y0, x1, y1, rx, ry, rw, rh) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    let tMin = 0, tMax = 1;

    if (dx === 0) { if (x0 < rx || x0 > rx + rw) return false; }
    else {
      const invDx = 1 / dx;
      let t1 = (rx - x0) * invDx;
      let t2 = (rx + rw - x0) * invDx;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return false;
    }

    if (dy === 0) { if (y0 < ry || y0 > ry + rh) return false; }
    else {
      const invDy = 1 / dy;
      let t1 = (ry - y0) * invDy;
      let t2 = (ry + rh - y0) * invDy;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
      if (t1 > tMin) tMin = t1;
      if (t2 < tMax) tMax = t2;
      if (tMin > tMax) return false;
    }

    return tMin <= tMax;
  },

    hasLineOfSight(game, x0, y0, x1, y1) {
    for (const w of game.walls) {
      if (Utils.lineIntersectsRect(x0, y0, x1, y1, w.x, w.y, w.w, w.h)) return false;
    }
    if (game.crates) {
      for (const c of game.crates) {
        if (Utils.lineIntersectsRect(x0, y0, x1, y1, c.x, c.y, c.w, c.h)) return false;
      }
    }
    return true;
  },

  hasLineOfSightIndestructible(game, x0, y0, x1, y1) {
    if (game.crates) {
      for (const c of game.crates) {
        if (Utils.lineIntersectsRect(x0, y0, x1, y1, c.x, c.y, c.w, c.h)) return false;
      }
    }
    return true;
  },

  hashStringToSeed(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  },

  mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  createSeededRNG(seedStr) {
    return Utils.mulberry32(Utils.hashStringToSeed(seedStr));
  },

  todayUTCString() {
    return new Date().toISOString().slice(0, 10);
  },

  encodeChallengePayload(payload) {
    try {
      const rawSamples = Array.isArray(payload.s) ? payload.s : [];
      const totalPts = Math.floor(rawSamples.length / 4);
      const maxPts = 120;
      const stride = totalPts > maxPts ? Math.ceil(totalPts / maxPts) : 1;
      const compact = [];
      for (let i = 0; i < totalPts; i += stride) {
        const idx = i * 4;
        compact.push(
          Math.round(Utils.clamp(rawSamples[idx] || 0, 0, 1) * 1000),
          Math.round(Utils.clamp(rawSamples[idx + 1] || 0, 0, 1) * 1000),
          Math.round((rawSamples[idx + 2] || 0) * 100),
          rawSamples[idx + 3] ? 1 : 0,
        );
      }
      const clean = {
        d: String(payload.d || Utils.todayUTCString()).slice(0, 16),
        n: String(payload.n || "Ghost").slice(0, 15),
        w: Math.max(1, Math.floor(Number(payload.w) || 1)),
        t: Math.max(0, Math.round((Number(payload.t) || 0) * 10) / 10),
        st: stride,
        s: compact,
      };
      const json = JSON.stringify(clean);
      const b64 = (typeof Buffer !== "undefined")
        ? Buffer.from(json, "utf8").toString("base64")
        : btoa(unescape(encodeURIComponent(json)));
      return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } catch {
      return "";
    }
  },

  decodeChallengePayload(hashStr) {
    try {
      if (typeof hashStr !== "string" || !hashStr) return null;
      const token = hashStr.startsWith("#challenge=")
        ? hashStr.slice("#challenge=".length)
        : (hashStr.startsWith("challenge=") ? hashStr.slice("challenge=".length) : hashStr);
      if (!token || token.length > 6000) return null;
      let b64 = token.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const json = (typeof Buffer !== "undefined")
        ? Buffer.from(b64, "base64").toString("utf8")
        : decodeURIComponent(escape(atob(b64)));
      const obj = JSON.parse(json);
      if (!obj || typeof obj !== "object") return null;
      if (typeof obj.d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(obj.d)) return null;
      if (typeof obj.n !== "string" || obj.n.trim().length === 0) return null;
      if (!Number.isFinite(obj.w) || obj.w < 1) return null;
      if (!Number.isFinite(obj.t) || obj.t < 0) return null;
      if (!Array.isArray(obj.s) || obj.s.length < 4 || obj.s.length % 4 !== 0) return null;
      for (let i = 0; i < obj.s.length; i++) {
        if (!Number.isFinite(obj.s[i])) return null;
      }
      return {
        d: obj.d,
        n: obj.n.trim().slice(0, 15),
        w: Math.floor(obj.w),
        t: obj.t,
        st: (Number.isFinite(obj.st) && obj.st >= 1) ? Math.floor(obj.st) : 1,
        s: obj.s,
      };
    } catch {
      return null;
    }
  },
};


function attemptLandscapeLock() {
  if (!navigator.maxTouchPoints) return;
  const el = document.documentElement;
  const requestFs = el.requestFullscreen || el.webkitRequestFullscreen;
  if (requestFs) {
    requestFs.call(el).catch(() => {});
  }
  if (screen.orientation && screen.orientation.lock) {
    screen.orientation.lock("landscape").catch(() => {});
  }
}


// ── SpatialHash ─────────────────────────────────────────────────
class SpatialHash {
  constructor(cellSize = 80) {
    this._cell    = cellSize;
    this._map     = new Map();
    this._scratch = [];
    this._stamp   = 0;
    this._bucketPool = [];
  }

  clear() {
    for (const bucket of this._map.values()) {
      bucket.length = 0;
      this._bucketPool.push(bucket);
    }
    this._map.clear();
  }

  _key(gx, gy) {
    return (gx + 100000) * 200000 + (gy + 100000);
  }

  insert(entity) {
    const r    = entity.size || 8;
    const minX = Math.floor((entity.x - r) / this._cell);
    const minY = Math.floor((entity.y - r) / this._cell);
    const maxX = Math.floor((entity.x + r) / this._cell);
    const maxY = Math.floor((entity.y + r) / this._cell);
    for (let gx = minX; gx <= maxX; gx++) {
      for (let gy = minY; gy <= maxY; gy++) {
        const k = this._key(gx, gy);
        let bucket = this._map.get(k);
        if (!bucket) {
          bucket = this._bucketPool.pop() || [];
          this._map.set(k, bucket);
        }
        bucket.push(entity);
      }
    }
  }

  query(x, y, r, out = this._scratch) {
    const minX = Math.floor((x - r) / this._cell);
    const minY = Math.floor((y - r) / this._cell);
    const maxX = Math.floor((x + r) / this._cell);
    const maxY = Math.floor((y + r) / this._cell);
    out.length = 0;
    this._stamp++;
    const stamp = this._stamp;
    for (let gx = minX; gx <= maxX; gx++) {
      for (let gy = minY; gy <= maxY; gy++) {
        const bucket = this._map.get(this._key(gx, gy));
        if (bucket) {
          for (const e of bucket) {
            if (e._qStamp === stamp) continue;
            e._qStamp = stamp;
            out.push(e);
          }
        }
      }
    }
    return out;
  }
}


// =============================================================================
// SECTION 4 — FINITE STATE MACHINE
// =============================================================================
const GameState = Object.freeze({
  MENU:            "MENU",
  PLAYING:         "PLAYING",
  PAUSED:          "PAUSED",
  LEVEL_UP:        "LEVEL_UP",
  GAME_OVER:       "GAME_OVER",
  WAVE_TRANSITION: "WAVE_TRANSITION",
});

class GameFSM {
  constructor() {
    this._state    = GameState.MENU;
    this._handlers = new Map();
  }

  get state() { return this._state; }

  register(state, { enter, exit } = {}) {
    this._handlers.set(state, { enter, exit });
    return this;
  }

  transition(newState) {
    if (this._state === newState) return;
    this._handlers.get(this._state)?.exit?.();
    this._state = newState;
    this._handlers.get(newState)?.enter?.();
  }

  is(state)    { return this._state === state; }
  isNot(state) { return this._state !== state; }
}


// =============================================================================
// SECTION 4B — EVENT BUS
// =============================================================================
class EventBus {
  constructor() { this._listeners = new Map(); }

  on(evt, fn) {
    if (!this._listeners.has(evt)) this._listeners.set(evt, new Set());
    this._listeners.get(evt).add(fn);
    return () => this.off(evt, fn);
  }

  off(evt, fn) { this._listeners.get(evt)?.delete(fn); }

  emit(evt, payload) {
    const set = this._listeners.get(evt);
    if (!set) return;
    for (const fn of [...set]) fn(payload);
  }
}


// =============================================================================
// SECTION 5 — OBJECT POOL
// =============================================================================
class ObjectPool {
  constructor(FactoryClass, initialSize = 100, maxSize = initialSize * 4) {
    this._factory = FactoryClass;
    this._maxSize = maxSize;
    this._pool    = Array.from({ length: initialSize }, () => new FactoryClass());
    for (const obj of this._pool) obj._pooled = true;
  }

  get() {
    const obj = this._pool.length > 0 ? this._pool.pop() : new this._factory();
    obj._pooled = false;
    return obj;
  }

  release(obj) {
    if (obj._pooled) {
      console.warn("ObjectPool.release() called on an already-released object; ignoring.");
      return;
    }
    obj._pooled = true;
    if (this._pool.length >= this._maxSize) return;
    this._pool.push(obj);
  }

  get size()   { return this._pool.length; }
}


// =============================================================================
// SECTION 6 — GLOW SPRITE CACHE
// =============================================================================
const GlowCache = {
  _map: new Map(),
  padScale: 1,

  get(color, radius, pad = null) {
    pad = (pad ?? radius * 1.5) * GlowCache.padScale;
    const key = `${color}:${radius | 0}:${pad | 0}`;
    let   g   = this._map.get(key);
    if (g) {
      this._map.delete(key);
      this._map.set(key, g);
    } else {
      if (this._map.size >= 128) {
        const oldestKey = this._map.keys().next().value;
        this._map.delete(oldestKey);
      }
      const dim  = ((radius + pad) * 2) | 0;
      const oc   = document.createElement("canvas");
      oc.width = oc.height = Math.max(4, dim);
      const octx = oc.getContext("2d");
      const cx   = oc.width / 2;
      const grad = octx.createRadialGradient(cx, cx, 0, cx, cx, radius + pad);
      grad.addColorStop(0,   color);
      grad.addColorStop(0.5, color);
      grad.addColorStop(1,   "rgba(0,0,0,0)");
      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(cx, cx, radius + pad, 0, Math.PI * 2);
      octx.fill();
      g = { canvas: oc, half: cx };
      this._map.set(key, g);
    }
    return g;
  },

  clear() { this._map.clear(); },
};


// ── BackgroundLayer ─────────────────────────────────────────────
const BackgroundLayer = {
  _gridTile:    null,
  _gridPattern: null,
  _vignette:    null,
  _scrollX: 0, _scrollY: 0,

  _buildGridTile() {
    const size = 64;
    const oc   = document.createElement("canvas");
    oc.width = oc.height = size;
    const octx = oc.getContext("2d");
    octx.strokeStyle = "rgba(148,163,184,0.055)";
    octx.lineWidth   = 1;
    octx.beginPath();
    octx.moveTo(0.5, 0);   octx.lineTo(0.5, size);
    octx.moveTo(0, 0.5);   octx.lineTo(size, 0.5);
    octx.stroke();
    this._gridTile = oc;
    this._gridPattern = null;
  },

  _buildVignette(color) {
    const size = 256;
    const oc = document.createElement("canvas");
    oc.width = size; oc.height = size;
    const octx = oc.getContext("2d");
    const grad = octx.createRadialGradient(
      size / 2, size / 2, size * 0.22,
      size / 2, size / 2, size * 0.72,
    );
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(1, color);
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
    this._vignette = { key: color, canvas: oc };
  },

  update(dt) {
    this._scrollX = (this._scrollX + dt * 6) % 64;
    this._scrollY = (this._scrollY + dt * 3) % 64;
  },

  draw(ctx, width, height, waveLevel, bossActive) {
    if (!this._gridTile) this._buildGridTile();
    if (!this._gridPattern) this._gridPattern = ctx.createPattern(this._gridTile, "repeat");

    ctx.save();
    ctx.translate(-this._scrollX, -this._scrollY);
    ctx.fillStyle = this._gridPattern;
    ctx.fillRect(0, 0, width + 64, height + 64);
    ctx.restore();

    const color = bossActive
      ? "rgba(255,42,95,0.20)"
      : `rgba(11,13,16,${(0.35 + waveLevel * 0.25).toFixed(3)})`;
    if (!this._vignette || this._vignette.key !== color) this._buildVignette(color);
    ctx.drawImage(this._vignette.canvas, 0, 0, width, height);
  },
};


// ── DecalLayer (Persistent Fading Arena Battle Scars) ───────────
const DecalLayer = {
  _canvas: null,
  _ctx: null,
  _w: 0,
  _h: 0,
  _scale: 1,
  _fadeCounter: 0,
  disabled: false,

  resize(width, height, lowPower = false) {
    this.disabled = !!lowPower;
    if (this.disabled || typeof document === "undefined") return;
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    if (this._canvas && this._w === w && this._h === h) return;
    this._w = w;
    this._h = h;
    this._scale = 1;
    if (!this._canvas) {
      this._canvas = document.createElement("canvas");
      this._ctx = this._canvas.getContext("2d");
    }
    this._canvas.width = w;
    this._canvas.height = h;
  },

  clear() {
    this._fadeCounter = 0;
    if (this._ctx) this._ctx.clearRect(0, 0, this._w, this._h);
  },

  fadeTick(lowPower = false) {
    if (lowPower || this.disabled || !this._ctx) return;
    this._fadeCounter++;
    if (this._fadeCounter < 15) return;
    this._fadeCounter = 0;
    const ctx = this._ctx;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.03)";
    ctx.fillRect(0, 0, this._w, this._h);
    ctx.restore();
  },

  stampScorch(x, y, r = 45) {
    if (this.disabled || !this._ctx) return;
    const ctx = this._ctx;
    ctx.save();
    ctx.fillStyle = "rgba(5,7,10,0.42)";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,77,26,0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  },

  stampStreak(x0, y0, x1, y1, color = "#38D9F5") {
    if (this.disabled || !this._ctx) return;
    const ctx = this._ctx;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.restore();
  },

  stampRubble(x, y, w, h) {
    if (this.disabled || !this._ctx) return;
    const ctx = this._ctx;
    ctx.save();
    ctx.fillStyle = "rgba(28,34,44,0.45)";
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.strokeStyle = "rgba(139,152,169,0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
    ctx.stroke();
    ctx.restore();
  },

  stampDashArc(x, y, angle) {
    if (this.disabled || !this._ctx) return;
    const ctx = this._ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = "rgba(56,217,245,0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 18, -0.8, 0.8);
    ctx.stroke();
    ctx.restore();
  },

  draw(ctx, width, height) {
    if (this.disabled || !this._canvas) return;
    ctx.drawImage(this._canvas, 0, 0, width, height);
  },
};


// ── TrailManager ────────────────────────────────────────────────
class TrailManager {
  constructor(maxLength = 10) {
    this._maxLen     = maxLength;
    this._trails     = new Map();
    this._recordPool = [];
  }

  register(entity, color) {
    let rec = this._recordPool.pop();
    if (!rec) {
      const pts = new Array(this._maxLen);
      for (let i = 0; i < this._maxLen; i++) pts[i] = { x: 0, y: 0 };
      rec = { pts, color, writeIdx: 0, count: 0 };
    } else {
      rec.color    = color;
      rec.writeIdx = 0;
      rec.count    = 0;
    }
    this._trails.set(entity, rec);
  }

  unregister(entity) {
    const rec = this._trails.get(entity);
    if (!rec) return;
    this._trails.delete(entity);
    rec.count    = 0;
    rec.writeIdx = 0;
    rec.color    = "";
    if (this._recordPool.length < CONFIG.POOL_BULLETS * 2) {
      this._recordPool.push(rec);
    }
  }

  push(entity) {
    const t = this._trails.get(entity);
    if (!t) return;
    const slot = t.pts[t.writeIdx % this._maxLen];
    slot.x = entity.x;
    slot.y = entity.y;
    t.writeIdx++;
    if (t.count < this._maxLen) t.count++;
  }

  draw(ctx) {
    ctx.lineWidth = 2;
    ctx.lineCap   = "round";
    ctx.lineJoin  = "round";
    for (const [, t] of this._trails) {
      const count = t.count;
      if (count < 2) continue;
      ctx.strokeStyle = t.color;
      const start = count < this._maxLen ? 0 : t.writeIdx % this._maxLen;
      const b1 = Math.max(1, Math.floor(count / 3));
      const b2 = Math.max(b1 + 1, Math.floor((count * 2) / 3));

      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      for (let i = 0; i <= b1; i++) {
        const pt = t.pts[(start + i) % this._maxLen];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else         ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      if (b2 > b1) {
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        for (let i = b1; i <= b2 && i < count; i++) {
          const pt = t.pts[(start + i) % this._maxLen];
          if (i === b1) ctx.moveTo(pt.x, pt.y);
          else          ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }

      if (b2 < count - 1) {
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        for (let i = b2; i < count; i++) {
          const pt = t.pts[(start + i) % this._maxLen];
          if (i === b2) ctx.moveTo(pt.x, pt.y);
          else          ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  clear() {
    for (const [, rec] of this._trails) {
      rec.count    = 0;
      rec.writeIdx = 0;
      rec.color    = "";
      if (this._recordPool.length < CONFIG.POOL_BULLETS * 2) {
        this._recordPool.push(rec);
      }
    }
    this._trails.clear();
  }
}


// ── AudioEngine ─────────────────────────────────────────────────
class AudioEngine {
  static BASS_SEQ = [73.42, 73.42, 87.31, 73.42, 82.41, 73.42, 98.00, 87.31,
                     73.42, 73.42, 110.0, 73.42, 98.00, 87.31, 82.41, 65.41];
  static ARP_SEQ  = [293.66, 0, 349.23, 440.0, 0, 523.25, 440.0, 587.33,
                     293.66, 440.0, 0, 349.23, 523.25, 0, 587.33, 440.0];

  constructor() {
    this._ctx = null;
    this._noiseBuffer = null;
    this._sfxBus = null;
    this._compressor = null;
    this._masterOut = null;
    this._musicFilter = null;
    this._musicGain = null;
    this._lastEnemyDeathSfx = 0;
    this._lastPlayerHitSfx  = 0;
    try { this.muted = localStorage.getItem("ks_muted") === "true"; }
    catch { this.muted = false; }
    try { this.musicEnabled = localStorage.getItem("ks_music_enabled") !== "false"; }
    catch { this.musicEnabled = true; }
    try {
      const mv = parseFloat(localStorage.getItem("ks_music_volume") || "0.75");
      this.musicVolume = Number.isFinite(mv) ? Utils.clamp(mv, 0, 1) : 0.75;
    } catch { this.musicVolume = 0.75; }
    this._ambientNodes = null;
    this._ambientLevel = 0;
    this._seqTimer = null;
    this._seqStep = 0;
    this._seqNextTime = 0;
    this._seqCutoff = 6500;
    this._seqState = { wave: 1, comboMult: 1, corruption: 0, boss: false, lowPower: false };
  }

  _ensureMasterChain(ctx) {
    if (this._masterOut && this._masterOut.context === ctx) return;
    const sfxBus = ctx.createGain();
    const comp   = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, ctx.currentTime);
    comp.knee.setValueAtTime(12, ctx.currentTime);
    comp.ratio.setValueAtTime(6, ctx.currentTime);
    comp.attack.setValueAtTime(0.003, ctx.currentTime);
    comp.release.setValueAtTime(0.15, ctx.currentTime);
    const masterOut = ctx.createGain();
    masterOut.gain.setValueAtTime(this.muted ? 0 : 1, ctx.currentTime);
    sfxBus.connect(comp);
    comp.connect(masterOut);
    masterOut.connect(ctx.destination);
    this._sfxBus     = sfxBus;
    this._compressor = comp;
    this._masterOut  = masterOut;

    if (typeof ctx.createBiquadFilter === "function") {
      const mf = ctx.createBiquadFilter();
      mf.type = "lowpass";
      mf.frequency.setValueAtTime(this._seqCutoff, ctx.currentTime);
      mf.Q.setValueAtTime(1.2, ctx.currentTime);
      const mg = ctx.createGain();
      mg.gain.setValueAtTime(this._targetMusicGain(), ctx.currentTime);
      mf.connect(mg);
      mg.connect(comp);
      this._musicFilter = mf;
      this._musicGain   = mg;
    }
  }

  _targetMusicGain() {
    return (this.muted || !this.musicEnabled) ? 0 : this.musicVolume * 0.42;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = !!enabled;
    try { localStorage.setItem("ks_music_enabled", String(this.musicEnabled)); } catch {}
    if (this._musicGain) {
      const ctx = this._musicGain.context;
      this._musicGain.gain.setTargetAtTime(this._targetMusicGain(), ctx.currentTime, 0.03);
    }
  }

  setMusicVolume(vol) {
    this.musicVolume = Utils.clamp(vol, 0, 1);
    try { localStorage.setItem("ks_music_volume", String(this.musicVolume)); } catch {}
    if (this._musicGain) {
      const ctx = this._musicGain.context;
      this._musicGain.gain.setTargetAtTime(this._targetMusicGain(), ctx.currentTime, 0.03);
    }
  }

  setMusicFilter(cutoffHz) {
    this._seqCutoff = cutoffHz;
    if (this._musicFilter) {
      const ctx = this._musicFilter.context;
      this._musicFilter.frequency.setTargetAtTime(cutoffHz, ctx.currentTime, 0.08);
    }
  }

  setSequencerContext(state) {
    if (!state) return;
    this._seqState.wave       = state.wave || 1;
    this._seqState.comboMult  = state.comboMult || 1;
    this._seqState.corruption = state.corruption || 0;
    this._seqState.boss       = !!state.boss;
    this._seqState.lowPower   = !!state.lowPower;
  }

  _getNoiseBuffer(ctx) {
    if (!this._noiseBuffer || this._noiseBuffer.sampleRate !== ctx.sampleRate) {
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this._noiseBuffer = buf;
    }
    return this._noiseBuffer;
  }

  suspend() {
    if (this._seqTimer) {
      clearInterval(this._seqTimer);
      this._seqTimer = null;
    }
    if (this._ctx && this._ctx.state === "running") {
      try { this._ctx.suspend(); } catch {}
    }
  }

  resume() {
    if (this._ctx && this._ctx.state === "suspended" && !this.muted) {
      try {
        this._ctx.resume();
        if (this._ambientNodes && !this._seqTimer) this._startSequencerLoop(this._ctx);
      } catch {}
    }
  }

  _getCtx() {
    if (!this._ctx) {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this._ctx.state === "suspended") this._ctx.resume();
    this._ensureMasterChain(this._ctx);
    return this._ctx;
  }

  _jitter(freq, amount = 0.06) {
    return freq * (1 + (Math.random() * 2 - 1) * amount);
  }

  _play(setupFn, duration = 0.25) {
    if (this.muted) return;
    try {
      const ctx  = this._getCtx();
      const gain = ctx.createGain();
      gain.connect(this._sfxBus);
      const node = setupFn(ctx, gain);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration + 0.02);
      if (node && typeof node.addEventListener === "function") {
        node.addEventListener("ended", () => gain.disconnect(), { once: true });
      } else if (node && node.onended !== undefined) {
        node.onended = () => gain.disconnect();
      }
    } catch (e) {  }
  }

  toggleMute() {
    this.muted = !this.muted;
    try { localStorage.setItem("ks_muted", this.muted); } catch {}
    if (this._masterOut) {
      const ctx = this._masterOut.context;
      this._masterOut.gain.setTargetAtTime(this.muted ? 0 : 1, ctx.currentTime, 0.02);
    }
    if (this._ambientNodes) {
      const ctx = this._ambientNodes.gain.context;
      const target = this.muted ? 0 : this._ambientLevel * CONFIG.AMBIENT_MAX_GAIN;
      this._ambientNodes.gain.gain.setTargetAtTime(target, ctx.currentTime, 0.04);
    }
    if (this._musicGain) {
      const ctx = this._musicGain.context;
      this._musicGain.gain.setTargetAtTime(this._targetMusicGain(), ctx.currentTime, 0.03);
    }
  }

  startAmbient() {
    if (this._ambientNodes) return;
    try {
      const ctx = this._getCtx();

      const lfoModGain = ctx.createGain();
      lfoModGain.gain.setValueAtTime(0.85, ctx.currentTime);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0, ctx.currentTime);
      lfoModGain.connect(master);
      master.connect(this._compressor);

      const mk = (freq, type, gainVal) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(gainVal, ctx.currentTime);
        osc.connect(g);
        g.connect(lfoModGain);
        osc.start(ctx.currentTime);
        return osc;
      };

      const oscA = mk(55,    "sine",     1.0);
      const oscB = mk(82.5,  "sine",     0.55);
      const oscC = mk(110.3, "triangle", 0.3);

      const lfo     = ctx.createOscillator();
      lfo.type      = "sine";
      lfo.frequency.setValueAtTime(1 / 8, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.15, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(lfoModGain.gain);
      lfo.start(ctx.currentTime);

      this._ambientNodes = { gain: master, lfoModGain, oscA, oscB, oscC, lfo, lfoGain };
      this.setAmbientIntensity(this._ambientLevel);
      this._startSequencerLoop(ctx);
    } catch (e) {  }
  }

  _startSequencerLoop(ctx) {
    if (this._seqTimer || !this._musicFilter || typeof setInterval === "undefined") return;
    this._seqNextTime = ctx.currentTime + 0.05;
    const stepDur = 60 / 128 / 4;
    this._seqTimer = setInterval(() => {
      if (!this._ctx || this._ctx.state !== "running" || this.muted || !this.musicEnabled) return;
      while (this._seqNextTime < this._ctx.currentTime + 0.10) {
        this._scheduleSeqStep(this._ctx, this._seqStep, this._seqNextTime);
        this._seqNextTime += stepDur;
        this._seqStep = (this._seqStep + 1) % 16;
      }
    }, 25);
  }

  _scheduleSeqStep(ctx, step, t) {
    const bus = this._musicFilter;
    if (!bus) return;
    const st = this._seqState;

    const isKick = st.boss ? (step === 0 || step === 6 || step === 8 || step === 14) : (step % 4 === 0);
    if (isKick) {
      const kOsc = ctx.createOscillator();
      const kG   = ctx.createGain();
      kOsc.type = "sine";
      kOsc.frequency.setValueAtTime(st.boss ? 128 : 115, t);
      kOsc.frequency.exponentialRampToValueAtTime(42, t + 0.09);
      kG.gain.setValueAtTime(0.45, t);
      kG.gain.exponentialRampToValueAtTime(0.001, t + 0.10);
      kOsc.connect(kG); kG.connect(bus);
      kOsc.start(t); kOsc.stop(t + 0.11);
    }

    const bassFreq = AudioEngine.BASS_SEQ[step] * (st.boss ? 0.5 : 1);
    const bOsc = ctx.createOscillator();
    const bG   = ctx.createGain();
    bOsc.type = "sawtooth";
    bOsc.frequency.setValueAtTime(bassFreq, t);
    bG.gain.setValueAtTime(0.14, t);
    bG.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    bOsc.connect(bG); bG.connect(bus);
    bOsc.start(t); bOsc.stop(t + 0.10);

    if (st.wave >= 3 || st.comboMult >= 2) {
      if (step % 2 === 1) {
        const hSrc = ctx.createBufferSource();
        hSrc.buffer = this._getNoiseBuffer(ctx);
        const hpf = ctx.createBiquadFilter();
        hpf.type = "highpass";
        hpf.frequency.setValueAtTime(6500, t);
        const hG = ctx.createGain();
        hG.gain.setValueAtTime(0.07, t);
        hG.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        hSrc.connect(hpf); hpf.connect(hG); hG.connect(bus);
        hSrc.start(t, 0, 0.04);
      }
      if (step === 4 || step === 12) {
        const sSrc = ctx.createBufferSource();
        sSrc.buffer = this._getNoiseBuffer(ctx);
        const bpf = ctx.createBiquadFilter();
        bpf.type = "bandpass";
        bpf.frequency.setValueAtTime(1900, t);
        const sG = ctx.createGain();
        sG.gain.setValueAtTime(0.16, t);
        sG.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        sSrc.connect(bpf); bpf.connect(sG); sG.connect(bus);
        sSrc.start(t, 0, 0.10);
      }
    }

    if (!st.lowPower && (st.wave >= 6 || st.corruption > 0 || st.comboMult >= 4)) {
      const arpFreq = AudioEngine.ARP_SEQ[step];
      if (arpFreq > 0) {
        const aOsc = ctx.createOscillator();
        const aG   = ctx.createGain();
        aOsc.type = "triangle";
        aOsc.frequency.setValueAtTime(arpFreq, t);
        aOsc.detune.setValueAtTime(this._ambientLevel * 18, t);
        aG.gain.setValueAtTime(0.09, t);
        aG.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
        aOsc.connect(aG); aG.connect(bus);
        aOsc.start(t); aOsc.stop(t + 0.10);
      }
    }
  }

  duckAmbient(depth = 0.55, holdSeconds = 0.09) {
    if (!this._ambientNodes || this.muted) return;
    try {
      const g       = this._ambientNodes.gain.gain;
      const ctx     = this._ambientNodes.gain.context;
      const now     = ctx.currentTime;
      const target  = this._ambientLevel * CONFIG.AMBIENT_MAX_GAIN;
      const duckedTo = target * (1 - depth);
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(duckedTo, now + 0.03);
      g.linearRampToValueAtTime(target, now + 0.03 + holdSeconds);
    } catch (e) {  }
  }

  setAmbientIntensity(level) {
    this._ambientLevel = Utils.clamp(level, 0, 1);
    if (!this._ambientNodes) return;
    const ctx    = this._ambientNodes.gain.context;
    const target = this.muted ? 0 : this._ambientLevel * CONFIG.AMBIENT_MAX_GAIN;
    this._ambientNodes.gain.gain.linearRampToValueAtTime(target, ctx.currentTime + 1.5);
    this._ambientNodes.oscC.detune.linearRampToValueAtTime(this._ambientLevel * 12, ctx.currentTime + 1.5);
  }

  stopAmbient() {
    if (this._seqTimer) {
      clearInterval(this._seqTimer);
      this._seqTimer = null;
    }
    if (!this._ambientNodes) return;
    const { gain, oscA, oscB, oscC, lfo } = this._ambientNodes;
    try {
      const ctx = gain.context;
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
      for (const osc of [oscA, oscB, oscC, lfo]) {
        osc.stop(ctx.currentTime + 0.45);
        osc.addEventListener("ended", () => osc.disconnect(), { once: true });
      }
      setTimeout(() => gain.disconnect(), 500);
    } catch (e) {  }
    this._ambientNodes = null;
  }

  playShoot() {
    this._play((ctx, gain) => {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(this._jitter(880), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(this._jitter(220), ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.13);
      return osc;
    });
  }

  playPlayerHit() {
    const nowMs = performance.now();
    if (nowMs - this._lastPlayerHitSfx < 35) return;
    this._lastPlayerHitSfx = nowMs;
    this._play((ctx, gain) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(this._jitter(160, 0.1), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(this._jitter(40, 0.1), ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.31);

      const src      = ctx.createBufferSource();
      src.buffer     = this._getNoiseBuffer(ctx);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.25, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      src.connect(noiseGain);
      noiseGain.connect(this._sfxBus);
      src.start(ctx.currentTime, 0, 0.15);
      src.onended = () => noiseGain.disconnect();
      return osc;
    }, 0.31);
  }

  playEnemyDeath() {
    const nowMs = performance.now();
    if (nowMs - this._lastEnemyDeathSfx < 35) return;
    this._lastEnemyDeathSfx = nowMs;
    this._play((ctx, gain) => {
      const src    = ctx.createBufferSource();
      src.buffer   = this._getNoiseBuffer(ctx);

      const bpf    = ctx.createBiquadFilter();
      bpf.type     = "bandpass";
      bpf.frequency.value = this._jitter(1800, 0.15);
      bpf.Q.value  = 1.2;

      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      src.connect(bpf);
      bpf.connect(gain);
      src.start(ctx.currentTime, 0, 0.18);
      return src;
    }, 0.19);
  }

  playLaser() {
    this._play((ctx, gain) => {
      const osc = ctx.createOscillator();
      osc.type  = "sawtooth";
      osc.frequency.setValueAtTime(this._jitter(1200), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(this._jitter(300), ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.09);
      return osc;
    }, 0.09);
  }

  playDash() {
    this._play((ctx, gain) => {
      gain.gain.setValueAtTime(0.28, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

      const src = ctx.createBufferSource();
      src.buffer = this._getNoiseBuffer(ctx);
      const bpf = ctx.createBiquadFilter();
      bpf.type = "bandpass";
      bpf.frequency.setValueAtTime(this._jitter(2400, 0.1), ctx.currentTime);
      bpf.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.16);
      bpf.Q.value = 1.6;
      src.connect(bpf);
      bpf.connect(gain);
      src.start(ctx.currentTime, 0, 0.16);

      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(this._jitter(520, 0.08), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.15);
      osc.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.16);
      return osc;
    }, 0.17);
  }

  playGraze() {
    this._play((ctx, gain) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(this._jitter(1320, 0.05), ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1980, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.10);
      return osc;
    }, 0.10);
  }

  playPickup(comboStep = 0) {
    this._play((ctx, gain) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      const freq = 520 * Math.pow(1.06, Math.min(12, Math.max(0, comboStep)));
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.09);
      return osc;
    }, 0.09);
  }

  playSynergyCrack() {
    this._play((ctx, gain) => {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(980, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(210, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.28, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.16);
      return osc;
    }, 0.16);
  }

  playSpread() {
    this._play((ctx, gain) => {
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      let firstOsc = null;
      for (const freq of [320, 295]) {
        const osc = ctx.createOscillator();
        osc.type  = "triangle";
        osc.frequency.setValueAtTime(this._jitter(freq), ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(this._jitter(80, 0.1), ctx.currentTime + 0.14);
        osc.connect(gain);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.15);
        if (!firstOsc) firstOsc = osc;
      }
      return firstOsc;
    }, 0.15);
  }

  playLevelUp(big = false) {
    if (this.muted) return;
    try {
      const ctx    = this._getCtx();
      const base   = big ? [523.25, 659.25, 783.99, 1046.5] : [523.25, 659.25, 783.99];
      const jitter = this._jitter(1, big ? 0.02 : 0.015);
      base.forEach((freq, i) => {
        const t   = ctx.currentTime + i * 0.07;
        const osc = ctx.createOscillator();
        osc.type  = "triangle";
        osc.frequency.setValueAtTime(freq * jitter, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(big ? 0.26 : 0.2, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        osc.connect(g);
        g.connect(this._sfxBus);
        osc.start(t);
        osc.stop(t + 0.4);
        osc.onended = () => g.disconnect();
      });
    } catch (e) {  }
  }

  playBossTelegraph() {
    if (this.muted) return;
    try {
      const ctx = this._getCtx();
      [660, 440].forEach((freq, i) => {
        const t   = ctx.currentTime + i * 0.16;
        const osc = ctx.createOscillator();
        osc.type  = "square";
        osc.frequency.setValueAtTime(this._jitter(freq, 0.02), t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.24, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(g);
        g.connect(this._sfxBus);
        osc.start(t);
        osc.stop(t + 0.24);
        osc.onended = () => g.disconnect();
      });
    } catch (e) {  }
  }

  playCorruptionMature() {
    if (this.muted) return;
    try {
      const ctx = this._getCtx();
      const osc = ctx.createOscillator();
      osc.type  = "sawtooth";
      osc.frequency.setValueAtTime(this._jitter(70, 0.05), ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(this._jitter(95, 0.05), ctx.currentTime + 0.5);
      const filt = ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(300, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.connect(filt);
      filt.connect(g);
      g.connect(this._sfxBus);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.62);
      osc.onended = () => g.disconnect();
    } catch (e) {  }
  }

  playLowHealth() {
    if (this.muted) return;
    try {
      const ctx = this._getCtx();
      [0, 0.18].forEach(offset => {
        const t   = ctx.currentTime + offset;
        const osc = ctx.createOscillator();
        osc.type  = "sine";
        osc.frequency.setValueAtTime(this._jitter(300, 0.03), t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.2, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(g);
        g.connect(this._sfxBus);
        osc.start(t);
        osc.stop(t + 0.17);
        osc.onended = () => g.disconnect();
      });
    } catch (e) {  }
  }
}


// ── MetaProgression ─────────────────────────────────────────────
class MetaProgression {
  static UPGRADES = [
    {
      id:      "fireRate",
      label:   "[ROF] Fire Rate",
      desc:    "-0.01s shot delay per tier",
      maxTier: 5,
      cost:    tier => 40 + tier * 20,
      bonus:   tiers => tiers * 0.01,
    },
    {
      id:      "health",
      label:   "[HP+] Max HP",
      desc:    "+25 max HP per tier",
      maxTier: 8,
      cost:    tier => 30 + tier * 15,
      bonus:   tiers => tiers * 25,
    },
    {
      id:      "damage",
      label:   "[DMG] Damage",
      desc:    "+5 damage per tier",
      maxTier: 6,
      cost:    tier => 50 + tier * 25,
      bonus:   tiers => tiers * 5,
    },
    {
      id:      "speed",
      label:   "[SPD] Move Speed",
      desc:    "+15 speed per tier",
      maxTier: 5,
      cost:    tier => 35 + tier * 20,
      bonus:   tiers => tiers * 15,
    },
    {
      id:      "bulletSpeed",
      label:   "[VEL] Bullet Speed",
      desc:    "+40 bullet speed per tier",
      maxTier: 4,
      cost:    tier => 45 + tier * 20,
      bonus:   tiers => tiers * 40,
    },
    {
      id:      "startShield",
      label:   "[SHD] Starting Ward",
      desc:    "+3s of starting shield per tier — a cushion for the opening seconds of every run",
      maxTier: 3,
      cost:    tier => 60 + tier * 30,
      bonus:   tiers => tiers * 3,
    },
    {
      id:      "pickupRadius",
      label:   "[MAG] Magnetism",
      desc:    "+15% powerup pickup radius per tier — fewer risky detours to grab drops",
      maxTier: 4,
      cost:    tier => 35 + tier * 18,
      bonus:   tiers => tiers * 0.15,
    },
    {
      id:      "startWeapon",
      label:   "[LDT] Loadout Swap",
      desc:    "One-time: every run now starts with Shotgun equipped instead of the default Gun",
      maxTier: 1,
      cost:    () => 150,
      bonus:   tiers => tiers,
    },
    {
      id:      "rerolls",
      label:   "[RRL] Draft Rerolls",
      desc:    "+1 free level-up draft reroll per run",
      maxTier: 3,
      cost:    tier => 55 + tier * 35,
      bonus:   tiers => tiers,
    },
    {
      id:      "railWeapon",
      label:   "[RLA] Rail-Arc Prototype",
      desc:    "Unlocks 4th weapon slot ([4] RAIL): heavy wall-piercing plasma beam",
      maxTier: 1,
      cost:    () => 220,
      bonus:   tiers => tiers,
    },
  ];

  constructor() {
    // ── Session cache (populated once per run by initSession()) ─────────────
    this._cache = null;
    this._coins = 0;

    this._upgradeMap = null;
  }

    initSession() {
    try {
      const parsed = JSON.parse(localStorage.getItem("ks_meta") || "{}");
      this._cache = (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : {};
    } catch {
      this._cache = {};
    }
    let rawCoins = 0;
    try { rawCoins = parseInt(localStorage.getItem("ks_coins") || "0", 10); } catch { rawCoins = 0; }
    this._coins = Number.isFinite(rawCoins) ? Math.max(0, rawCoins) : 0;
  }

    load() {
    return this._cache ?? {};
  }

    save(data) {
    this._cache = data;
    try { localStorage.setItem("ks_meta", JSON.stringify(data)); } catch {  }
  }

  getCoins() {
    return this._coins;
  }

  setCoins(n) {
    this._coins = Number.isFinite(n) ? Math.max(0, n) : this._coins;
    try { localStorage.setItem("ks_coins", String(this._coins)); } catch {  }
  }

  awardCoins(wave, gameTime, mult = 1) {
    const earned = Math.round((wave * 10 + Math.floor(gameTime / 5)) * mult);
    this.setCoins(this.getCoins() + earned);
    return earned;
  }

  addCoins(amount) {
    if (!(amount > 0)) return 0;
    this.setCoins(this.getCoins() + amount);
    return amount;
  }

  getBonus(id) {
    if (!this._upgradeMap) {
      this._upgradeMap = new Map(MetaProgression.UPGRADES.map(u => [u.id, u]));
    }
    const cache = this._cache ?? {};
    const tiers = cache[id] || 0;
    const entry = this._upgradeMap.get(id);
    return entry ? entry.bonus(tiers) : 0;
  }

  purchase(id) {
    if (!this._upgradeMap) {
      this._upgradeMap = new Map(MetaProgression.UPGRADES.map(u => [u.id, u]));
    }
    const entry = this._upgradeMap.get(id);
    if (!entry) return false;
    const data  = { ...this.load() };
    const tiers = data[id] || 0;
    if (tiers >= entry.maxTier) return false;
    const cost  = entry.cost(tiers);
    const coins = this.getCoins();
    if (coins < cost) return false;
    this.setCoins(coins - cost);
    data[id] = tiers + 1;
    this.save(data);
    return true;
  }

  isChassisUnlocked(chassisId) {
    const ch = SHIP_CHASSIS[chassisId];
    if (!ch) return false;
    if (!ch.metaKey || ch.cost <= 0) return true;
    return (this.load()[ch.metaKey] || 0) >= 1;
  }

  unlockChassis(chassisId) {
    const ch = SHIP_CHASSIS[chassisId];
    if (!ch) return false;
    if (this.isChassisUnlocked(chassisId)) return true;
    const coins = this.getCoins();
    if (coins < ch.cost) return false;
    this.setCoins(coins - ch.cost);
    const data = { ...this.load() };
    data[ch.metaKey] = 1;
    this.save(data);
    this.setSelectedChassis(chassisId);
    return true;
  }

  getSelectedChassis() {
    let id = "viper";
    try {
      const saved = localStorage.getItem("ks_selected_chassis");
      if (saved && SHIP_CHASSIS[saved] && this.isChassisUnlocked(saved)) {
        id = saved;
      }
    } catch { }
    return id;
  }

  setSelectedChassis(chassisId) {
    if (!SHIP_CHASSIS[chassisId] || !this.isChassisUnlocked(chassisId)) return false;
    try { localStorage.setItem("ks_selected_chassis", chassisId); } catch { }
    return true;
  }

  getActiveChassis() {
    return SHIP_CHASSIS[this.getSelectedChassis()] || SHIP_CHASSIS.viper;
  }
}


// ── Bullet ──────────────────────────────────────────────────────
class Bullet {
  constructor() {
    this.active  = false;
    this.prevX   = 0;
    this.prevY   = 0;
    this.isCrit  = false;
    this._hitTargets = [];
    this._pooled = true;
  }

  init(x, y, dx, dy, size, color, damage, isEnemy, piercing = false, maxPierce = 4, weaponType = "default", isCrit = false) {
    this.x        = x;
    this.y        = y;
    this.prevX    = x;
    this.prevY    = y;
    this.dx       = dx;
    this.dy       = dy;
    this.size     = size;
    this.color    = color;
    this.damage   = damage;
    this.isEnemy  = isEnemy;
    this.piercing = piercing;
    this.hitCount = 0;
    this.maxPierce = maxPierce;
    this.weaponType  = weaponType;
    this.isCrit      = isCrit;
    this._hitTargets.length = 0;
    this._ricochetCount = 0;
    this._ricochetBoosted = false;
    this._corruptPierceGranted = false;
    this._kineticBounced = false;
    this._forked     = false;
    this._grazed     = false;
    this._teslaArc   = false;
    this._homing     = false;
    this.active   = true;
  }

  update(dt) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.x += this.dx * dt;
    this.y += this.dy * dt;
  }
}


// ── Particle ────────────────────────────────────────────────────
class Particle {
  constructor() {
    this.active  = false;
    this.prevX   = 0;
    this.prevY   = 0;
    this._pooled = true;
  }

  init(x, y, dx, dy, color, size, life) {
    this.x       = x;
    this.y       = y;
    this.prevX   = x;
    this.prevY   = y;
    this.dx      = dx;
    this.dy      = dy;
    this.color   = color;
    this.size    = size;
    this.life    = life;
    this.maxLife = life;
    this.active  = true;
  }

  update(dt) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.x    += this.dx * dt * 60;
    this.y    += this.dy * dt * 60;
    this.dx   *= CONFIG.PARTICLE_FRICTION;
    this.dy   *= CONFIG.PARTICLE_FRICTION;
    this.size  = Math.max(0, this.size * CONFIG.PARTICLE_DECAY);
    this.life -= dt;
  }

  draw(ctx, alpha, densityMult = 1) {
    if (!this.active || this.size < 0.3) return;
    if (densityMult < 1 && this.size < 1.2) return;
    const lifeAlpha = Math.max(0, this.life / this.maxLife) * densityMult;
    if (lifeAlpha < 0.01) return;
    const rx   = Utils.lerp(this.prevX, this.x, alpha);
    const ry   = Utils.lerp(this.prevY, this.y, alpha);
    const glow = GlowCache.get(this.color, this.size, this.size * 2);
    ctx.globalAlpha = lifeAlpha;
    ctx.drawImage(glow.canvas, rx - glow.half, ry - glow.half);
  }
}


// ── Pickup (pooled XP Shards & Credit Cells) ───────────────────
class Pickup {
  constructor() {
    this.active = false;
    this.x = 0; this.y = 0;
    this.prevX = 0; this.prevY = 0;
    this.vx = 0; this.vy = 0;
    this.type = "xpShard";
    this.value = 1;
    this.life = 0;
    this.magnetized = false;
    this._pooled = true;
  }

  init(x, y, vx, vy, type = "xpShard", value = 1) {
    this.x = x; this.y = y;
    this.prevX = x; this.prevY = y;
    this.vx = vx; this.vy = vy;
    this.type = type;
    this.value = value;
    this.life = 14;
    this.magnetized = false;
    this.active = true;
  }

  update(dt, player, pickupRadius, width, height) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.life -= dt;

    const friction = Math.exp(-5 * dt);
    this.vx *= friction;
    this.vy *= friction;

    if (player && player.alive) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dSq = dx * dx + dy * dy;
      if (this.magnetized || dSq <= pickupRadius * pickupRadius) {
        this.magnetized = true;
        const d = Math.sqrt(dSq) || 1;
        const pull = 920;
        this.vx = (dx / d) * pull;
        this.vy = (dy / d) * pull;
      }
    }

    this.x = Utils.clamp(this.x + this.vx * dt, 8, Math.max(8, width - 8));
    this.y = Utils.clamp(this.y + this.vy * dt, 8, Math.max(8, height - 8));
  }

  draw(ctx, alpha) {
    if (!this.active) return;
    const rx = Utils.lerp(this.prevX, this.x, alpha);
    const ry = Utils.lerp(this.prevY, this.y, alpha);
    const isCredit = this.type === "creditCell";
    ctx.save();
    ctx.translate(rx, ry);
    if (isCredit) {
      const r = 6.5;
      ctx.fillStyle = "#F5B82E";
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      const r = 5.5;
      ctx.fillStyle = "#38D9F5";
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.75, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.75, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}


// ── Player ──────────────────────────────────────────────────────
class Player {
  constructor(game) {
    this.game = game;
    this._synergyCache = { piercingOverload: false, vampiricRage: false, overchargedBeam: false };
    this._dashGhosts = [];
    for (let i = 0; i < 5; i++) {
      this._dashGhosts.push({ active: false, x: 0, y: 0, angle: 0, life: 0, maxLife: 0.22 });
    }
    this.reset();
  }

  reset() {
    this.x      = this.game.width  / 2;
    this.y      = this.game.height / 2;
    this.prevX  = this.x;
    this.prevY  = this.y;
    this.size   = CONFIG.PLAYER_SIZE;
    this.color  = "#ffffff";
    this.alive  = true;

    this.stats    = { level: 1, xp: 0, xpToNext: 100 };
    this.upgrades = { speed: 0, health: 0, damage: 0, fireRate: 0, bulletSpeed: 0, critChance: 0, lifesteal: 0 };
    this.buffs    = { shield: this.game.meta.getBonus("startShield"), tripleShot: 0, speedBoost: 0, rage: 0, overcharge: 0 };
    this._lastShot = 0;

    this.mods = {};
    this._ascensionLevelsSeen = new Set();

    this.weapon   = (this.game.meta.getBonus("startWeapon") > 0) ? "spread" : "default";

    this.weaponShots = { default: 0, spread: 0, laser: 0, rail: 0 };

    this._cachedAimAngle = 0;
    this._autoAimTarget = null;
    this._autoAimLockTimer = 0;
    this._lockedTarget = null;
    const ch = this.chassis;
    this._invulnTimer = 0;
    this._dashTimer = 0;
    this._maxDashCharges = ch.dashCharges || 1;
    this._dashCharges = this._maxDashCharges;
    this._dashRechargeTimer = 0;
    this._dashCooldown = 0;
    this._armorPulseCd = 0;
    this._dashDirX = 0;
    this._dashDirY = 0;
    this._dashGhostEmitTimer = 0;
    this._muzzleFlash = 0;
    this._recoilOffset = 0;
    this._shotCount = 0;
    this._vampKillCounter = 0;
    this._swapShockCooldown = 0;
    this._droneAngle = 0;
    this._droneFireTimer = 0;
    this.rerollsLeft = 1 + (this.game.meta?.getBonus?.("rerolls") || 0);
    for (let i = 0; i < this._dashGhosts.length; i++) this._dashGhosts[i].active = false;
    this._pendingLevelUps = [];

    this.health = this.maxHealth;
  }

  get chassis() {
    return this.game.meta?.getActiveChassis?.() || SHIP_CHASSIS.viper;
  }
  get hurtboxSize() {
    const mob = this.game.input?.isMobile ? 0.8 : 1.0;
    const hm  = this.chassis.hitboxMult || 1.0;
    return this.size * Math.max(0.65, mob * hm);
  }
  get maxHealth()  {
    let h = (CONFIG.PLAYER_BASE_HEALTH + this.upgrades.health * 20 + this.game.meta.getBonus("health")) * (this.chassis.hpMult || 1.0);
    if (this.mods.glassCannonCore) h *= 0.75;
    if (this.game.protocols?.glassHull) h *= 0.5;
    return Math.max(1, Math.round(h));
  }
  get speed()      {
    let spd = (CONFIG.PLAYER_BASE_SPEED + (this.upgrades.speed * 30) + (this.buffs.speedBoost > 0 ? 150 : 0) + this.game.meta.getBonus("speed")) * (this.chassis.speedMult || 1.0);
    if (this.game.activeAnomaly?.id === "ION_STORM") spd *= 1.15;
    return Math.min(800, spd);
  }
  get damage()     {
    let d = CONFIG.PLAYER_BASE_DAMAGE + (this.upgrades.damage * 2) + this.game.meta.getBonus("damage");
    if (this.mods.glassCannonCore)  d *= 1.4;
    if (this.mods.corrosiveRounds)  d *= 0.9;
    if (this.game.activeAnomaly?.id === "VOLATILE_ARENA") d *= 1.25;
    return d;
  }
  get shootDelay() {
    const baseDelay = Math.max(0.05, CONFIG.PLAYER_SHOOT_DELAY - (this.upgrades.fireRate * 0.02) - this.game.meta.getBonus("fireRate"));
    const overchargeMult = this.buffs.overcharge > 0 ? 1 / 1.2 : 1;
    return baseDelay * (WEAPON_TUNING[this.weapon]?.fireRateMult || 1) * overchargeMult;
  }
  get bulletSpd()  {
    const base = CONFIG.PLAYER_BULLET_SPEED + (this.upgrades.bulletSpeed * 30) + this.game.meta.getBonus("bulletSpeed");
    return base * (this.mods.railVelocity ? 1.5 : 1);
  }
  get critChance() {
    let c = this.upgrades.critChance * 0.05;
    if (this.mods.kineticOverload) c = Math.max(0, c - 0.05);
    if (this.game.activeAnomaly?.id === "OVERCLOCKED_CRITS") c += 0.25;
    return Math.min(1.0, c);
  }
  get lifesteal()  { return this.upgrades.lifesteal  * 0.05; }

  isUpgradeMaxed(type) {
    if (!type || !(type in this.upgrades)) return false;
    if (type === "fireRate") {
      return (CONFIG.PLAYER_SHOOT_DELAY - (this.upgrades.fireRate * 0.02) - this.game.meta.getBonus("fireRate")) <= 0.05;
    }
    if (type === "speed") {
      return (CONFIG.PLAYER_BASE_SPEED + (this.upgrades.speed * 30) + this.game.meta.getBonus("speed")) >= 800;
    }
    if (type === "critChance") {
      return this.critChance >= 1.0;
    }
    return false;
  }

  static SYNERGY_TIER = 3;

  getSynergies() {
    const u = this.upgrades;
    const c = this._synergyCache;
    c.piercingOverload = this.weapon === "laser" && u.critChance >= Player.SYNERGY_TIER;
    c.vampiricRage     = this.buffs.rage > 0 && u.lifesteal >= Player.SYNERGY_TIER;
    c.overchargedBeam  = this.weapon === "laser" && u.fireRate >= Player.SYNERGY_TIER;
    return c;
  }

  _hasLineOfSight(x2, y2) {
    return Utils.hasLineOfSight(this.game, this.x, this.y, x2, y2);
  }

  _findAutoAimTarget() {
    const enemies = this.game.enemies;
    const boss = this.game.boss;
    let nearestLos = null, nearestLosDSq = Infinity;
    let nearestAny = null, nearestAnyDSq = Infinity;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      const dSq = Utils.distSq(this.x, this.y, e.x, e.y);
      if (dSq < nearestAnyDSq) { nearestAnyDSq = dSq; nearestAny = e; }
      if (dSq < nearestLosDSq && this._hasLineOfSight(e.x, e.y)) {
        nearestLosDSq = dSq;
        nearestLos = e;
      }
    }
    if (boss && boss.alive) {
      const dSq = Utils.distSq(this.x, this.y, boss.x, boss.y);
      if (dSq < nearestAnyDSq) { nearestAnyDSq = dSq; nearestAny = boss; }
      if (dSq < nearestLosDSq && this._hasLineOfSight(boss.x, boss.y)) {
        nearestLosDSq = dSq;
        nearestLos = boss;
      }
    }
    return nearestLos || nearestAny;
  }

  _snapAimAssist(baseAngle) {
    const maxCone = 0.20944; // ±12 degrees
    const enemies = this.game.enemies;
    const boss = this.game.boss;
    let bestTarget = null;
    let bestScore = Infinity;
    let bestAngle = baseAngle;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      const ang = Math.atan2(e.y - this.y, e.x - this.x);
      const diff = Math.abs(Math.atan2(Math.sin(ang - baseAngle), Math.cos(ang - baseAngle)));
      if (diff <= maxCone && this._hasLineOfSight(e.x, e.y)) {
        const dSq = Utils.distSq(this.x, this.y, e.x, e.y);
        if (dSq < bestScore) {
          bestScore = dSq;
          bestTarget = e;
          bestAngle = ang;
        }
      }
    }
    if (boss && boss.alive) {
      const ang = Math.atan2(boss.y - this.y, boss.x - this.x);
      const diff = Math.abs(Math.atan2(Math.sin(ang - baseAngle), Math.cos(ang - baseAngle)));
      if (diff <= maxCone && this._hasLineOfSight(boss.x, boss.y)) {
        const dSq = Utils.distSq(this.x, this.y, boss.x, boss.y);
        if (dSq < bestScore) {
          bestTarget = boss;
          bestAngle = ang;
        }
      }
    }
    this._lockedTarget = bestTarget;
    return bestTarget ? bestAngle : baseAngle;
  }

  _computeAimAngle(input, dt) {
    if (!input.isMobile) {
      this._lockedTarget = null;
      let ax = 0, ay = 0;
      if (input.keys["arrowup"])    ay -= 1;
      if (input.keys["arrowdown"])  ay += 1;
      if (input.keys["arrowleft"])  ax -= 1;
      if (input.keys["arrowright"]) ax += 1;
      if (ax !== 0 || ay !== 0) return Math.atan2(ay, ax);

      const boss = this.game.boss;
      const hasFallbackTarget = this.game.enemies.length > 0 || (boss && boss.alive);
      if (input.gamepadAimActive) return input.gamepadAimAngle;
      if (!input._mouseMoved && hasFallbackTarget) {
        const target = this._findAutoAimTarget();
        if (target) return Math.atan2(target.y - this.y, target.x - this.x);
      }
      const mx = input.mouseX - (this.game._camLeadX || 0);
      const my = input.mouseY - (this.game._camLeadY || 0);
      return Math.atan2(my - this.y, mx - this.x);
    }

    // Mobile: right-stick vector overrides auto-aim immediately
    if (input.aimVectorActive) {
      this._autoAimTarget = null;
      this._autoAimLockTimer = 0;
      return this._snapAimAssist(input.aimVectorAngle);
    }

    if (input.mobileControlMode === "auto") {
      this._autoAimLockTimer = Math.max(0, this._autoAimLockTimer - dt);
      let target = this._autoAimTarget;
      const targetValid = target && target.alive &&
        (target === this.game.boss || this.game.enemies.includes(target));

      if (!targetValid || this._autoAimLockTimer <= 0) {
        target = this._findAutoAimTarget();
        this._autoAimTarget = target;
        this._autoAimLockTimer = target ? 0.15 : 0;
      }

      this._lockedTarget = target || null;
      if (target) {
        const desired = Math.atan2(target.y - this.y, target.x - this.x);
        const diff = Math.atan2(Math.sin(desired - this._cachedAimAngle), Math.cos(desired - this._cachedAimAngle));
        const maxStep = 18 * dt;
        if (Math.abs(diff) <= maxStep) return desired;
        return this._cachedAimAngle + Math.sign(diff) * maxStep;
      }
      return this._cachedAimAngle;
    }

    // Twin-stick mode with right thumb lifted: hold last angle
    this._lockedTarget = null;
    return this._cachedAimAngle;
  }

  _emitDashGhost() {
    for (let i = 0; i < this._dashGhosts.length; i++) {
      const g = this._dashGhosts[i];
      if (!g.active) {
        g.active = true;
        g.x = this.x;
        g.y = this.y;
        g.angle = this._cachedAimAngle;
        g.life = g.maxLife;
        return;
      }
    }
  }

  tryDash(dx = 0, dy = 0) {
    if (!this.alive || this._dashCharges <= 0 || this._dashTimer > 0) return false;
    const len = Math.hypot(dx, dy);
    if (len > 0.05) {
      this._dashDirX = dx / len;
      this._dashDirY = dy / len;
    } else {
      this._dashDirX = Math.cos(this._cachedAimAngle);
      this._dashDirY = Math.sin(this._cachedAimAngle);
    }
    this._dashTimer = 0.16;
    this._dashCharges = Math.max(0, this._dashCharges - 1);
    if (this._dashRechargeTimer <= 0) this._dashRechargeTimer = 1.5;
    this._dashCooldown = this._dashCharges > 0 ? 0 : this._dashRechargeTimer;
    this._invulnTimer  = Math.max(this._invulnTimer, 0.20);
    this._dashGhostEmitTimer = 0.032;
    this._emitDashGhost();
    DecalLayer.stampDashArc(this.x, this.y, Math.atan2(this._dashDirY, this._dashDirX));
    this.game.audio?.playDash?.();
    this.game._vibrate?.(15);
    return true;
  }

  update(dt, input) {
    if (!this.alive) return;

    this.prevX = this.x;
    this.prevY = this.y;

    this._cachedAimAngle = this._computeAimAngle(input, dt);
    if (this._invulnTimer > 0) this._invulnTimer = Math.max(0, this._invulnTimer - dt);
    if (this._armorPulseCd > 0) this._armorPulseCd = Math.max(0, this._armorPulseCd - dt);
    if (this._dashCharges < this._maxDashCharges) {
      this._dashRechargeTimer -= dt;
      if (this._dashRechargeTimer <= 0) {
        this._dashCharges = Math.min(this._maxDashCharges, this._dashCharges + 1);
        this._dashRechargeTimer = this._dashCharges < this._maxDashCharges ? 1.5 : 0;
      }
      this._dashCooldown = this._dashCharges > 0 ? 0 : Math.max(0, this._dashRechargeTimer);
    } else {
      this._dashRechargeTimer = 0;
      this._dashCooldown = 0;
    }
    if (this._muzzleFlash > 0) this._muzzleFlash = Math.max(0, this._muzzleFlash - dt);
    if (this._recoilOffset > 0) this._recoilOffset = Math.max(0, this._recoilOffset - 24 * dt);
    if (this._swapShockCooldown > 0) this._swapShockCooldown = Math.max(0, this._swapShockCooldown - dt);
    for (let i = 0; i < this._dashGhosts.length; i++) {
      const g = this._dashGhosts[i];
      if (g.active) {
        g.life -= dt;
        if (g.life <= 0) g.active = false;
      }
    }
    for (const key in this.buffs) {
      if (this.buffs[key] > 0) this.buffs[key] = Math.max(0, this.buffs[key] - dt);
    }

    let dx = 0, dy = 0;
    if (input.joystickActive) {
      dx = input.joystickX;
      dy = input.joystickY;
    } else if (input.gamepadMoveActive) {
      dx = input.gamepadMoveX;
      dy = input.gamepadMoveY;
    } else {
      if (input.keys["w"]) dy -= 1;
      if (input.keys["s"]) dy += 1;
      if (input.keys["a"]) dx -= 1;
      if (input.keys["d"]) dx += 1;
    }

    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }

    if (input._dashPressed) {
      input._dashPressed = false;
      if (this.game.fsm.is(GameState.PLAYING)) this.tryDash(dx, dy);
    }

    const boss = this.game.boss;
    const hasTargets = this.game.enemies.length > 0 || (boss && boss.alive);
    const targetClear = !this._lockedTarget ||
      Utils.hasLineOfSightIndestructible(this.game, this.x, this.y, this._lockedTarget.x, this._lockedTarget.y);
    const autoFiring = input.isMobile &&
      input.mobileControlMode === "auto" &&
      !input.aimVectorActive &&
      hasTargets &&
      targetClear &&
      this.game.fsm.is(GameState.PLAYING);
    input.setAutoFire(autoFiring);

    const wantsShoot = input.isShooting || input._shootBuffer;

    let moveX = dx * this.speed;
    let moveY = dy * this.speed;
    if (this._dashTimer > 0) {
      this._dashTimer = Math.max(0, this._dashTimer - dt);
      moveX = this._dashDirX * this.speed * 3.1;
      moveY = this._dashDirY * this.speed * 3.1;
      this._dashGhostEmitTimer -= dt;
      const emitStep = this.game._reducedMotion ? 0.08 : 0.032;
      if (this._dashGhostEmitTimer <= 0) {
        this._dashGhostEmitTimer += emitStep;
        this._emitDashGhost();
      }
    }

    const nx = this.x + moveX * dt;
    const ny = this.y + moveY * dt;
    if (!this.game.checkWallCollision(nx, this.y, this.size)) this.x = nx;
    if (!this.game.checkWallCollision(this.x, ny, this.size)) this.y = ny;

    this.x = Utils.clamp(this.x, this.size, this.game.width  - this.size);
    this.y = Utils.clamp(this.y, this.size, this.game.height - this.size);

    this.game._recordGhostTick(dx, dy, this._cachedAimAngle, wantsShoot);

    if (wantsShoot && (this.game.gameTime - this._lastShot) >= this.shootDelay) {
      input._shootBuffer = false;
      this._shoot(input);
    }

    if (this.mods.orbitalDrone) {
      this._droneAngle = (this._droneAngle + dt * 2.6) % (Math.PI * 2);
      this._droneFireTimer -= dt;
      if (this._droneFireTimer <= 0) {
        this._droneFireTimer = 0.55;
        const dxPos = this.x + Math.cos(this._droneAngle) * 46;
        const dyPos = this.y + Math.sin(this._droneAngle) * 46;
        let best = null, bestDSq = 320 * 320;
        for (let i = 0; i < this.game.enemies.length; i++) {
          const e = this.game.enemies[i];
          if (!e.alive) continue;
          const dSq = Utils.distSq(dxPos, dyPos, e.x, e.y);
          if (dSq < bestDSq) { bestDSq = dSq; best = e; }
        }
        if (!best && this.game.boss?.alive) {
          const dSq = Utils.distSq(dxPos, dyPos, this.game.boss.x, this.game.boss.y);
          if (dSq < bestDSq) best = this.game.boss;
        }
        if (best) {
          const ang = Math.atan2(best.y - dyPos, best.x - dxPos);
          const b = this.game.bulletPool.get();
          b.init(dxPos, dyPos, Math.cos(ang) * this.bulletSpd, Math.sin(ang) * this.bulletSpd,
            4, "#38D9F5", this.damage * 0.75, false, false, 2, "default", false);
          this.game.bullets.push(b);
          this.game.trailMgr.register(b, b.color);
        }
      }
    }
  }

  _shoot(input) {
    this._lastShot = this.game.gameTime;
    this._shotCount++;
    const isTeslaShot = !!this.mods.teslaArc && (this._shotCount % 4 === 0);
    this._muzzleFlash = 0.045;
    this._recoilOffset = this.game._reducedMotion ? 1 : 3;
    const audio    = this.game.audio;

    const angle = this._cachedAimAngle;

    this.weaponShots[this.weapon] = (this.weaponShots[this.weapon] || 0) + 1;

    // ── Weapon dispatch ────────────────────────────────────────────────────
    const rng = this.game.combatRng;
    const isRage = this.buffs.rage > 0;
    const rageMult = isRage ? 1.6 : 1;
    const hasTriple = this.buffs.tripleShot > 0;

    if (this.weapon === "spread") {
      const T = WEAPON_TUNING.spread;
      audio.playSpread();
      const pellets   = hasTriple ? T.pellets + 3 : T.pellets;
      const halfAngle = hasTriple ? T.spreadHalfAngle * 1.25 : T.spreadHalfAngle;
      const tripleSpd = hasTriple ? 1.10 : 1.0;
      for (let i = 0; i < pellets; i++) {
        const spreadOff = (i / (pellets - 1) - 0.5) * halfAngle * 2;
        const ang    = angle + spreadOff;
        const isCrit = rng() < this.critChance;
        const critMult = isCrit ? 2.0 : 1;
        const dmg    = this.damage * T.damageMult * rageMult * critMult;
        const color  = isCrit ? "#F5B82E" : isRage ? "#E8EEF2" : "#38D9F5";
        const velMul = (T.velocitySpreadMin + rng() * T.velocitySpreadRange) * tripleSpd;
        const b      = this.game.bulletPool.get();
        b.init(this.x, this.y,
          Math.cos(ang) * this.bulletSpd * velMul,
          Math.sin(ang) * this.bulletSpd * velMul,
          (isCrit ? T.bulletSizeCrit : T.bulletSizeNormal), color, dmg, false, false, T.maxPierce, "spread", isCrit);
        b._teslaArc = isTeslaShot && i === 0;
        this.game.bullets.push(b);
        this.game.trailMgr.register(b, b.color);
      }
      return;
    }

    if (this.weapon === "laser") {
      const T = WEAPON_TUNING.laser;
      audio.playLaser();
      const synergy = this.getSynergies();
      const beamOffsets = hasTriple ? [0, -0.14, 0.14] : [0];
      for (const offset of beamOffsets) {
        const isCrit = rng() < this.critChance;
        const critMult = isCrit ? 2.0 : 1;
        let   dmg    = this.damage * T.baseMultiplier * rageMult * critMult;
        if (synergy.overchargedBeam) {
          dmg *= 1 + (this.upgrades.fireRate - Player.SYNERGY_TIER + 1) * T.overchargedBeamBonusPerTier;
        }
        if (offset !== 0) dmg *= 0.55;
        const ang    = angle + offset;
        const color  = isCrit ? "#F5B82E" : isRage ? "#E8EEF2" : "#38D9F5";
        const b      = this.game.bulletPool.get();
        const maxPierce = (synergy.piercingOverload && isCrit) ? T.maxPiercePiercingOverload : T.maxPierceBase;
        const baseSize  = isCrit ? T.bulletSizeCrit : T.bulletSizeNormal;
        const size      = offset === 0 ? baseSize : Math.max(3, baseSize - 2);
        b.init(this.x, this.y,
          Math.cos(ang) * this.bulletSpd * T.velocityMultiplier,
          Math.sin(ang) * this.bulletSpd * T.velocityMultiplier,
          size, color, dmg, false, true, maxPierce, "laser", isCrit);
        b._teslaArc = isTeslaShot && offset === 0;
        this.game.bullets.push(b);
        this.game.trailMgr.register(b, b.color);
      }
      return;
    }

    if (this.weapon === "rail") {
      const T = WEAPON_TUNING.rail;
      audio.playLaser();
      const beamOffsets = hasTriple ? [0, -0.10, 0.10] : [0];
      for (const offset of beamOffsets) {
        const isCrit = rng() < this.critChance;
        const critMult = isCrit ? T.critMultiplier : 1;
        let dmg = this.damage * T.baseMultiplier * rageMult * critMult;
        if (offset !== 0) dmg *= 0.55;
        const ang = angle + offset;
        const color = isCrit ? "#F5B82E" : "#A3E635";
        const b = this.game.bulletPool.get();
        const size = (isCrit ? T.bulletSizeCrit : T.bulletSizeNormal) + (this.chassis.id === "bastion" ? 3 : 0);
        b.init(this.x, this.y,
          Math.cos(ang) * this.bulletSpd * T.velocityMultiplier,
          Math.sin(ang) * this.bulletSpd * T.velocityMultiplier,
          size, color, dmg, false, true, T.maxPierce, "rail", isCrit);
        b._teslaArc = isTeslaShot && offset === 0;
        this.game.bullets.push(b);
        this.game.trailMgr.register(b, b.color);
      }
      return;
    }

    // ── Default gun (original logic, tripleShot buff preserved) ───────────
    const T = WEAPON_TUNING.default;
    audio.playShoot();
    const baseAngles = hasTriple
      ? [angle, angle - T.tripleShotSpreadAngle, angle + T.tripleShotSpreadAngle]
      : [angle];

    for (let bi = 0; bi < baseAngles.length; bi++) {
      const ang    = baseAngles[bi];
      const isCrit = rng() < this.critChance;
      const critMult = isCrit ? 2.0 : 1;
      const dmg    = this.damage * rageMult * critMult;
      const color  = isCrit ? "#F5B82E" : isRage ? "#E8EEF2" : "#38D9F5";
      const size   = isCrit ? T.bulletSizeCrit : T.bulletSizeNormal;

      const b = this.game.bulletPool.get();
      b.init(this.x, this.y, Math.cos(ang) * this.bulletSpd, Math.sin(ang) * this.bulletSpd, size, color, dmg, false, false, T.maxPierce, "default", isCrit);
      b._teslaArc = isTeslaShot && bi === 0;
      this.game.bullets.push(b);
      this.game.trailMgr.register(b, b.color);
    }
  }

  applyUpgrade(type, count = 1) {
    if (!type || !(type in this.upgrades) || this.isUpgradeMaxed(type)) return false;
    let applied = 0;
    for (let i = 0; i < count; i++) {
      if (this.isUpgradeMaxed(type)) break;
      this.upgrades[type]++;
      applied++;
    }
    if (applied === 0) return false;
    if (type === "health") this.health = this.maxHealth;
    return true;
  }

  applyAscensionMod(id) {
    if (!id || !ASCENSION_ID_SET.has(id)) return false;
    this.mods[id] = true;
    return true;
  }
  applyBuildMod(id) {
    if (!id || !BUILD_MODS.some(m => m.id === id) || this.mods[id]) return false;
    this.mods[id] = true;
    if (id === "glassCannonCore") this.health = Math.min(this.health, this.maxHealth);
    return true;
  }

  takeDamage(amount, opts = {}) {
    if (!this.alive || this.buffs.shield > 0) return false;
    if (!opts.ignoreInvuln && this._invulnTimer > 0) return false;
    this.health -= amount;
    if (this.health <= 0) {
      this.alive = false;
      this.health = 0;
    }
    if (!opts.ignoreInvuln) {
      this._invulnTimer = opts.invulnDuration !== undefined ? opts.invulnDuration : 0.25;
    }
    this.game.resetCombo?.();
    if (this.game.boss) this.game._bossDamagedThisFight = true;
    if (this.alive && this.chassis.armorPulse && this._armorPulseCd <= 0) {
      this._armorPulseCd = 4.0;
      this.game._triggerArmorPulse?.();
    }
    return true;
  }

  addXP(amount) {
    this.stats.xp += amount;
    let safety = 0;
    while (this.stats.xp >= this.stats.xpToNext && safety < 20) {
      safety++;
      this.stats.level++;
      this.stats.xp      -= this.stats.xpToNext;
      this.stats.xpToNext = Math.floor(this.stats.xpToNext * 1.2);
      const ascension = ASCENSION_LEVELS.includes(this.stats.level) && !this._ascensionLevelsSeen.has(this.stats.level);
      if (ascension) this._ascensionLevelsSeen.add(this.stats.level);
      this._pendingLevelUps.push({ level: this.stats.level, ascension });
    }
    if (safety > 0) this.game._vibrate(25);
  }

    draw(ctx, input, alpha) {
    if (!this.alive) return;

    const rx = Utils.lerp(this.prevX, this.x, alpha);
    const ry = Utils.lerp(this.prevY, this.y, alpha);

    const angle = this._cachedAimAngle;
    const s = this.size;

    // Pooled cyan ghost-afterimages along dash path
    const chassisId = this.chassis.id;
    for (let i = 0; i < this._dashGhosts.length; i++) {
      const g = this._dashGhosts[i];
      if (!g.active) continue;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.angle);
      ctx.globalAlpha = 0.45 * (g.life / g.maxLife);
      drawShipHull(ctx, chassisId, s, "#38D9F5", null, null);
      ctx.restore();
    }

    // Diegetic dash cooldown arc(s) around ship when recharging
    if (this._dashCharges < this._maxDashCharges) {
      const segCount = this._maxDashCharges;
      const rechargeFrac = 1 - Utils.clamp(this._dashRechargeTimer / 1.5, 0, 1);
      ctx.save();
      ctx.lineWidth = 2;
      if (segCount > 1) {
        const gap = 0.24;
        const span = (Math.PI * 2 - gap * segCount) / segCount;
        for (let ci = 0; ci < segCount; ci++) {
          const startA = -Math.PI * 0.5 + ci * (span + gap);
          ctx.strokeStyle = "rgba(56,217,245,0.22)";
          ctx.beginPath();
          ctx.arc(rx, ry, s + 14, startA, startA + span);
          ctx.stroke();
          let fill = 0;
          if (ci < this._dashCharges) fill = 1;
          else if (ci === this._dashCharges) fill = rechargeFrac;
          if (fill > 0) {
            ctx.strokeStyle = "rgba(56,217,245,0.85)";
            ctx.beginPath();
            ctx.arc(rx, ry, s + 14, startA, startA + span * fill);
            ctx.stroke();
          }
        }
      } else {
        ctx.strokeStyle = "rgba(56,217,245,0.22)";
        ctx.beginPath();
        ctx.arc(rx, ry, s + 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(56,217,245,0.85)";
        ctx.beginPath();
        ctx.arc(rx, ry, s + 14, -Math.PI * 0.5, -Math.PI * 0.5 + rechargeFrac * Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    if (this._invulnTimer > 0 && Math.floor(this._invulnTimer * 32) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    ctx.translate(rx, ry);
    ctx.rotate(angle);
    if (this._recoilOffset > 0) ctx.translate(-this._recoilOffset, 0);

    if (this._muzzleFlash > 0) {
      ctx.fillStyle = "#E8EEF2";
      ctx.beginPath();
      ctx.moveTo(s * 1.55, 0);
      ctx.lineTo(s * 1.05, s * 0.16);
      ctx.lineTo(s * 1.05, -s * 0.16);
      ctx.closePath();
      ctx.fill();
    }

    if (this.buffs.shield > 0) {
      ctx.strokeStyle = "rgba(56,217,245,0.22)";
      ctx.lineWidth   = 8;
      ctx.beginPath();
      ctx.arc(0, 0, s + 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(56,217,245,0.72)";
      ctx.lineWidth   = 2;
      ctx.beginPath();
      ctx.arc(0, 0, s + 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    const glow = GlowCache.get(this.color, s, s * 0.6);
    ctx.globalAlpha = 0.45;
    ctx.drawImage(glow.canvas, -glow.half, -glow.half);
    ctx.globalAlpha = 1.0;

    const flicker = 0.8 + Math.sin(this.game.gameTime * 40) * 0.2;
    ctx.fillStyle = `rgba(255,77,26,${(0.55 * flicker).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(-s * 0.22,  s * 0.18);
    ctx.lineTo(-s * 1.1 * flicker, 0);
    ctx.lineTo(-s * 0.22, -s * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(245,184,46,${(0.85 * flicker).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(-s * 0.22,  s * 0.10);
    ctx.lineTo(-s * 0.72 * flicker, 0);
    ctx.lineTo(-s * 0.22, -s * 0.10);
    ctx.closePath();
    ctx.fill();

    drawShipHull(ctx, this.chassis.id, s, this.color, "rgba(11,13,16,0.85)", "rgba(56,217,245,0.65)");

    ctx.restore();

    if (this.mods.orbitalDrone) {
      const dxPos = rx + Math.cos(this._droneAngle) * 46;
      const dyPos = ry + Math.sin(this._droneAngle) * 46;
      ctx.save();
      ctx.translate(dxPos, dyPos);
      ctx.rotate(this._droneAngle + Math.PI * 0.5);
      ctx.fillStyle = "#14181F";
      ctx.strokeStyle = "#38D9F5";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-5, 5);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-5, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}


// ── Enemy ───────────────────────────────────────────────────────
class Enemy {
  constructor(game, x, y, type, waveFactor) {
    this.game  = game;
    this.x     = x;
    this.y     = y;
    this.prevX = x;
    this.prevY = y;
    this.type  = type;
    this.alive = true;

    const baseHp   = 20 + Math.floor(waveFactor * 10);
    this.damage    = 10 + Math.floor(waveFactor * 2);
    this._lastShot = game.gameTime;
    this._lastMeleeHit = -Infinity;

    const def = ENEMY_TYPES[type] || ENEMY_TYPES.normal;
    const earlyScale = game.wave <= 4 ? 0.85 + (game.wave - 1) * 0.05 : 1.0;
    this.color      = game.getEnemyColor(type);
    this.size       = def.baseSize;
    this.speed      = def.speed * earlyScale * (game.protocols?.hyperHostiles ? 1.30 : 1.0);
    this.hp         = baseHp * def.hpMul;
    this.shootDelay = def.shootDelay;

    if (def.preferredDistMul !== undefined) {
      this._preferredDist = def.preferredDistMul;
      this.orbitDirection = game.worldRng() < 0.5 ? 1 : -1;
    }
    if (def.meleeCooldown !== undefined) {
      this.meleeCooldown   = def.meleeCooldown;
      this.meleeDamageMult = def.meleeDamageMult;
    }

    this.maxHp = this.hp;
    this._hitFlash = 0;
    this._fuseTimer = -1;
    this._glintTimer = 0;
    this._knockVx = 0;
    this._knockVy = 0;
    this._squashTimer = 0;
    this._slowTimer = 0;
    this._primedTimer = 0;
  }

    _hasLineOfSight(player) {
    return Utils.hasLineOfSight(this.game, this.x, this.y, player.x, player.y);
  }

  update(dt, player) {
    this.prevX = this.x;
    this.prevY = this.y;
    if (this._hitFlash > 0) this._hitFlash = Math.max(0, this._hitFlash - dt);
    if (this._squashTimer > 0) this._squashTimer = Math.max(0, this._squashTimer - dt);
    if (this._slowTimer > 0) this._slowTimer = Math.max(0, this._slowTimer - dt);
    if (this._primedTimer > 0) this._primedTimer = Math.max(0, this._primedTimer - dt);
    if (this._knockVx !== 0 || this._knockVy !== 0) {
      const kx = this.x + this._knockVx * dt;
      const ky = this.y + this._knockVy * dt;
      if (!this.game.checkWallCollision(kx, this.y, this.size)) this.x = kx;
      if (!this.game.checkWallCollision(this.x, ky, this.size)) this.y = ky;
      const decay = Math.exp(-14 * dt);
      this._knockVx *= decay;
      this._knockVy *= decay;
      if (Math.abs(this._knockVx) < 1) this._knockVx = 0;
      if (Math.abs(this._knockVy) < 1) this._knockVy = 0;
    }

    const toDx  = player.x - this.x;
    const toDy  = player.y - this.y;
    const dist  = Math.hypot(toDx, toDy) || 1;
    const angle = Math.atan2(toDy, toDx);

    let sdx, sdy;
    if (this.type === "ranged" && this._preferredDist) {
      const diff = dist - this._preferredDist;
      const strafeAng = angle + Math.PI * 0.5 * this.orbitDirection;
      const strafeStr = 0.6;
      if (Math.abs(diff) > 40) {
        const radialDir = diff > 0 ? 1 : -1;
        sdx = Math.cos(angle) * this.speed * radialDir + Math.cos(strafeAng) * this.speed * strafeStr;
        sdy = Math.sin(angle) * this.speed * radialDir + Math.sin(strafeAng) * this.speed * strafeStr;
      } else {
        sdx = Math.cos(strafeAng) * this.speed;
        sdy = Math.sin(strafeAng) * this.speed;
      }
    } else {
      sdx = Math.cos(angle) * this.speed;
      sdy = Math.sin(angle) * this.speed;
    }

    const SEP_RADIUS = this.size * 3.0;
    const SEP_FORCE  = this.speed * 0.8;
    const neighbours = this.game.spatialHash.query(this.x, this.y, SEP_RADIUS);
    let   sepX = 0, sepY = 0;

    for (const other of neighbours) {
      if (other === this) continue;
      const dSq = Utils.distSq(this.x, this.y, other.x, other.y);
      const minD = this.size + other.size;
      if (dSq < minD * minD && dSq > 0.001) {
        const d   = Math.sqrt(dSq);
        const str = (minD - d) / minD;
        sepX += ((this.x - other.x) / d) * str;
        sepY += ((this.y - other.y) / d) * str;
      }
    }

    sdx += sepX * SEP_FORCE;
    sdy += sepY * SEP_FORCE;
    let moveSpd = (this.type === "exploder" && this._fuseTimer >= 0) ? this.speed * 0.25 : this.speed;
    if (this._slowTimer > 0) moveSpd *= 0.7;
    const len = Math.hypot(sdx, sdy);
    if (len > 0.001) { sdx = (sdx / len) * moveSpd; sdy = (sdy / len) * moveSpd; }

    const nx = this.x + sdx * dt;
    const ny = this.y + sdy * dt;
    if (!this.game.checkWallCollision(nx, this.y, this.size)) this.x = nx;
    if (!this.game.checkWallCollision(this.x, ny, this.size)) this.y = ny;
    this.x = Utils.clamp(this.x, this.size, this.game.width  - this.size);
    this.y = Utils.clamp(this.y, this.size, this.game.height - this.size);

    if ((this.type === "tank" || this.type === "rusher") && player.alive) {
      const meleeDSq = Utils.distSq(this.x, this.y, player.x, player.y);
      const meleeMinD = this.size + player.hurtboxSize;
      if (meleeDSq < meleeMinD * meleeMinD) {
        const sinceLastMelee = this.game.gameTime - this._lastMeleeHit;
        if (sinceLastMelee >= this.meleeCooldown) {
          this._lastMeleeHit = this.game.gameTime;
          if (player.takeDamage(this.damage * this.meleeDamageMult)) {
            this.game.triggerDamageFlash(this.type === "tank" ? 1.2 : 0.8);
            this.game.audio.playPlayerHit();
            this.game._vibrate(20);
          }
        }
      }
    }

    if (this.type === "exploder") {
      if (this._fuseTimer < 0) {
        if (player.alive && Utils.distSq(this.x, this.y, player.x, player.y) <= 135 * 135) {
          this._fuseTimer = 0.6;
        }
      } else {
        this._fuseTimer -= dt;
        if (this._fuseTimer <= 0) {
          this.game.spawnParticles(this.x, this.y, this.color, 35);
          DecalLayer.stampScorch(this.x, this.y, 105);
          this.hp = 0;
          this.game.triggerHitStop(2);
          const blastRadSq = 105 * 105;
          const dSq        = Utils.distSq(this.x, this.y, player.x, player.y);
          if (dSq < blastRadSq && player.alive) {
            const falloff = 1 - (Math.sqrt(dSq) / Math.sqrt(blastRadSq));
            if (player.takeDamage(this.damage * 2 * falloff)) {
              this.game.triggerDamageFlash(1.5, true);
              this.game.audio.playPlayerHit();
              this.game._vibrate(30);
              this.game._addShake(CONFIG.SHAKE_MAX * 1.5, true);
            }
          }
        }
      }
      return;
    }

    if (this.type === "ranged" || this.type === "spread") {
      if (this._glintTimer > 0) {
        this._glintTimer -= dt;
        if (this._glintTimer <= 0) {
          this._glintTimer = 0;
          this._lastShot = this.game.gameTime;
          const shootAngle = Math.atan2(player.y - this.y, player.x - this.x);
          const angles = (this.type === "spread")
            ? [shootAngle, shootAngle - 0.28, shootAngle + 0.28]
            : [shootAngle];
          const bSpd = CONFIG.ENEMY_BULLET_SPEED * (this.game.input?.isMobile ? 0.9 : 1);
          for (const ang of angles) {
            const b = this.game.bulletPool.get();
            b.init(this.x, this.y,
              Math.cos(ang) * bSpd,
              Math.sin(ang) * bSpd,
              5, this.color, this.damage, true);
            this.game.bullets.push(b);
            this.game.trailMgr.register(b, b.color);
          }
        }
        return;
      }
      const timeSinceShot = this.game.gameTime - this._lastShot;
      const canFire = (this.type === "ranged")
        ? timeSinceShot >= this.shootDelay && this._hasLineOfSight(player)
        : timeSinceShot >= this.shootDelay && !this.game.checkWallCollision(this.x, this.y, this.size);
      if (canFire) this._glintTimer = 0.30;
      return;
    }

    const timeSinceShot = this.game.gameTime - this._lastShot;
    const canFire = timeSinceShot >= this.shootDelay && !this.game.checkWallCollision(this.x, this.y, this.size);

    if (canFire) {
      this._lastShot = this.game.gameTime;

      if (this.type === "tank" || this.type === "rusher") return;

      const shootAngle = Math.atan2(player.y - this.y, player.x - this.x);
      const bSpd = CONFIG.ENEMY_BULLET_SPEED * (this.game.input?.isMobile ? 0.9 : 1);
      const b = this.game.bulletPool.get();
      b.init(this.x, this.y,
        Math.cos(shootAngle) * bSpd,
        Math.sin(shootAngle) * bSpd,
        5, this.color, this.damage, true);
      this.game.bullets.push(b);
      this.game.trailMgr.register(b, b.color);
    }
  }

  draw(ctx, alpha) {
    const rx   = Utils.lerp(this.prevX, this.x, alpha);
    const ry   = Utils.lerp(this.prevY, this.y, alpha);
    const s    = this.size;
    const t    = this.game.gameTime;

    const glow = GlowCache.get(this.color, s, s * 1.4);
    ctx.drawImage(glow.canvas, rx - glow.half, ry - glow.half);

    const fusePrimed = this.type === "exploder" && this._fuseTimer >= 0;
    if (fusePrimed) {
      const fuseFrac = 1 - Utils.clamp(this._fuseTimer / 0.6, 0, 1);
      const ringR    = 105 * (0.35 + 0.65 * fuseFrac);
      ctx.save();
      ctx.strokeStyle = `rgba(245,184,46,${(0.45 + 0.45 * fuseFrac).toFixed(2)})`;
      ctx.lineWidth   = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(rx, ry, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(rx, ry);
    if (this._squashTimer > 0 && !this.game._reducedMotion) {
      const sq = this._squashTimer / 0.08;
      ctx.scale(1 + 0.18 * sq, 1 - 0.14 * sq);
    }

    const def = ENEMY_TYPES[this.type] || ENEMY_TYPES.normal;
    ctx.rotate(t * def.rotSpeed);

    const sides = def.sides;

    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a  = (i / sides) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * s;
      const py = Math.sin(a) * s;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();

    ctx.fillStyle   = "rgba(20,24,31,0.78)";
    ctx.fill();
    const shapeOnlyID = this.game.accessibility.shapeOnlyID;
    const flashing = this._hitFlash > 0 || (fusePrimed && Math.sin(t * 28) > 0);
    ctx.strokeStyle = flashing ? (fusePrimed ? "#F5B82E" : "#FFFFFF") : this.color;
    ctx.lineWidth   = shapeOnlyID ? 4 : (flashing ? 3 : 2.5);
    ctx.stroke();
    if (shapeOnlyID) {
      ctx.lineWidth   = 1.5;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
    }

    ctx.fillStyle   = flashing ? (fusePrimed ? "#FFFFFF" : "#FFFFFF") : this.color;
    ctx.globalAlpha = flashing ? 0.9 : (0.5 + Math.sin(t * 6 + this.x) * 0.25);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.restore();

    if (this._primedTimer > 0) {
      const m = s + 5;
      const tk = 5;
      ctx.save();
      ctx.strokeStyle = "#F5B82E";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx - m, ry - m + tk); ctx.lineTo(rx - m, ry - m); ctx.lineTo(rx - m + tk, ry - m);
      ctx.moveTo(rx + m - tk, ry - m); ctx.lineTo(rx + m, ry - m); ctx.lineTo(rx + m, ry - m + tk);
      ctx.moveTo(rx - m, ry + m - tk); ctx.lineTo(rx - m, ry + m); ctx.lineTo(rx - m + tk, ry + m);
      ctx.moveTo(rx + m - tk, ry + m); ctx.lineTo(rx + m, ry + m); ctx.lineTo(rx + m, ry + m - tk);
      ctx.stroke();
      ctx.restore();
    }

    if (this._glintTimer > 0 && this.game.player) {
      const p = this.game.player;
      const aimAng = Math.atan2(p.y - this.y, p.x - this.x);
      const gx = rx + Math.cos(aimAng) * (s * 1.08);
      const gy = ry + Math.sin(aimAng) * (s * 1.08);
      const gFrac = 1 - Utils.clamp(this._glintTimer / 0.30, 0, 1);
      const gr = 3 + gFrac * 3.5;
      ctx.save();
      ctx.fillStyle = "#F5B82E";
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(gx, gy, gr * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}


// ── Boss ────────────────────────────────────────────────────────
class Boss {
  static ARCHETYPES = ["sentinel", "hydra", "architect", "signalZero"];
  static TITLES = {
    sentinel:   "THE SENTINEL",
    hydra:      "THE HYDRA",
    architect:  "THE ARCHITECT",
    signalZero: "SIGNAL ZERO",
  };

  constructor(game) {
    this.game   = game;
    this.x      = game.width  / 2;
    this.y      = -80;
    this.prevX  = this.x;
    this.prevY  = this.y;
    this.alive  = true;
    this.size   = 52;
    this.color  = "#FF2A5F";
    this.speed  = 80 * (game.protocols?.hyperHostiles ? 1.20 : 1.0);

    this._tier  = game.bossRush
      ? Utils.clamp(game.wave, 1, 4)
      : Math.max(1, Math.floor(game.wave / WaveSystem.BOSS_WAVE_INTERVAL));
    this.archetype = Boss.ARCHETYPES[(this._tier - 1) % Boss.ARCHETYPES.length];
    this.title     = Boss.TITLES[this.archetype];
    const t0    = this._tier - 1;
    this.maxHp  = game.bossRush
      ? (650 + t0 * 380)
      : (650 + t0 * 520 + t0 * t0 * 110);
    if (game.protocols?.titanBosses) this.maxHp *= 2;
    this.hp     = this.maxHp;
    this.damage = 12 + t0 * 4;

    this._phase        = "enter";
    this._phaseTimer   = 0;
    this._targetX      = game.width  / 2;
    this._targetY      = game.height / 2;
    this._dashDx       = 0;
    this._dashDy       = 0;
    this._radialCount  = 0;
    this._flashToggle  = false;
    this._flashTimer   = 0;
    this._lastShot     = 0;
    this._shootInterval = Math.max(0.18, 0.34 - t0 * 0.04);
    this._burstShots    = 0;
    this._burstTarget   = Math.min(18, 6 + t0 * 2);
    this._hitFlash      = 0;
    this._dashHitPlayer = false;

    this._cores = null;
    this._tetherAngle = 0;
    this._tetherGrazeCd = 0;
    this._archWallTimer = 2.0;
    this._szAngle = 0;
    this._szTpTimer = 0;
    this._szTpX = this.x;
    this._szTpY = this.y;
    this._entering = this.archetype !== "sentinel";
    game._bossDamagedThisFight = false;
    game.codex?.recordBossEncounter?.(this.archetype);

    if (this.archetype === "hydra") {
      const coreHp = Math.round(this.maxHp * 0.55);
      this.maxHp = coreHp * 2;
      this.hp = this.maxHp;
      this.size = 38;
      this._cores = [
        { x: game.width * 0.32, y: -60, prevX: game.width * 0.32, prevY: -60, hp: coreHp, maxHp: coreHp, alive: true, _hitFlash: 0, _enraged: false },
        { x: game.width * 0.68, y: -60, prevX: game.width * 0.68, prevY: -60, hp: coreHp, maxHp: coreHp, alive: true, _hitFlash: 0, _enraged: false },
      ];
    }
  }

  get isAlive() {
    if (this._cores) return this._cores.some(c => c.hp > 0);
    return this.hp > 0;
  }

  _hasLineOfSight(player) {
    return Utils.hasLineOfSight(this.game, this.x, this.y, player.x, player.y);
  }

  update(dt, player) {
    this.prevX = this.x;
    this.prevY = this.y;
    if (this._hitFlash > 0) this._hitFlash = Math.max(0, this._hitFlash - dt);

    if (this.archetype === "hydra" && this._cores) {
      this._updateHydra(dt, player);
      return;
    }
    if (this.archetype === "architect") {
      this._updateArchitect(dt, player);
      return;
    }
    if (this.archetype === "signalZero") {
      this._updateSignalZero(dt, player);
      return;
    }

    switch (this._phase) {
      case "enter": {
        const dx = this._targetX - this.x;
        const dy = this._targetY - this.y;
        const d  = Math.hypot(dx, dy);
        if (d < 4) {
          this.x = this._targetX;
          this.y = this._targetY;
          this._startRadial();
        } else {
          const spd = this.speed * 2;
          this.x += (dx / d) * spd * dt;
          this.y += (dy / d) * spd * dt;
        }
        break;
      }

      case "radial": {
        this._phaseTimer += dt;
        const sinceShot = this.game.gameTime - this._lastShot;
        if (sinceShot >= this._shootInterval && this._burstShots < this._burstTarget) {
          this._lastShot = this.game.gameTime;
          this._burstShots++;
          const offset = (this._burstShots / this._burstTarget) * Math.PI * 0.5;
          const t0     = this._tier - 1;
          const cycle  = Math.min(this._radialCount, 4);
          const rings  = Math.min(20, 7 + t0 * 2 + Math.min(this._radialCount, 3));
          const mobileBulletMult = this.game.input?.isMobile ? 0.9 : 1;
          for (let i = 0; i < rings; i++) {
            const ang = (i / rings) * Math.PI * 2 + offset;
            const spd = (165 + t0 * 22 + cycle * 10) * mobileBulletMult;
            const b   = this.game.bulletPool.get();
            b.init(this.x, this.y,
              Math.cos(ang) * spd, Math.sin(ang) * spd,
              6, "#FF2A5F", this.damage, true);
            this.game.bullets.push(b);
            this.game.trailMgr.register(b, b.color);
          }
        }
        if (this._burstShots >= this._burstTarget) {
          this._phase      = "rest";
          this._phaseTimer = 0;
        }
        break;
      }

      case "rest": {
        this._phaseTimer += dt;
        const t0 = this._tier - 1;
        const restDuration = Math.max(1.3, 2.0 - t0 * 0.2);
        const sinceShot = this.game.gameTime - this._lastShot;
        if (sinceShot >= 0.75 && this._phaseTimer < restDuration - 0.2 && this._hasLineOfSight(player)) {
          this._lastShot = this.game.gameTime;
          const shootAngle = Math.atan2(player.y - this.y, player.x - this.x);
          const bSpd = (220 + t0 * 20) * (this.game.input?.isMobile ? 0.9 : 1);
          const minSpread = this._tier === 1 ? 0 : -1;
          const maxSpread = this._tier === 1 ? 0 : 1;
          for (let i = minSpread; i <= maxSpread; i++) {
            const ang = shootAngle + i * 0.18;
            const b   = this.game.bulletPool.get();
            b.init(this.x, this.y,
              Math.cos(ang) * bSpd, Math.sin(ang) * bSpd,
              6, "#F5B82E", this.damage * 0.7, true);
            this.game.bullets.push(b);
            this.game.trailMgr.register(b, b.color);
          }
        }

        if (this._phaseTimer >= restDuration) {
          this._phase      = "telegraph";
          this._phaseTimer = 0;
          this._flashTimer = 0;
          this._flashToggle = false;
          this._dashDx = player.x - this.x;
          this._dashDy = player.y - this.y;
          const dl = Math.hypot(this._dashDx, this._dashDy) || 1;
          this._dashDx /= dl;
          this._dashDy /= dl;
        }
        break;
      }

      case "telegraph": {
        this._phaseTimer += dt;
        this._flashTimer  += dt;
        const flashInterval = this.game._reducedMotion ? 0.32 : 0.12;
        if (this._flashTimer >= flashInterval) {
          this._flashToggle = !this._flashToggle;
          this._flashTimer  = 0;
        }
        if (this._phaseTimer >= 1.2) {
          this._phase      = "dash";
          this._phaseTimer = 0;
          this._flashToggle = false;
          this._dashHitPlayer = false;
        }
        break;
      }

      case "dash": {
        this._phaseTimer += dt;
        const t0 = this._tier - 1;
        const dashSpeed = Math.min(620, 380 + t0 * 55) * (this.game.protocols?.hyperHostiles ? 1.20 : 1.0);
        const nx = this.x + this._dashDx * dashSpeed * dt;
        const ny = this.y + this._dashDy * dashSpeed * dt;

        if (player.alive && !this._dashHitPlayer) {
          const dSq = Utils.distSq(nx, ny, player.x, player.y);
          if (dSq < (this.size + player.hurtboxSize) ** 2) {
            this._dashHitPlayer = true;
            if (player.takeDamage(this.damage * 2)) {
              this.game.triggerDamageFlash(2.0, true);
              this.game.audio.playPlayerHit();
              this.game._vibrate(30);
            }
          }
        }

        this.x = nx;
        this.y = ny;

        const oob = nx < -this.size || nx > this.game.width + this.size ||
                    ny < -this.size || ny > this.game.height + this.size;
        if (oob || this._phaseTimer >= 0.65) {
          if (oob) {
            this.x = Utils.clamp(this.x, this.size, this.game.width  - this.size);
            this.y = Utils.clamp(this.y, this.size, this.game.height - this.size);
          }
          this._radialCount++;
          this._startRadial();
        }
        break;
      }
    }
  }

  _updateHydra(dt, player) {
    const c0 = this._cores[0], c1 = this._cores[1];
    const aliveCount = (c0.alive ? 1 : 0) + (c1.alive ? 1 : 0);
    const enraged = aliveCount === 1;
    const rateMult = enraged ? 1.35 : 1;
    const hyperMult = this.game.protocols?.hyperHostiles ? 1.20 : 1.0;
    const t0 = this._tier - 1;
    if (this._tetherGrazeCd > 0) this._tetherGrazeCd = Math.max(0, this._tetherGrazeCd - dt);

    this._tetherAngle += dt * 0.85 * rateMult * hyperMult;
    const cx = this.game.width * 0.5;
    const cy = this.game.height * 0.5;
    const orbitR = Math.min(this.game.width, this.game.height) * 0.28;

    for (let i = 0; i < 2; i++) {
      const c = this._cores[i];
      if (!c.alive) continue;
      c.prevX = c.x;
      c.prevY = c.y;
      if (c._hitFlash > 0) c._hitFlash = Math.max(0, c._hitFlash - dt);
      if (enraged) c._enraged = true;
      const ang = this._tetherAngle + i * Math.PI;
      const tx = cx + Math.cos(ang) * orbitR;
      const ty = cy + Math.sin(ang) * orbitR * 0.72;
      const spd = 160 * rateMult * hyperMult;
      const dx = tx - c.x, dy = ty - c.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > 4) {
        c.x += (dx / d) * Math.min(d, spd * dt);
        c.y += (dy / d) * Math.min(d, spd * dt);
      }
    }

    const activeCore = c0.alive ? c0 : c1;
    this.x = activeCore.x;
    this.y = activeCore.y;
    this.hp = Math.max(0, c0.hp) + Math.max(0, c1.hp);

    if (this._entering) {
      if (activeCore.y >= 80) this._entering = false;
      else return;
    }

    if (c0.alive && c1.alive && player.alive) {
      const segDx = c1.x - c0.x, segDy = c1.y - c0.y;
      const segLenSq = segDx * segDx + segDy * segDy || 1;
      const u = Utils.clamp(((player.x - c0.x) * segDx + (player.y - c0.y) * segDy) / segLenSq, 0, 1);
      const px = c0.x + u * segDx, py = c0.y + u * segDy;
      const dist = Math.hypot(player.x - px, player.y - py);
      if (player._dashTimer > 0 && dist <= player.size + 18 && this._tetherGrazeCd <= 0) {
        this._tetherGrazeCd = 0.6;
        player.buffs.overcharge = 3.0;
        player.addXP(25);
        this.game._hydraSuperGrazed = true;
        this.game.registerComboEvent?.(3);
        this.game.audio?.playGraze?.();
        this.game.damageNumbers.push(DamageNumber.get(player.x, player.y - player.size - 10, "SUPER GRAZE", false, false, true));
      } else if (dist <= player.hurtboxSize + 6 && player._dashTimer <= 0 && player._invulnTimer <= 0) {
        if (player.takeDamage(this.damage * 1.5)) {
          this.game.triggerDamageFlash(1.6, true);
          this.game.audio.playPlayerHit();
        }
      }
    }

    const interval = (0.7 / rateMult);
    if (this.game.gameTime - this._lastShot >= interval) {
      this._lastShot = this.game.gameTime;
      const bSpd = (215 + t0 * 18) * (this.game.input?.isMobile ? 0.9 : 1);
      for (const c of this._cores) {
        if (!c.alive) continue;
        const ang = Math.atan2(player.y - c.y, player.x - c.x);
        const b = this.game.bulletPool.get();
        b.init(c.x, c.y, Math.cos(ang) * bSpd, Math.sin(ang) * bSpd, 6, c._enraged ? "#F5B82E" : "#FF2A5F", this.damage, true);
        this.game.bullets.push(b);
        this.game.trailMgr.register(b, b.color);
      }
    }
  }

  _updateArchitect(dt, player) {
    const t0 = this._tier - 1;
    const cx = this.game.width * 0.5 + Math.cos(this.game.gameTime * 0.6) * 140;
    const cy = this.game.height * 0.35 + Math.sin(this.game.gameTime * 0.9) * 65;
    const dx = cx - this.x, dy = cy - this.y;
    const d = Math.hypot(dx, dy) || 1;
    const archSpd = 130 * (this.game.protocols?.hyperHostiles ? 1.20 : 1.0);
    if (d > 4) {
      this.x += (dx / d) * Math.min(d, archSpd * dt);
      this.y += (dy / d) * Math.min(d, archSpd * dt);
    }

    if (this._entering) {
      if (this.y >= 80) this._entering = false;
      else return;
    }

    this._archWallTimer -= dt;
    if (this._archWallTimer <= 0) {
      this._archWallTimer = Math.max(2.6, 4.2 - t0 * 0.3);
      if (this.game.walls.length < 18) {
        const ang = this.game.worldRng() * Math.PI * 2;
        const wx = Utils.clamp(player.x + Math.cos(ang) * 140 - 30, 40, this.game.width - 100);
        const wy = Utils.clamp(player.y + Math.sin(ang) * 140 - 9, 40, this.game.height - 80);
        if (Utils.distSq(wx + 30, wy + 9, player.x, player.y) > 110 * 110) {
          this.game.walls.push({ x: wx, y: wy, w: 60, h: 18, hp: 45 + t0 * 15, maxHp: 45 + t0 * 15 });
          this.game._rebuildWallHash();
        }
      }
    }

    const sinceShot = this.game.gameTime - this._lastShot;
    if (sinceShot >= Math.max(0.45, 0.85 - t0 * 0.08)) {
      this._lastShot = this.game.gameTime;
      const baseAng = Math.atan2(player.y - this.y, player.x - this.x);
      const bSpd = (210 + t0 * 20) * (this.game.input?.isMobile ? 0.9 : 1);
      for (let i = -1; i <= 1; i++) {
        const ang = baseAng + i * 0.22;
        const b = this.game.bulletPool.get();
        b.init(this.x, this.y, Math.cos(ang) * bSpd, Math.sin(ang) * bSpd, 6, "#F5B82E", this.damage, true);
        this.game.bullets.push(b);
        this.game.trailMgr.register(b, b.color);
      }
    }
  }

  _updateSignalZero(dt, player) {
    const t0 = this._tier - 1;
    if (this._entering) {
      const tx = this.game.width * 0.5;
      const ty = this.game.height * 0.35;
      const dx = tx - this.x, dy = ty - this.y;
      const d = Math.hypot(dx, dy);
      if (d < 6 || this.y >= 80) {
        this._entering = false;
      } else {
        this.x += (dx / d) * 180 * dt;
        this.y += (dy / d) * 180 * dt;
      }
      return;
    }
    if (this._szTpTimer > 0) {
      this._szTpTimer -= dt;
      if (this._szTpTimer <= 0) {
        this.x = this._szTpX;
        this.y = this._szTpY;
        this.prevX = this.x;
        this.prevY = this.y;
        this.game.scheduleCorruptionZone?.(this.x, this.y);
      }
      return;
    }

    this._phaseTimer += dt;
    this._szAngle += dt * 1.4;
    if (this.game.gameTime - this._lastShot >= 0.16) {
      this._lastShot = this.game.gameTime;
      const arms = 4;
      const bSpd = (195 + t0 * 18) * (this.game.input?.isMobile ? 0.9 : 1);
      for (let i = 0; i < arms; i++) {
        const ang = this._szAngle + (i / arms) * Math.PI * 2;
        const b = this.game.bulletPool.get();
        b.init(this.x, this.y, Math.cos(ang) * bSpd, Math.sin(ang) * bSpd, 6, "#A3E635", this.damage, true);
        this.game.bullets.push(b);
        this.game.trailMgr.register(b, b.color);
      }
    }

    if (this._phaseTimer >= 3.2) {
      this._phaseTimer = 0;
      this._szTpTimer = 0.9;
      this._szTpX = Utils.clamp(120 + this.game.worldRng() * (this.game.width - 240), 80, this.game.width - 80);
      this._szTpY = Utils.clamp(100 + this.game.worldRng() * (this.game.height - 200), 80, this.game.height - 80);
    }
  }

  _startRadial() {
    const t0 = this._tier - 1;
    this._phase        = "radial";
    this._phaseTimer   = 0;
    this._burstShots   = 0;
    this._burstTarget  = Math.min(18, 6 + t0 * 2 + Math.min(this._radialCount, 3));
    this._lastShot     = this.game.gameTime;
  }

  _drawPolygon(ctx, cx, cy, s, sides, rot, drawColor, flashing, shapeOnlyID) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < sides * 2; i++) {
      const r   = i % 2 === 0 ? s : s * 0.48;
      const ang = (i / (sides * 2)) * Math.PI * 2 - Math.PI / 2;
      i === 0 ? ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r)
              : ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.fillStyle   = "rgba(20,24,31,0.85)";
    ctx.fill();
    ctx.strokeStyle = flashing ? "#FFFFFF" : drawColor;
    ctx.lineWidth   = shapeOnlyID ? 5 : (flashing ? 4 : 3.5);
    ctx.stroke();
    if (shapeOnlyID) {
      ctx.lineWidth   = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
    }
    ctx.fillStyle   = flashing ? "#FFFFFF" : drawColor;
    ctx.globalAlpha = flashing ? 0.92 : 0.72;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  draw(ctx, alpha) {
    const t = this.game.gameTime;
    const shapeOnlyID = this.game.accessibility.shapeOnlyID;
    const bossCol = this.game.accessibility.colorblindMode ? "#D55E00" : this.color;

    if (this.archetype === "hydra" && this._cores) {
      const c0 = this._cores[0], c1 = this._cores[1];
      if (c0.alive && c1.alive) {
        const x0 = Utils.lerp(c0.prevX, c0.x, alpha), y0 = Utils.lerp(c0.prevY, c0.y, alpha);
        const x1 = Utils.lerp(c1.prevX, c1.x, alpha), y1 = Utils.lerp(c1.prevY, c1.y, alpha);
        ctx.save();
        ctx.strokeStyle = "rgba(255,42,95,0.35)";
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = bossCol;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < 2; i++) {
        const c = this._cores[i];
        if (!c.alive) continue;
        const cx = Utils.lerp(c.prevX, c.x, alpha);
        const cy = Utils.lerp(c.prevY, c.y, alpha);
        const col = c._enraged ? "#F5B82E" : bossCol;
        const glow = GlowCache.get(col, this.size, this.size * 1.6);
        ctx.drawImage(glow.canvas, cx - glow.half, cy - glow.half);
        this._drawPolygon(ctx, cx, cy, this.size, 6, t * (i === 0 ? 0.9 : -0.9), col, c._hitFlash > 0, shapeOnlyID);
      }
      const rx = Utils.lerp(this.prevX, this.x, alpha);
      const ry = Utils.lerp(this.prevY, this.y, alpha);
      const barW = 180, barH = 10, barX = rx - barW / 2, barY = ry - this.size - 24;
      const hpR = Utils.clamp(this.hp / this.maxHp, 0, 1);
      ctx.fillStyle = "rgba(255,42,95,0.26)"; ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = bossCol; ctx.fillRect(barX, barY, barW * hpR, barH);
      ctx.save();
      ctx.font = `900 16px ${CONFIG.HUD_FONT_DISPLAY}`;
      ctx.fillStyle = bossCol; ctx.textAlign = "center";
      ctx.fillText(this.title, rx, barY - 6);
      ctx.restore();
      return;
    }

    const rx = Utils.lerp(this.prevX, this.x, alpha);
    const ry = Utils.lerp(this.prevY, this.y, alpha);
    const s  = this.size;

    if (this.archetype === "signalZero" && this._szTpTimer > 0) {
      ctx.save();
      ctx.strokeStyle = "#A3E635";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(this._szTpX, this._szTpY, s * (0.4 + 0.6 * (this._szTpTimer / 0.9)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const drawColor = (this._phase === "telegraph" && this._flashToggle) ? "#F5B82E" : bossCol;
    if (this._phase === "telegraph") {
      ctx.save();
      ctx.strokeStyle = this._flashToggle ? "#F5B82E" : "rgba(255,42,95,0.75)";
      ctx.lineWidth   = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + this._dashDx * 260, ry + this._dashDy * 260);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    const glow = GlowCache.get(drawColor, s, s * 1.8);
    ctx.drawImage(glow.canvas, rx - glow.half, ry - glow.half);

    const sides = this.archetype === "architect" ? 4 : this.archetype === "signalZero" ? 5 : 8;
    this._drawPolygon(ctx, rx, ry, s, sides, t * 0.6, drawColor, this._hitFlash > 0, shapeOnlyID);

    const barW = s * 3.5;
    const barH = 10;
    const barX = rx - barW / 2;
    const barY = ry - s - barH - 14;
    const hpR  = Utils.clamp(this.hp / this.maxHp, 0, 1);
    ctx.fillStyle = "rgba(255,42,95,0.26)";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = bossCol;
    ctx.fillRect(barX, barY, barW * hpR, barH);

    ctx.save();
    ctx.font      = `900 16px ${CONFIG.HUD_FONT_DISPLAY}`;
    ctx.fillStyle = bossCol;
    ctx.textAlign = "center";
    ctx.fillText(this.title, rx, barY - 6);
    ctx.restore();
  }
}


// ── InputManager ────────────────────────────────────────────────
class InputManager {
  constructor(game) {
    this._game          = game;
    this.keys           = {};
    this.mouseX         = 0;
    this.mouseY         = 0;
    this.isShooting      = false;
    this._shootBuffer    = false;
    this._selectedWeapon = null;
    this.joystickActive = false;
    this.joystickX      = 0;
    this.joystickY      = 0;
    this._pausePressed      = false;
    this._quitPressed       = false;
    this._weaponPressed     = false;
    this._weaponPrevPressed = false;
    this._dashPressed       = false;

    this._shootSources = { mouse: false, aimTouch: false, keyboard: false, autoFire: false, gamepad: false };

    this.gamepadMoveActive = false;
    this.gamepadMoveX      = 0;
    this.gamepadMoveY      = 0;
    this.gamepadAimActive  = false;
    this.gamepadAimAngle   = 0;
    this._gpConnectedIdx   = -1;
    this._gpPrevDash       = false;
    this._gpPrevLB         = false;
    this._gpPrevRB         = false;
    this._gpPrevStart      = false;
    this._gpPrevA          = false;
    this._gpPrevX          = false;
    this._gpPrevY          = false;
    this._gpPrevB          = false;
    this._gpPrevSelect     = false;
    this._lastRumbleTime   = 0;
    this._rumbleEffectOpts = { startDelay: 0, duration: 100, weakMagnitude: 0.5, strongMagnitude: 0.5 };

    this._mouseMoved    = false;
    this._lastTouchTime = 0;

    // Floating dual-zone stick state (CSS px relative to viewport)
    this._movePointerId = null;
    this.moveOriginX    = 0;
    this.moveOriginY    = 0;
    this.moveCurX       = 0;
    this.moveCurY       = 0;
    this.moveMaxRadius  = 54;

    this._aimPointerId   = null;
    this.aimTouchActive  = false;
    this.aimVectorActive = false;
    this.aimVectorAngle  = 0;
    this.aimDeflection   = 0;
    this.aimOriginX      = 0;
    this.aimOriginY      = 0;
    this.aimCurX         = 0;
    this.aimCurY         = 0;
    this.aimMaxRadius    = 54;

    let savedMode = "auto";
    try {
      if (localStorage.getItem("ks_mobile_control_mode") === "twinstick") savedMode = "twinstick";
    } catch {}
    this.mobileControlMode = savedMode;

    this._isMobile = false;
    if (window.matchMedia) {
      const mq = window.matchMedia("(pointer: coarse)");
      this._isMobile = mq.matches;
      const onMq = e => { this._isMobile = e.matches; };
      mq.addEventListener ? mq.addEventListener("change", onMq) : mq.addListener(onMq);
    } else if ("ontouchstart" in window) {
      this._isMobile = true;
    } else {
      this._isMobile = /Mobi|Android|iPad|iPhone/i.test(navigator.userAgent) || window.innerWidth <= 1024;
    }

    this._bindListeners();
    this.syncMobileModeUI();
  }

  _updateShootState() {
    const s = this._shootSources;
    this.isShooting = s.mouse || s.aimTouch || s.keyboard || s.autoFire || s.gamepad;
  }

  setAutoFire(active) {
    const next = !!active;
    if (this._shootSources.autoFire !== next) {
      this._shootSources.autoFire = next;
      this._updateShootState();
    }
  }

  setMobileControlMode(mode) {
    this.mobileControlMode = mode === "twinstick" ? "twinstick" : "auto";
    try { localStorage.setItem("ks_mobile_control_mode", this.mobileControlMode); } catch {}
    if (this.mobileControlMode === "twinstick") {
      this._shootSources.autoFire = false;
      this._updateShootState();
    }
    this.syncMobileModeUI();
  }

  syncMobileModeUI() {
    const isTwin = this.mobileControlMode === "twinstick";
    const modeBtn = document.getElementById("mobileModeBtn");
    if (modeBtn) {
      modeBtn.textContent = isTwin ? "TWIN" : "AUTO";
      modeBtn.classList.toggle("is-twinstick", isTwin);
      modeBtn.setAttribute("aria-pressed", String(isTwin));
    }
    const opts = document.querySelectorAll("#mobileControlModeOptions .a11y-option");
    opts.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.mobileMode === this.mobileControlMode);
    });
  }

  resetActiveInputs() {
    for (const k in this.keys) this.keys[k] = false;
    this._shootSources.mouse    = false;
    this._shootSources.aimTouch = false;
    this._shootSources.keyboard = false;
    this._shootSources.autoFire = false;
    this._shootSources.gamepad  = false;
    this.isShooting             = false;
    this._shootBuffer           = false;
    this._selectedWeapon        = null;

    this.gamepadMoveActive  = false;
    this.gamepadMoveX       = 0;
    this.gamepadMoveY       = 0;
    this.gamepadAimActive   = false;
    this._weaponPrevPressed = false;

    this._movePointerId  = null;
    this.joystickActive  = false;
    this.joystickX       = 0;
    this.joystickY       = 0;

    this._aimPointerId   = null;
    this.aimTouchActive  = false;
    this.aimVectorActive = false;
    this.aimDeflection   = 0;
    this._dashPressed    = false;
  }

  get isMobile() {
    return this._isMobile;
  }

  _stickMaxRadius() {
    return Utils.clamp(Math.min(window.innerWidth, window.innerHeight) * 0.14, 48, 62);
  }

  _updateMoveStick(clientX, clientY) {
    const maxRadius = this.moveMaxRadius;
    const deadZone  = 0.14;
    let dx = clientX - this.moveOriginX;
    let dy = clientY - this.moveOriginY;
    let dist = Math.hypot(dx, dy);

    // Soft tether: slide origin toward thumb if dragged past 1.35 * maxRadius
    const tetherLimit = maxRadius * 1.35;
    if (dist > tetherLimit && dist > 0) {
      const pull = dist - tetherLimit;
      const nx = dx / dist;
      const ny = dy / dist;
      const sLeft   = this._game?.safeLeft || 0;
      const sTop    = this._game?.safeTop || 0;
      const sBottom = this._game?.safeBottom || 0;
      this.moveOriginX = Utils.clamp(this.moveOriginX + nx * pull, maxRadius + 8 + sLeft, window.innerWidth * 0.5 - 8);
      this.moveOriginY = Utils.clamp(this.moveOriginY + ny * pull, maxRadius + 8 + sTop, window.innerHeight - maxRadius - 8 - sBottom);
      dx = clientX - this.moveOriginX;
      dy = clientY - this.moveOriginY;
      dist = Math.hypot(dx, dy);
    }

    const clampedDist = Math.min(dist, maxRadius);
    this.moveCurX = this.moveOriginX + (dist > 0 ? (dx / dist) * clampedDist : 0);
    this.moveCurY = this.moveOriginY + (dist > 0 ? (dy / dist) * clampedDist : 0);

    const raw = clampedDist / maxRadius;
    const norm = raw <= deadZone ? 0 : Math.pow((raw - deadZone) / (1 - deadZone), 1.35);

    this.joystickX = (dist > 0 ? dx / dist : 0) * norm;
    this.joystickY = (dist > 0 ? dy / dist : 0) * norm;
  }

  _updateAimStick(clientX, clientY) {
    const maxRadius = this.aimMaxRadius;
    const deadZone  = 0.18;
    const dx = clientX - this.aimOriginX;
    const dy = clientY - this.aimOriginY;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, maxRadius);

    this.aimCurX = this.aimOriginX + (dist > 0 ? (dx / dist) * clampedDist : 0);
    this.aimCurY = this.aimOriginY + (dist > 0 ? (dy / dist) * clampedDist : 0);

    const raw = clampedDist / maxRadius;
    this.aimDeflection = raw;

    if (raw > deadZone && dist > 0) {
      this.aimVectorActive = true;
      this.aimVectorAngle  = Math.atan2(dy, dx);
    } else {
      this.aimVectorActive = false;
    }

    const isPlaying = this._game && this._game.fsm.is(GameState.PLAYING);
    const fireThreshold = this.mobileControlMode === "twinstick" ? 0.25 : deadZone;
    const shouldFire = isPlaying && raw > fireThreshold;
    this._shootSources.aimTouch = shouldFire;
    this._updateShootState();
    if (shouldFire) this._shootBuffer = true;
  }

  _bindListeners() {
    const canvas = document.getElementById("gameCanvas");

    window.addEventListener("keydown", e => {
      this.keys[e.key.toLowerCase()] = true;
      if (e.key === "Shift" && this._game && this._game.fsm.is(GameState.PLAYING)) {
        e.preventDefault();
        this._dashPressed = true;
      }
      if ((e.code === "Space" || e.key === " ") &&
          this._game && this._game.fsm.is(GameState.PLAYING)) {
        e.preventDefault();
        if (!this._shootSources.keyboard) {
          this._shootSources.keyboard = true;
          this._updateShootState();
          this._shootBuffer = true;
        }
      }
    });
    window.addEventListener("keyup", e => {
      this.keys[e.key.toLowerCase()] = false;
      if (e.code === "Space" || e.key === " ") {
        this._shootSources.keyboard = false;
        this._updateShootState();
      }
    });

    window.addEventListener("blur", () => this.resetActiveInputs());

    window.addEventListener("mousemove", e => {
      if (performance.now() - this._lastTouchTime < 800) return;
      if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
      const rect  = canvas.getBoundingClientRect();
      const ws    = (this._game && this._game.worldScale) || 1;
      this.mouseX = (e.clientX - rect.left) / ws;
      this.mouseY = (e.clientY - rect.top) / ws;
      this._mouseMoved = true;
      this.gamepadAimActive = false;
    });
    canvas.addEventListener("contextmenu", e => e.preventDefault());
    window.addEventListener("mousedown", e => {
      if (e.target !== canvas) return;
      if (performance.now() - this._lastTouchTime < 800) return;
      if (e.button === 2) {
        if (this._game && this._game.fsm.is(GameState.PLAYING)) {
          e.preventDefault();
          this._dashPressed = true;
        }
        return;
      }
      if (e.button !== 0) return;
      this._shootSources.mouse = true;
      this._updateShootState();
      this._shootBuffer = true;
    });
    window.addEventListener("mouseup", e => {
      if (e.button !== 0) return;
      this._shootSources.mouse = false;
      this._updateShootState();
    });

    // ── Dual-Zone Floating Sticks (Pointer Events) ───────────────────────────
    canvas.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse") return;
      this._lastTouchTime = performance.now();
      if (!this._game || (this._game.fsm.isNot(GameState.PLAYING) && this._game.fsm.isNot(GameState.WAVE_TRANSITION))) return;
      e.preventDefault();

      const maxR    = this._stickMaxRadius();
      const halfW   = window.innerWidth * 0.5;
      const sLeft   = this._game?.safeLeft || 0;
      const sRight  = this._game?.safeRight || 0;
      const sTop    = this._game?.safeTop || 0;
      const sBottom = this._game?.safeBottom || 0;

      if (e.clientX < halfW && this._movePointerId === null) {
        this._movePointerId = e.pointerId;
        this.moveMaxRadius  = maxR;
        this.moveOriginX    = Utils.clamp(e.clientX, maxR + 8 + sLeft, halfW - 8);
        this.moveOriginY    = Utils.clamp(e.clientY, maxR + 8 + sTop, window.innerHeight - maxR - 8 - sBottom);
        this.joystickActive = true;
        this._updateMoveStick(e.clientX, e.clientY);
      } else if (e.clientX >= halfW && this._aimPointerId === null) {
        this._aimPointerId   = e.pointerId;
        this.aimMaxRadius    = maxR;
        this.aimOriginX      = Utils.clamp(e.clientX, halfW + 8, window.innerWidth - maxR - 8 - sRight);
        this.aimOriginY      = Utils.clamp(e.clientY, maxR + 8 + sTop, window.innerHeight - maxR - 8 - sBottom);
        this.aimTouchActive  = true;
        this._updateAimStick(e.clientX, e.clientY);
      }
    });

    window.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse") return;
      this._lastTouchTime = performance.now();
      if (e.pointerId === this._movePointerId) {
        this._updateMoveStick(e.clientX, e.clientY);
      } else if (e.pointerId === this._aimPointerId) {
        this._updateAimStick(e.clientX, e.clientY);
      }
    });

    const releasePointer = e => {
      if (e.pointerType === "mouse") return;
      this._lastTouchTime = performance.now();
      if (e.pointerId === this._movePointerId) {
        this._movePointerId = null;
        this.joystickActive = false;
        this.joystickX      = 0;
        this.joystickY      = 0;
      }
      if (e.pointerId === this._aimPointerId) {
        this._aimPointerId   = null;
        this.aimTouchActive  = false;
        this.aimVectorActive = false;
        this.aimDeflection   = 0;
        this._shootSources.aimTouch = false;
        this._updateShootState();
      }
    };

    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", releasePointer);

    window.addEventListener("gamepadconnected", e => {
      this._gpConnectedIdx = e.gamepad.index;
      this._game?.ui?._showQuitToast?.("CONTROLLER LINKED");
    });
    window.addEventListener("gamepaddisconnected", e => {
      if (e.gamepad.index === this._gpConnectedIdx) this._gpConnectedIdx = -1;
      this._shootSources.gamepad = false;
      this.gamepadMoveActive = false;
      this.gamepadMoveX = 0;
      this.gamepadMoveY = 0;
      this.gamepadAimActive = false;
      this._updateShootState();
      this._game?.ui?._showQuitToast?.("CONTROLLER DISCONNECTED");
    });

    const bindMobileHUDButton = (el, onActivate) => {
      if (!el) return;
      let lastTouchActivate = 0;
      el.addEventListener("touchstart", e => { e.stopPropagation(); }, { passive: false });
      el.addEventListener("pointerdown", e => {
        e.stopPropagation();
        if (e.pointerType !== "mouse") {
          e.preventDefault();
          this._lastTouchTime = performance.now();
          lastTouchActivate = this._lastTouchTime;
          onActivate();
        }
      });
      el.addEventListener("click", e => {
        e.stopPropagation();
        if (performance.now() - lastTouchActivate < 450) return;
        onActivate();
      });
    };

    bindMobileHUDButton(document.getElementById("pauseBtn"), () => { this._pausePressed = true; });
    bindMobileHUDButton(document.getElementById("quitBtn"), () => { this._quitPressed = true; });
    bindMobileHUDButton(document.getElementById("weaponBtn"), () => { this._weaponPressed = true; });
    bindMobileHUDButton(document.getElementById("dashBtn"), () => { this._dashPressed = true; });
    bindMobileHUDButton(document.getElementById("mobileModeBtn"), () => {
      const next = this.mobileControlMode === "auto" ? "twinstick" : "auto";
      this.setMobileControlMode(next);
    });

    const weaponBtnPC = document.getElementById("weaponBtnPC");
    if (weaponBtnPC) {
      weaponBtnPC.addEventListener("click", e => {
        e.stopPropagation();
        const slot = e.target.closest?.(".wr-slot");
        if (slot && slot.dataset.slot) {
          this._selectedWeapon = slot.dataset.slot;
        } else {
          this._weaponPressed = true;
        }
      });
    }
  }

  _getActiveGamepad() {
    if (typeof navigator === "undefined" || !navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    if (!pads) return null;
    if (this._gpConnectedIdx >= 0 && pads[this._gpConnectedIdx]?.connected) {
      return pads[this._gpConnectedIdx];
    }
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        this._gpConnectedIdx = i;
        return pads[i];
      }
    }
    return null;
  }

  pollGamepad() {
    const gp = this._getActiveGamepad();
    if (!gp) {
      if (this.gamepadMoveActive || this.gamepadAimActive || this._shootSources.gamepad) {
        this.gamepadMoveActive = false;
        this.gamepadMoveX = 0;
        this.gamepadMoveY = 0;
        this.gamepadAimActive = false;
        this._shootSources.gamepad = false;
        this._updateShootState();
      }
      return;
    }

    const axes = gp.axes || [];
    const btns = gp.buttons || [];

    // Left stick: movement (deadzone 0.18, smooth curve)
    const lx = axes[0] || 0;
    const ly = axes[1] || 0;
    const lRaw = Math.hypot(lx, ly);
    if (lRaw > 0.18) {
      const mag = Math.min(1, Math.pow((lRaw - 0.18) / (1 - 0.18), 1.35));
      this.gamepadMoveActive = true;
      this.gamepadMoveX = (lx / lRaw) * mag;
      this.gamepadMoveY = (ly / lRaw) * mag;
    } else {
      this.gamepadMoveActive = false;
      this.gamepadMoveX = 0;
      this.gamepadMoveY = 0;
    }

    // Right stick: aim override (deadzone 0.20)
    const rx = axes[2] || 0;
    const ry = axes[3] || 0;
    if (Math.hypot(rx, ry) > 0.20) {
      this.gamepadAimActive = true;
      this.gamepadAimAngle = Math.atan2(ry, rx);
    }

    const rtHeld = !!(btns[7] && (btns[7].value > 0.25 || btns[7].pressed));
    if (this._shootSources.gamepad !== rtHeld) {
      this._shootSources.gamepad = rtHeld;
      this._updateShootState();
    }

    const aDown      = !!(btns[0]?.pressed);
    const bDown      = !!(btns[1]?.pressed);
    const xDown      = !!(btns[2]?.pressed);
    const yDown      = !!(btns[3]?.pressed);
    const lbDown     = !!(btns[4]?.pressed);
    const rbDown     = !!(btns[5]?.pressed);
    const ltDown     = !!(btns[6] && (btns[6].value > 0.25 || btns[6].pressed));
    const selectDown = !!(btns[8]?.pressed);
    const startDown  = !!(btns[9]?.pressed);

    const dashDown = ltDown || aDown;
    const state = this._game?.fsm?.state;

    if (startDown && !this._gpPrevStart) this._pausePressed = true;

    if (state === GameState.PLAYING) {
      if (dashDown && !this._gpPrevDash) this._dashPressed = true;
      if (lbDown && !this._gpPrevLB)     this._weaponPrevPressed = true;
      if (rbDown && !this._gpPrevRB)     this._weaponPressed = true;
    } else if (state === GameState.LEVEL_UP) {
      const clickCard = idx => {
        const asc = document.getElementById("ascensionScreen");
        const activeGrid = (asc && !asc.classList.contains("hidden"))
          ? asc.querySelectorAll("button")
          : document.querySelectorAll("#draftGrid button");
        activeGrid[idx]?.click();
      };
      if (xDown && !this._gpPrevX) clickCard(0);
      else if (yDown && !this._gpPrevY) clickCard(1);
      else if (bDown && !this._gpPrevB) clickCard(2);
      if (selectDown && !this._gpPrevSelect) document.getElementById("rerollDraftBtn")?.click();
    } else if (state === GameState.GAME_OVER) {
      if (aDown && !this._gpPrevA) document.getElementById("restartBtn")?.click();
    }

    this._gpPrevDash   = dashDown;
    this._gpPrevA      = aDown;
    this._gpPrevB      = bDown;
    this._gpPrevX      = xDown;
    this._gpPrevY      = yDown;
    this._gpPrevLB     = lbDown;
    this._gpPrevRB     = rbDown;
    this._gpPrevSelect = selectDown;
    this._gpPrevStart  = startDown;
  }

  rumble(durationMs = 100, weakMag = 0.5, strongMag = 0.5) {
    const gp = this._getActiveGamepad();
    if (!gp || !gp.vibrationActuator?.playEffect) return;
    const shakeScale = this._game?.accessibility?.shakeIntensity ?? 1;
    if (shakeScale <= 0) return;
    const now = performance.now();
    if (now - this._lastRumbleTime < 100) return;
    this._lastRumbleTime = now;

    const rm = this._game?._reducedMotion ? 0.35 : 1;
    const scale = Utils.clamp(shakeScale * rm, 0, 1.5);
    const opts = this._rumbleEffectOpts;
    opts.duration = Math.max(20, Math.min(400, durationMs));
    opts.weakMagnitude = Utils.clamp(weakMag * scale, 0, 1);
    opts.strongMagnitude = Utils.clamp(strongMag * scale, 0, 1);
    try {
      gp.vibrationActuator.playEffect("dual-rumble", opts);
    } catch { }
  }
}


// =============================================================================
// SECTION 12 — UI MANAGER
// =============================================================================
class UIManager {
  constructor(game) {
    this.game = game;

    try {
      const parsedScores = JSON.parse(localStorage.getItem("ks_scores") || "[]");
      this._scores = Array.isArray(parsedScores) ? parsedScores : [];
    } catch {
      this._scores = [];
    }

    this._el = {
      startScreen:      document.getElementById("startScreen"),
      levelUp:          document.getElementById("levelUpScreen"),
      ascension:        document.getElementById("ascensionScreen"),
      gameOverActions:  document.getElementById("gameOverActions"),
      mobileUI:         document.getElementById("mobileControls"),
      leaderboard:      document.getElementById("localLeaderboard"),
      coinShop:         document.getElementById("coinShop"),
      instructions:     document.getElementById("instructionsScreen"),
      accessibility:    document.getElementById("accessibilityScreen"),
      leaderboardScreen: document.getElementById("leaderboardScreen"),
      upgradesScreen:   document.getElementById("upgradesScreen"),
      protocolScreen:   document.getElementById("protocolScreen"),
      codexScreen:      document.getElementById("codexScreen"),
      weaponBtnPC:      document.getElementById("weaponBtnPC"),
      quitBtn:          document.getElementById("quitBtn"),
    };

    this._pendingAscension = null;
    this.game.events.on("player:levelup", ({ ascension }) => {
      this.game.audio.playLevelUp(ascension);
      if (ascension) this.showAscensionChoice();
      else           this.showLevelUp();
    });

    this._bindUI();
    this._renderHangar();
    this._renderProtocols();
    this._codexTab = "bestiary";
    this._renderCodex();
    this._renderLeaderboard();
    this._renderCoinShop();
    this._renderDailyHistory();
    this._applyTextScale();

    const dailyDateLabel = document.getElementById("dailyDateLabel");
    if (dailyDateLabel) dailyDateLabel.textContent = Utils.todayUTCString().slice(5);
  }

  showScreen(state, opts = {}) {
    const el     = this._el;
    const mobile = this._shouldShowMobileUI();
    this._closeAllOverlays();

    const v = {
      startScreen:     false,
      weaponBtnPCShown: false,
      weaponBtnPCEnabled: true,
      quitBtn:         false,
      gameOverActions: false,
      levelUp:         false,
      ascension:       false,
      mobileActive:    false,
      mobileDimmed:    false, 
      mobileGameOver:  false, 
    };

    switch (state) {
      case GameState.MENU:
        v.startScreen = true;
        break;

      case GameState.PLAYING:
        v.mobileActive      = mobile;
        v.weaponBtnPCShown  = true;
        break;

      case GameState.PAUSED:
        v.mobileActive       = mobile;
        v.mobileDimmed       = true;
        v.weaponBtnPCShown   = true;
        v.weaponBtnPCEnabled = false;
        v.quitBtn            = true;
        break;

      case GameState.WAVE_TRANSITION:
        v.mobileActive     = mobile;
        v.weaponBtnPCShown = true;
        break;

      case GameState.LEVEL_UP:
        v.mobileActive       = mobile;
        v.mobileDimmed       = true;
        v.weaponBtnPCShown   = true;
        v.weaponBtnPCEnabled = false;
        v.levelUp    = opts.panel !== "ascension";
        v.ascension  = opts.panel === "ascension";
        break;

      case GameState.GAME_OVER:
        v.gameOverActions = true;
        v.mobileActive     = mobile;
        v.mobileGameOver   = true;
        break;
    }

    el.startScreen?.classList.toggle("hidden", !v.startScreen);
    el.gameOverActions?.classList.toggle("hidden", !v.gameOverActions);
    el.levelUp?.classList.toggle("hidden", !v.levelUp);
    el.ascension?.classList.toggle("hidden", !v.ascension);
    el.quitBtn?.classList.toggle("hidden", !v.quitBtn);

    if (v.levelUp)   this._focusFirstIn(el.levelUp);
    if (v.ascension) this._focusFirstIn(el.ascension);
    if (v.gameOverActions) this._focusFirstIn(el.gameOverActions);

    el.weaponBtnPC?.classList.toggle("hidden", !v.weaponBtnPCShown);
    el.weaponBtnPC?.classList.toggle("is-disabled", v.weaponBtnPCShown && !v.weaponBtnPCEnabled);

    el.mobileUI?.classList.toggle("mobile-ui--active", v.mobileActive);
    el.mobileUI?.classList.toggle("paused", v.mobileDimmed);
    el.mobileUI?.classList.toggle("game-over", v.mobileGameOver);
    el.mobileUI?.setAttribute("aria-hidden", String(!v.mobileActive));

    this._currentScreenState = state;
  }
  _applyTextScale() {
    document.documentElement.style.setProperty("--text-scale", this.game.accessibility.textScale);
  }

  _closeAllOverlays() {
    const el = this._el;
    el.instructions?.classList.add("hidden");
    el.accessibility?.classList.add("hidden");
    el.leaderboardScreen?.classList.add("hidden");
    el.upgradesScreen?.classList.add("hidden");
    el.protocolScreen?.classList.add("hidden");
    el.codexScreen?.classList.add("hidden");
  }

  _bindUI() {
    const muteBtn = document.getElementById("muteBtn");
    if (muteBtn) {
      const updateMuteIcon = () => {
        const muted = this.game.audio.muted;
        muteBtn.classList.toggle("is-muted", muted);
        muteBtn.setAttribute("aria-pressed", String(muted));
        const svg = muteBtn.querySelector("svg");
        if (svg) {
          svg.innerHTML = muted
            ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`
            : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>`;
        }
      };
      updateMuteIcon();
      muteBtn.addEventListener("click", () => {
        this.game.audio.toggleMute();
        updateMuteIcon();
      });
    }

    const howToBtn     = document.getElementById("howToPlayBtn");
    const instrPanel   = this._el.instructions;
    const instrClose   = document.getElementById("instructionsCloseBtn");
    const instrDesktop = document.getElementById("howtoControlsDesktop");
    const instrMobile  = document.getElementById("howtoControlsMobile");

    const openInstructions = () => {
      if (!instrPanel) return;
      this._closeAllOverlays();
      const mobile = this._shouldShowMobileUI();
      instrDesktop?.classList.toggle("hidden", mobile);
      instrMobile?.classList.toggle("hidden", !mobile);
      instrPanel.classList.remove("hidden");
      this._focusFirstIn(instrPanel);
    };

    const closeInstructions = () => {
      instrPanel?.classList.add("hidden");
      howToBtn?.focus();
    };

    if (howToBtn) howToBtn.addEventListener("click", openInstructions);
    if (instrClose) instrClose.addEventListener("click", closeInstructions);

    if (instrPanel) {
      instrPanel.addEventListener("click", e => {
        if (e.target === instrPanel) closeInstructions();
      });
    }

    window.addEventListener("keydown", e => {
      if (!instrPanel || instrPanel.classList.contains("hidden")) return;
      if (e.key === "Escape") closeInstructions();
      else this._trapFocus(e, instrPanel);
    });

    // ═══════════════════════════════════════════════════════════════════
    // ACCESSIBILITY — QA CHECKLIST 
    // ═══════════════════════════════════════════════════════════════════
    const a11yBtn      = document.getElementById("accessibilityBtn");
    const a11yPanel    = document.getElementById("accessibilityScreen");
    const a11yClose    = document.getElementById("accessibilityCloseBtn");
    const shakeSlider  = document.getElementById("shakeIntensitySlider");
    const shakeValue   = document.getElementById("shakeIntensityValue");
    const textOptions  = document.querySelectorAll("#textSizeOptions .a11y-option");
    const shapeToggle  = document.getElementById("shapeOnlyToggle");
    const colorblindToggle = document.getElementById("colorblindToggle");
    const mobileModeOptions = document.querySelectorAll("#mobileControlModeOptions .a11y-option");
    const musicToggle = document.getElementById("musicToggle");
    const musicVolSlider = document.getElementById("musicVolumeSlider");
    const musicVolValue  = document.getElementById("musicVolumeValue");

    const refreshA11yControls = () => {
      const a = this.game.accessibility;
      this.game.input?.syncMobileModeUI();
      if (shakeSlider) shakeSlider.value = Math.round(a.shakeIntensity * 100);
      if (shakeValue)  shakeValue.textContent = `${Math.round(a.shakeIntensity * 100)}%`;
      textOptions.forEach(btn => {
        btn.classList.toggle("active", parseFloat(btn.dataset.scale) === a.textScale);
      });
      if (shapeToggle) shapeToggle.checked = a.shapeOnlyID;
      if (colorblindToggle) colorblindToggle.checked = a.colorblindMode;
      if (musicToggle) musicToggle.checked = this.game.audio.musicEnabled;
      if (musicVolSlider) musicVolSlider.value = Math.round(this.game.audio.musicVolume * 100);
      if (musicVolValue)  musicVolValue.textContent = `${Math.round(this.game.audio.musicVolume * 100)}%`;
    };

    const openA11y = () => {
      this._closeAllOverlays();
      refreshA11yControls();
      a11yPanel?.classList.remove("hidden");
      this._focusFirstIn(a11yPanel);
    };
    const closeA11y = () => {
      a11yPanel?.classList.add("hidden");
      a11yBtn?.focus();
    };

    if (a11yBtn)   a11yBtn.addEventListener("click", openA11y);
    if (a11yClose) a11yClose.addEventListener("click", closeA11y);
    if (a11yPanel) {
      a11yPanel.addEventListener("click", e => { if (e.target === a11yPanel) closeA11y(); });
    }
    window.addEventListener("keydown", e => {
      if (!a11yPanel || a11yPanel.classList.contains("hidden")) return;
      if (e.key === "Escape") closeA11y();
      else this._trapFocus(e, a11yPanel);
    });

    // ═══════════════════════════════════════════════════════════════════
    // LEADERBOARD / UPGRADES — button-gated modals, same pattern
    // as the how-to-play / accessibility panels above.
    // ═══════════════════════════════════════════════════════════════════
    const leaderboardBtn   = document.getElementById("leaderboardBtn");
    const leaderboardPanel = this._el.leaderboardScreen;
    const leaderboardClose = document.getElementById("leaderboardCloseBtn");

    const openLeaderboard = () => {
      if (!leaderboardPanel) return;
      this._closeAllOverlays();
      this._renderLeaderboard();
      leaderboardPanel.classList.remove("hidden");
      this._focusFirstIn(leaderboardPanel);
    };
    const closeLeaderboard = () => {
      leaderboardPanel?.classList.add("hidden");
      leaderboardBtn?.focus();
    };

    if (leaderboardBtn)   leaderboardBtn.addEventListener("click", openLeaderboard);
    if (leaderboardClose) leaderboardClose.addEventListener("click", closeLeaderboard);
    if (leaderboardPanel) {
      leaderboardPanel.addEventListener("click", e => {
        if (e.target === leaderboardPanel) closeLeaderboard();
      });
    }
    window.addEventListener("keydown", e => {
      if (!leaderboardPanel || leaderboardPanel.classList.contains("hidden")) return;
      if (e.key === "Escape") closeLeaderboard();
      else this._trapFocus(e, leaderboardPanel);
    });

    const upgradesBtn   = document.getElementById("upgradesBtn");
    const upgradesPanel = this._el.upgradesScreen;
    const upgradesClose = document.getElementById("upgradesCloseBtn");

    const openUpgrades = () => {
      if (!upgradesPanel) return;
      this._closeAllOverlays();
      this._renderCoinShop();
      upgradesPanel.classList.remove("hidden");
      this._focusFirstIn(upgradesPanel);
    };
    const closeUpgrades = () => {
      upgradesPanel?.classList.add("hidden");
      upgradesBtn?.focus();
    };

    if (upgradesBtn)   upgradesBtn.addEventListener("click", openUpgrades);
    if (upgradesClose) upgradesClose.addEventListener("click", closeUpgrades);
    if (upgradesPanel) {
      upgradesPanel.addEventListener("click", e => {
        if (e.target === upgradesPanel) closeUpgrades();
      });
    }
    window.addEventListener("keydown", e => {
      if (!upgradesPanel || upgradesPanel.classList.contains("hidden")) return;
      if (e.key === "Escape") closeUpgrades();
      else this._trapFocus(e, upgradesPanel);
    });

    const protocolBtn   = document.getElementById("protocolBtn");
    const protocolPanel = this._el.protocolScreen;
    const protocolClose = document.getElementById("protocolCloseBtn");

    const openProtocols = () => {
      if (!protocolPanel) return;
      this._closeAllOverlays();
      this._renderProtocols();
      protocolPanel.classList.remove("hidden");
      this._focusFirstIn(protocolPanel);
    };
    const closeProtocols = () => {
      protocolPanel?.classList.add("hidden");
      protocolBtn?.focus();
    };

    if (protocolBtn)   protocolBtn.addEventListener("click", openProtocols);
    if (protocolClose) protocolClose.addEventListener("click", closeProtocols);
    if (protocolPanel) {
      protocolPanel.addEventListener("click", e => {
        if (e.target === protocolPanel) closeProtocols();
      });
    }
    window.addEventListener("keydown", e => {
      if (!protocolPanel || protocolPanel.classList.contains("hidden")) return;
      if (e.key === "Escape") closeProtocols();
      else this._trapFocus(e, protocolPanel);
    });

    const dailyToggleEl    = document.getElementById("dailyModeToggle");
    const bossRushToggleEl = document.getElementById("bossRushToggle");
    if (dailyToggleEl) {
      dailyToggleEl.addEventListener("change", () => {
        if (dailyToggleEl.checked && bossRushToggleEl) bossRushToggleEl.checked = false;
        this._renderProtocols();
      });
    }
    if (bossRushToggleEl) {
      bossRushToggleEl.addEventListener("change", () => {
        if (bossRushToggleEl.checked && dailyToggleEl) dailyToggleEl.checked = false;
        this._renderProtocols();
      });
    }

    const codexBtn   = document.getElementById("codexBtn");
    const codexPanel = this._el.codexScreen;
    const codexClose = document.getElementById("codexCloseBtn");
    const tabBest    = document.getElementById("codexTabBestiary");
    const tabMedals  = document.getElementById("codexTabMedals");

    const openCodex = () => {
      if (!codexPanel) return;
      this._closeAllOverlays();
      this._renderCodex();
      codexPanel.classList.remove("hidden");
      this._focusFirstIn(codexPanel);
    };
    const closeCodex = () => {
      codexPanel?.classList.add("hidden");
      codexBtn?.focus();
    };

    if (codexBtn)   codexBtn.addEventListener("click", openCodex);
    if (codexClose) codexClose.addEventListener("click", closeCodex);
    if (codexPanel) {
      codexPanel.addEventListener("click", e => {
        if (e.target === codexPanel) closeCodex();
      });
    }
    window.addEventListener("keydown", e => {
      if (!codexPanel || codexPanel.classList.contains("hidden")) return;
      if (e.key === "Escape") closeCodex();
      else this._trapFocus(e, codexPanel);
    });
    if (tabBest) {
      tabBest.addEventListener("click", () => {
        this._codexTab = "bestiary";
        this._renderCodex();
      });
    }
    if (tabMedals) {
      tabMedals.addEventListener("click", () => {
        this._codexTab = "medals";
        this._renderCodex();
      });
    }

    if (shakeSlider) {
      shakeSlider.addEventListener("input", () => {
        this.game.accessibility.shakeIntensity = Utils.clamp(parseInt(shakeSlider.value, 10) / 100, 0, 1);
        if (shakeValue) shakeValue.textContent = `${shakeSlider.value}%`;
        this.game._saveAccessibility();
      });
    }

    textOptions.forEach(btn => {
      btn.addEventListener("click", () => {
        this.game.accessibility.textScale = parseFloat(btn.dataset.scale);
        textOptions.forEach(b => b.classList.toggle("active", b === btn));
        this._applyTextScale();
        this.game._saveAccessibility();
      });
    });

    if (shapeToggle) {
      shapeToggle.addEventListener("change", () => {
        this.game.accessibility.shapeOnlyID = shapeToggle.checked;
        this.game._saveAccessibility();
      });
    }

    if (colorblindToggle) {
      colorblindToggle.addEventListener("change", () => {
        this.game.accessibility.colorblindMode = colorblindToggle.checked;
        this.game._saveAccessibility();
      });
    }

    mobileModeOptions.forEach(btn => {
      btn.addEventListener("click", () => {
        this.game.input?.setMobileControlMode(btn.dataset.mobileMode);
      });
    });

    if (musicToggle) {
      musicToggle.addEventListener("change", () => {
        this.game.audio.setMusicEnabled(musicToggle.checked);
      });
    }
    if (musicVolSlider) {
      musicVolSlider.addEventListener("input", () => {
        const v = parseInt(musicVolSlider.value, 10) / 100;
        this.game.audio.setMusicVolume(v);
        if (musicVolValue) musicVolValue.textContent = `${musicVolSlider.value}%`;
      });
    }

    window.addEventListener("keydown", e => {
      if (e.key !== "Tab") return;
      const el = this._el;
      let container = null;
      if (this._currentScreenState === GameState.LEVEL_UP) {
        container = (el.ascension && !el.ascension.classList.contains("hidden")) ? el.ascension : el.levelUp;
      } else if (this._currentScreenState === GameState.GAME_OVER) {
        container = el.gameOverActions;
      }
      if (container && !container.classList.contains("hidden")) this._trapFocus(e, container);
    });

    // Fast-pick Level-Up / Ascension cards via number keys 1-8
    window.addEventListener("keydown", e => {
      if (this.game.fsm.isNot(GameState.LEVEL_UP)) return;
      const el = this._el;
      if ((e.key === "r" || e.key === "R") && el.levelUp && !el.levelUp.classList.contains("hidden")) {
        const rerollBtn = document.getElementById("rerollDraftBtn");
        if (rerollBtn && !rerollBtn.disabled) {
          e.preventDefault();
          rerollBtn.click();
        }
        return;
      }
      const num = parseInt(e.key, 10);
      if (!(num >= 1 && num <= 8)) return;
      const container = (el.ascension && !el.ascension.classList.contains("hidden")) ? el.ascension
        : (el.levelUp && !el.levelUp.classList.contains("hidden")) ? el.levelUp : null;
      if (!container) return;
      const btns = container.querySelectorAll(".btn--upgrade");
      const target = btns[num - 1];
      if (target && !target.disabled) {
        e.preventDefault();
        target.click();
      }
    });

    const rerollBtn = document.getElementById("rerollDraftBtn");
    if (rerollBtn) {
      rerollBtn.addEventListener("click", () => {
        const p = this.game.player;
        if (!p || p.rerollsLeft <= 0) return;
        p.rerollsLeft--;
        this._populateLevelUpGrid();
        this._focusFirstIn(this._el.levelUp);
      });
    }

    const nicknameInput = document.getElementById("nicknameInput");
    if (nicknameInput) {
      try {
        const savedNick = localStorage.getItem("ks_nickname") || "";
        if (savedNick && savedNick !== "Ghost") nicknameInput.value = savedNick;
      } catch {}
      nicknameInput.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          document.getElementById("startBtn")?.click();
        }
      });
    }

    const startBtn = document.getElementById("startBtn");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        const raw  = nicknameInput ? nicknameInput.value.trim() : "";
        const name = raw.length > 0 ? raw : "Ghost";
        try { localStorage.setItem("ks_nickname", name); } catch {  }
        if (this._shouldShowMobileUI()) attemptLandscapeLock();
        const dailyToggle    = document.getElementById("dailyModeToggle");
        const bossRushToggle = document.getElementById("bossRushToggle");
        this.game.start({
          daily: !!dailyToggle?.checked,
          bossRush: !!bossRushToggle?.checked && !dailyToggle?.checked,
        });
      });
    }

    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        if (this._shouldShowMobileUI()) attemptLandscapeLock();
        this.game.start();
      });
    }

    const menuBtn = document.getElementById("menuBtn");
    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        this._renderLeaderboard();
        this._renderCoinShop();
        cancelAnimationFrame(this.game._rafId);
        this.game.fsm.transition(GameState.MENU);
      });
    }

    const copyResultBtn = document.getElementById("copyResultBtn");
    if (copyResultBtn) {
      copyResultBtn.addEventListener("click", () => {
        const r = this._lastDailyResult;
        if (!r || !navigator.clipboard?.writeText) return;
        const mins = Math.floor(r.time / 60);
        const secs = Math.round(r.time % 60).toString().padStart(2, "0");
        const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${Math.round(r.time)}s`;
        const text = `KritikShoot Daily ${r.date}\n`
          + `\u{1F30A} Wave ${r.wave}  \u{1F480} ${r.kills} kills  \u23F1 ${timeStr}  \u{1F52B} ${r.weaponLabel}`
          + (r.isNewBest ? "  \u2728 New best!" : "");
        navigator.clipboard.writeText(text)
          .then(() => this._showQuitToast("Result copied to clipboard!"))
          .catch(() => {});
      });
    }

    const challengeLinkBtn = document.getElementById("challengeLinkBtn");
    if (challengeLinkBtn) {
      challengeLinkBtn.addEventListener("click", () => {
        const g = this.game;
        const r = this._lastDailyResult;
        if (!r || !navigator.clipboard?.writeText) return;
        let nick = "Ghost";
        try { nick = localStorage.getItem("ks_nickname") || "Ghost"; } catch {}
        const encoded = Utils.encodeChallengePayload({
          d: r.date,
          n: nick,
          w: r.wave,
          t: r.time,
          s: g.ghostRecording?.samples || [],
        });
        if (!encoded) return;
        const url = `${window.location.origin}${window.location.pathname}#challenge=${encoded}`;
        navigator.clipboard.writeText(url)
          .then(() => this._showQuitToast("Challenge link copied!"))
          .catch(() => {});
      });
    }

    // Instant hotkeys: R on GAME_OVER -> Redeploy; Enter on MENU -> Deploy (when no modal open)
    window.addEventListener("keydown", e => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const state = this.game.fsm.state;
      if (state === GameState.GAME_OVER && (e.key === "r" || e.key === "R")) {
        e.preventDefault();
        document.getElementById("restartBtn")?.click();
      } else if (state === GameState.MENU && e.key === "Enter") {
        const anyModalOpen = ["leaderboardScreen", "upgradesScreen", "instructionsScreen", "accessibilityScreen", "protocolScreen", "codexScreen"]
          .some(id => {
            const el = document.getElementById(id);
            return el && !el.classList.contains("hidden");
          });
        if (!anyModalOpen && tag !== "BUTTON") {
          e.preventDefault();
          document.getElementById("startBtn")?.click();
        }
      }
    });

    document.querySelectorAll(".btn--upgrade").forEach(btn => {
      btn.addEventListener("click", e => {
        const type = e.currentTarget.dataset.type;
        if (!this.game.player.applyUpgrade(type)) return;
        this.game.fsm.transition(GameState.PLAYING);
        this.game.lastTime = performance.now();
      });
    });
  }

  _shouldShowMobileUI() {
    return this.game.input.isMobile;
  }

  clearPendingAscension() { this._pendingAscension = null; }
  _trapFocus(e, container) {
    if (e.key !== "Tab" || !container) return;
    const focusables = Array.from(container.querySelectorAll(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
    )).filter(el => el.offsetParent !== null && !el.disabled);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last  = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  _focusFirstIn(container) {
    if (!container) return;
    requestAnimationFrame(() => {
      const target = container.querySelector("button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
      if (target) target.focus();
    });
  }

  showLevelUp(opts = {}) {
    this._populateLevelUpGrid(opts);
    this.game.fsm.transition(GameState.LEVEL_UP);
    this.showScreen(GameState.LEVEL_UP, { panel: "levelup" });
  }

  rollLevelUpDraft(opts = {}) {
    const player = this.game.player;
    const rng    = this.game.combatRng;
    const cards  = [];

    const unmaxedStats = STAT_UPGRADES.filter(s => !player.isUpgradeMaxed(s.id));
    const eligibleMods = BUILD_MODS.filter(m => player.stats.level >= m.minLevel && !player.mods[m.id]);

    const usedStats = new Set();
    const usedMods  = new Set();
    const isIntermission = !!opts.bossRushIntermission;
    const guaranteeProto = (isIntermission || (player.stats.level % 3 === 0)) && eligibleMods.length > 0;

    for (let slot = 0; slot < 3; slot++) {
      const wantProto = (guaranteeProto && slot === 0) ||
        (!isIntermission && eligibleMods.length > usedMods.size && rng() < 0.20);

      if (wantProto) {
        const modPool = eligibleMods.filter(m => !usedMods.has(m.id));
        if (modPool.length > 0) {
          const mod = modPool[Math.floor(rng() * modPool.length)];
          usedMods.add(mod.id);
          cards.push({
            kind: "mod",
            rarity: "prototype",
            id: mod.id,
            label: mod.label,
            desc: mod.desc,
          });
          continue;
        }
      }

      const statPool = unmaxedStats.filter(s => !usedStats.has(s.id));
      const fallbackPool = statPool.length > 0 ? statPool : unmaxedStats;
      if (fallbackPool.length > 0) {
        const stat = fallbackPool[Math.floor(rng() * fallbackPool.length)];
        usedStats.add(stat.id);
        const isOverclocked = isIntermission || rng() < 0.22;
        const tiers = isOverclocked ? 2 : 1;
        cards.push({
          kind: "stat",
          rarity: isOverclocked ? "overclocked" : "standard",
          id: stat.id,
          tiers,
          label: `${stat.tag} ${stat.label}`,
          desc: isOverclocked ? `OVERCLOCKED (+2 Tiers): ${stat.desc}` : stat.desc,
          lvl: player.upgrades[stat.id] || 0,
        });
      }
    }
    return cards;
  }

  _populateLevelUpGrid(opts = {}) {
    const grid = document.getElementById("draftGrid") || this._el.levelUp?.querySelector(".upgrade-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const player = this.game.player;
    const cards  = this.rollLevelUpDraft(opts);

    cards.forEach((card, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn btn--upgrade draft-card draft-card--${card.rarity}`;
      btn.setAttribute("role", "listitem");

      const top = document.createElement("div");
      top.className = "draft-card__top";
      const keyBadge = document.createElement("span");
      keyBadge.className = "upg-key";
      keyBadge.textContent = `[${idx + 1}]`;
      const rarityBadge = document.createElement("span");
      rarityBadge.className = "draft-card__rarity";
      rarityBadge.textContent = card.rarity.toUpperCase();
      top.append(keyBadge, rarityBadge);

      const title = document.createElement("span");
      title.className = "upgrade-title";
      title.textContent = card.kind === "stat"
        ? `${card.label} (${card.lvl > 0 ? `LVL ${card.lvl}` : "NEW"} +${card.tiers})`
        : card.label;

      const desc = document.createElement("span");
      desc.className = "upgrade-desc";
      desc.textContent = card.desc;

      btn.append(top, title, desc);
      btn.addEventListener("click", () => {
        const ok = card.kind === "mod"
          ? this.game.player.applyBuildMod(card.id)
          : this.game.player.applyUpgrade(card.id, card.tiers || 1);
        if (!ok) return;
        this.game.fsm.transition(GameState.PLAYING);
        this.game.lastTime = performance.now();
      });
      grid.appendChild(btn);
    });

    const rerollBtn = document.getElementById("rerollDraftBtn");
    if (rerollBtn) {
      const left = player.rerollsLeft || 0;
      rerollBtn.disabled = left <= 0;
      rerollBtn.textContent = left > 0 ? `REROLL [R] (${left} LEFT)` : "REROLL [R] (0 LEFT)";
    }
  }

  showAscensionChoice() {
    const options = this._buildAscensionOptions();
    if (!options || options.length === 0) {
      this.showLevelUp();
      return;
    }
    this._pendingAscension = options;

    const grid = this._el.ascension?.querySelector("#ascensionGrid");
    if (grid) {
      grid.innerHTML = "";
      for (const opt of options) {
        const btn = document.createElement("button");
        btn.className = "btn btn--upgrade btn--ascension";
        btn.setAttribute("role", "listitem");
        btn.dataset.modId = opt.id;
        const title = document.createElement("span");
        title.className   = "upgrade-title";
        title.textContent = opt.label;
        const desc = document.createElement("span");
        desc.className   = "upgrade-desc";
        desc.textContent = opt.desc;
        btn.append(title, desc);
        btn.addEventListener("click", () => {
          if (!this.game.player.applyAscensionMod(opt.id)) return;
          this._pendingAscension = null;
          this.game.fsm.transition(GameState.PLAYING);
          this.game.lastTime = performance.now();
        });
        grid.appendChild(btn);
      }
    }

    this.game.fsm.transition(GameState.LEVEL_UP);
    this.showScreen(GameState.LEVEL_UP, { panel: "ascension" });
  }

  _buildAscensionOptions() {
    const player = this.game.player;
    const tier   = ASCENSION_LEVELS.indexOf(player.stats.level);

    if (tier === 0) {
      const rng = this.game.combatRng;
      const bases = Object.values(ASCENSION_TREE).slice();
      const shots = player.weaponShots || { default: 0, spread: 0, laser: 0 };
      let preferredWeapon = player.weapon || "default";
      if ((shots[preferredWeapon] || 0) === 0) {
        let bestW = preferredWeapon, bestC = 0;
        for (const w of ["default", "spread", "laser"]) {
          if ((shots[w] || 0) > bestC) { bestC = shots[w]; bestW = w; }
        }
        preferredWeapon = bestW;
      }
      const preferredBase = bases.find(b => b.weapon === preferredWeapon) || bases[0];
      const others = bases.filter(b => b !== preferredBase);
      const secondBase = others[Math.floor(rng() * others.length)];
      const pair = [preferredBase, secondBase];
      if (rng() < 0.5) {
        const tmp = pair[0]; pair[0] = pair[1]; pair[1] = tmp;
      }
      return pair.map(base => ({ id: base.id, label: base.label, desc: base.desc }));
    }

    const chosenBaseId = Object.keys(ASCENSION_TREE).find(id => player.mods[id]);
    const base = ASCENSION_TREE[chosenBaseId];
    if (!base) return []; 
    if (tier === 1) {
      return base.tier2.map(opt => ({ id: opt.id, label: opt.label, desc: opt.desc }));
    }

    // tier === 2 (level 30 capstone)
    return [{ id: base.masteryId, label: base.tier3.label, desc: base.tier3.desc }];
  }

  _finalizeRun() {
    const g    = this.game;
    let name = "Ghost";
    try { name = localStorage.getItem("ks_nickname") || "Ghost"; } catch { name = "Ghost"; }
    const modeTag = g.dailyMode ? "DAILY" : g.bossRush ? "RUSH" : "STD";
    const threat  = g.dailyMode ? 0 : (g.threatLevel || 0);
    this._saveScore(name, g.wave, g.gameTime, g.player.stats.level, threat, modeTag);
    this._renderLeaderboard();
    g._saveGhostIfBest();
    const mult = g.creditMultiplier || 1;
    let coinsEarned = g.meta.awardCoins(g.wave, g.gameTime, mult);
    if (g.victory && g.bossRush) {
      coinsEarned += g.meta.addCoins(Math.round(200 * mult));
    }
    g.codex?.recordRunEnd?.({ bossRushClear: !!(g.victory && g.bossRush) });
    return coinsEarned;
  }

  quitToMenu() {
    const g = this.game;
    cancelAnimationFrame(g._rafId);
    g.audio.stopAmbient();

    const progressed = g.wave > 1 || g.totalKills > 0 || g.gameTime >= 15;
    let coinsEarned = 0;
    if (g.player && progressed) coinsEarned = this._finalizeRun();

    this._pendingAscension = null;

    this.game.fsm.transition(GameState.MENU);
    this._renderLeaderboard();
    this._renderCoinShop();

    if (!progressed) this._showQuitToast("Run too short — no coins earned");
    else if (coinsEarned > 0) this._showQuitToast(`+${coinsEarned} coins earned — returning to menu`);
  }

  _showQuitToast(message) {
    let toast = document.getElementById("quitToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "quitToast";
      toast.className = "quit-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.remove("quit-toast--show");
    void toast.offsetWidth;
    toast.classList.add("quit-toast--show");
    clearTimeout(this._quitToastTimer);
    this._quitToastTimer = setTimeout(() => {
      toast.classList.remove("quit-toast--show");
    }, 2600);
  }

  showGameOver() {
    const g = this.game;
    const coinsEarned = this._finalizeRun();

    const p = g.player;
    const mostUsedWeapon = Object.entries(p.weaponShots)
      .reduce((best, [w, cnt]) => cnt > best[1] ? [w, cnt] : best, ["default", -1])[0];
    const weaponLabel = { default: "GUN", spread: "SHOTGUN", laser: "LASER", rail: "RAIL-ARC" }[mostUsedWeapon] || mostUsedWeapon.toUpperCase();
    const mins = Math.floor(g.gameTime / 60);
    const secs = (g.gameTime % 60).toFixed(0).padStart(2, "0");
    const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${g.gameTime.toFixed(1)}s`;

    const summaryEl = document.createElement("div");
    summaryEl.className = "run-summary";
    const modeLabel = g.dailyMode ? "DAILY" : g.bossRush ? "BOSS RUSH" : "STANDARD";
    const threatTag = (!g.dailyMode && g.threatLevel > 0) ? ` [T${g.threatLevel}]` : "";
    summaryEl.innerHTML = `
      <div class="run-summary__header">// BLACK-BOX DEBRIEF</div>
      <div class="run-summary__row"><span class="run-summary__label">MODE</span><span class="run-summary__value">${modeLabel}${threatTag}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">KILLS</span><span class="run-summary__value">${g.totalKills}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">${g.bossRush ? "STAGE" : "WAVE"}</span><span class="run-summary__value">${g.wave}${g.bossRush ? "/4" : ""}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">TIME</span><span class="run-summary__value">${timeStr}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">LEVEL</span><span class="run-summary__value">${p.stats.level}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">CHASSIS</span><span class="run-summary__value">${g.player?.chassis?.name || "MK-I VIPER"}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">WEAPON</span><span class="run-summary__value">${weaponLabel}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">CREDITS</span><span class="run-summary__value">+${coinsEarned} CR</span></div>
    `;
    const existingSummary = this._el.gameOverActions.querySelector(".run-summary");
    if (existingSummary) existingSummary.remove();
    const existingStrip = this._el.gameOverActions.querySelector(".build-strip");
    if (existingStrip) existingStrip.remove();

    const stripEl = document.createElement("div");
    stripEl.className = "build-strip";
    const chips = [];
    chips.push(`<span class="build-chip build-chip--chassis">${this._esc(g.player?.chassis?.name || "MK-I VIPER")}</span>`);
    const modeChip = g.dailyMode ? "DAILY" : `${g.bossRush ? "RUSH" : "STD"}${(!g.dailyMode && g.threatLevel > 0) ? ` · T${g.threatLevel}` : ""}`;
    chips.push(`<span class="build-chip build-chip--mode">${modeChip}</span>`);
    if (p.mods) {
      for (const mod of BUILD_MODS) {
        if (p.mods[mod.id]) {
          const tagMatch = mod.label.match(/^\[([A-Z]+)\]/);
          const shortTag = tagMatch ? `[${tagMatch[1]}]` : mod.id.toUpperCase();
          chips.push(`<span class="build-chip build-chip--mod" title="${this._esc(mod.label)}">${this._esc(shortTag)}</span>`);
        }
      }
      for (const tree of Object.values(ASCENSION_TREE)) {
        const parts = [];
        if (p.mods[tree.id]) {
          const m1 = tree.label.match(/^\[([A-Z]+)\]/);
          parts.push(m1 ? `[${m1[1]}]` : tree.id);
        }
        for (const t2 of tree.tier2) {
          if (p.mods[t2.id]) {
            const m2 = t2.label.match(/^\[([A-Z]+)\]/);
            parts.push(m2 ? `[${m2[1]}]` : t2.id);
          }
        }
        if (p.mods[tree.masteryId]) parts.push("[MST]");
        if (parts.length > 0) {
          chips.push(`<span class="build-chip build-chip--asc">${parts.join(" → ")}</span>`);
        }
      }
    }
    stripEl.innerHTML = chips.join("");
    this._el.gameOverActions.prepend(stripEl);
    this._el.gameOverActions.prepend(summaryEl);

    const copyBtn = document.getElementById("copyResultBtn");
    const linkBtn = document.getElementById("challengeLinkBtn");
    if (g.dailyMode) {
      this._updateDailyResult({
        date: g.dailySeedDate || Utils.todayUTCString(),
        wave: g.wave, time: g.gameTime, kills: g.totalKills, weaponLabel,
      });
      copyBtn?.classList.remove("hidden");
      linkBtn?.classList.remove("hidden");
    } else {
      this._lastDailyResult = null;
      copyBtn?.classList.add("hidden");
      linkBtn?.classList.add("hidden");
    }
  }

  _updateDailyResult(result) {
    const key = `ks_daily_best_${result.date}`;
    let best = null;
    try { best = JSON.parse(localStorage.getItem(key) || "null"); } catch { best = null; }
    const isNewBest = !best || result.wave > best.wave || (result.wave === best.wave && result.time > best.time);
    if (isNewBest) {
      try { localStorage.setItem(key, JSON.stringify(result)); } catch {  }
    }
    this._lastDailyResult = { ...result, isNewBest };

    let hist = [];
    try {
      const parsed = JSON.parse(localStorage.getItem("ks_daily_history") || "[]");
      hist = Array.isArray(parsed) ? parsed : [];
    } catch { hist = []; }
    const entry = { date: result.date, wave: result.wave, time: +result.time.toFixed(1), kills: result.kills };
    const idx = hist.findIndex(h => h.date === entry.date);
    if (idx >= 0) {
      if (entry.wave > hist[idx].wave || (entry.wave === hist[idx].wave && entry.time > hist[idx].time)) hist[idx] = entry;
    } else {
      hist.push(entry);
    }
    hist.sort((a, b) => a.date.localeCompare(b.date));
    if (hist.length > 30) hist = hist.slice(hist.length - 30);
    try { localStorage.setItem("ks_daily_history", JSON.stringify(hist)); } catch {  }
    this._dailyHistory = hist;
    this._renderDailyHistory();
  }

  _renderDailyHistory() {
    const el = document.getElementById("dailyHistoryStrip");
    if (!el) return;
    let hist = this._dailyHistory;
    if (!hist) {
      try {
        const parsed = JSON.parse(localStorage.getItem("ks_daily_history") || "[]");
        hist = Array.isArray(parsed) ? parsed : [];
      } catch { hist = []; }
      this._dailyHistory = hist;
    }
    if (hist.length === 0) { el.innerHTML = ""; return; }

    const byDate = new Map(hist.map(h => [h.date, h]));
    const today  = new Date(`${Utils.todayUTCString()}T00:00:00Z`);

    let streak = 0;
    for (let i = 0; ; i++) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - i);
      if (!byDate.has(d.toISOString().slice(0, 10))) break;
      streak++;
    }

    const pips = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - i);
      const key   = d.toISOString().slice(0, 10);
      const entry = byDate.get(key);
      pips.push(`<span class="daily-pip${entry ? " daily-pip--played" : ""}" title="${key}${entry ? ` — wave ${entry.wave}` : ""}"></span>`);
    }

    const streakLabel = streak > 0 ? `STREAK: ${streak}D` : "";
    el.innerHTML = `<div class="daily-pips">${pips.join("")}</div>${streakLabel ? `<span class="daily-streak">${streakLabel}</span>` : ""}`;
  }

  _saveScore(name, wave, time, level, threat = 0, mode = "STD") {
    this._scores.push({ name, wave, time: +time.toFixed(1), level, threat, mode, date: new Date().toLocaleDateString() });
    this._scores.sort((a, b) => b.wave - a.wave || b.time - a.time);
    const seen = new Set();
    this._scores = this._scores.filter(s => {
      const key = `${s.name}|${s.wave}|${s.time}|${s.mode || "STD"}|${s.threat || 0}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 10);
    try { localStorage.setItem("ks_scores", JSON.stringify(this._scores)); } catch {  }
  }

  _renderLeaderboard() {
    const scores = this._scores;
    if (scores.length === 0) {
      this._el.leaderboard.innerHTML = `<p class="leaderboard__empty">No records yet. Be the first.</p>`;
      return;
    }
    const rows = scores.map((s, i) => {
      const threatBadge = s.threat > 0 ? `<span class="lb-threat">T${s.threat}</span>` : "—";
      const modeBadge   = s.mode && s.mode !== "STD" ? ` <span class="lb-mode">${this._esc(s.mode)}</span>` : "";
      return `<tr><td>${i + 1}</td><td>${this._esc(s.name)}${modeBadge}</td><td>${s.wave}</td><td>${s.time}s</td><td>${s.level}</td><td>${threatBadge}</td></tr>`;
    }).join("");
    this._el.leaderboard.innerHTML = `
      <table>
        <thead><tr><th>#</th><th>NAME</th><th>WAVE</th><th>TIME</th><th>LVL</th><th>OPS</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  _renderProtocols() {
    const listEl    = document.getElementById("protocolList");
    const readoutEl = document.getElementById("protocolReadout");
    const dailyEl   = document.getElementById("protocolDailyNotice");
    const badgeEl   = document.getElementById("protocolBadge");
    const dailyOn   = !!document.getElementById("dailyModeToggle")?.checked;

    const saved = this.game._protocolsSaved || {};
    const activeCount = dailyOn
      ? 0
      : PROTOCOL_MODIFIERS.reduce((acc, m) => acc + (saved[m.id] ? 1 : 0), 0);
    const crPct = activeCount * 25;

    if (badgeEl) {
      badgeEl.textContent = `T${activeCount}`;
      badgeEl.classList.toggle("hidden", activeCount === 0);
    }
    if (readoutEl) {
      readoutEl.textContent = dailyOn
        ? "THREAT T0 // DAILY SEED FAIRNESS LOCK"
        : `THREAT T${activeCount} // +${crPct}% CR`;
    }
    if (dailyEl) dailyEl.classList.toggle("hidden", !dailyOn);
    if (!listEl) return;

    listEl.innerHTML = PROTOCOL_MODIFIERS.map(m => {
      const checked = !dailyOn && !!saved[m.id];
      return `
        <label class="protocol-item">
          <input type="checkbox" data-protocol="${m.id}" ${checked ? "checked" : ""} ${dailyOn ? "disabled" : ""} />
          <span class="protocol-item__info">
            <span class="protocol-item__title">${m.label}</span>
            <span class="protocol-item__desc">${m.desc}</span>
          </span>
        </label>`;
    }).join("");

    listEl.querySelectorAll("input[data-protocol]").forEach(cb => {
      cb.addEventListener("change", () => {
        this.game._protocolsSaved = { ...this.game._protocolsSaved, [cb.dataset.protocol]: cb.checked };
        this.game._saveProtocols();
        this._renderProtocols();
      });
    });
  }

  _polygonSVG(sides, color) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
      const x = (16 + Math.cos(a) * 11).toFixed(1);
      const y = (16 + Math.sin(a) * 11).toFixed(1);
      pts.push(`${x},${y}`);
    }
    return `<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><polygon points="${pts.join(" ")}" fill="rgba(20,24,31,0.9)" stroke="${color}" stroke-width="2.2"/></svg>`;
  }

  _renderCodex() {
    const data       = this.game.codex?.getData() || {};
    const summaryEl  = document.getElementById("codexSummary");
    const contentEl  = document.getElementById("codexContent");
    const tabBest    = document.getElementById("codexTabBestiary");
    const tabMedals  = document.getElementById("codexTabMedals");
    const tab        = this._codexTab || "bestiary";

    tabBest?.classList.toggle("is-active", tab === "bestiary");
    tabBest?.setAttribute("aria-selected", String(tab === "bestiary"));
    tabMedals?.classList.toggle("is-active", tab === "medals");
    tabMedals?.setAttribute("aria-selected", String(tab === "medals"));

    const unlockedCount = Object.keys(data.unlockedMedals || {}).length;
    if (summaryEl) {
      summaryEl.textContent = `MEDALS: ${unlockedCount}/${CODEX_MEDALS.length}  |  BEST COMBO: ${data.bestCombo || 0}X  |  TOTAL GRAZES: ${data.totalGrazes || 0}`;
    }
    if (!contentEl) return;
    contentEl.classList.toggle("codex-content--medals", tab === "medals");

    if (tab === "medals") {
      contentEl.innerHTML = CODEX_MEDALS.map(m => {
        const unlocked = !!(data.unlockedMedals && data.unlockedMedals[m.id]);
        return `
          <div class="medal-card${unlocked ? " is-unlocked" : ""}">
            <div class="medal-card__top">
              <span class="medal-card__title">${unlocked ? "★ " : ""}${m.name}</span>
              <span class="medal-card__reward">${unlocked ? "UNLOCKED" : `+${m.reward} CR`}</span>
            </div>
            <div class="medal-card__desc">${m.desc}</div>
          </div>`;
      }).join("");
      return;
    }

    contentEl.innerHTML = CODEX_BESTIARY.map(entry => {
      if (entry.kind === "boss") {
        const seen  = !!(data.bossesEncountered?.[entry.id] || (data.bossesDefeated?.[entry.id] || 0) > 0);
        const kills = data.bossesDefeated?.[entry.id] || 0;
        const icon  = this._polygonSVG(entry.sides, seen ? entry.color : "#475569");
        return `
          <div class="codex-entry${seen ? "" : " codex-entry--locked"}">
            <div class="codex-entry__icon">${icon}</div>
            <div class="codex-entry__body">
              <div class="codex-entry__top">
                <span class="codex-entry__name">${seen ? entry.name : "LOCKED // UNENCOUNTERED"}</span>
                <span class="codex-entry__stat">DEFEATED: ${kills}</span>
              </div>
              <div class="codex-entry__desc">${seen ? entry.intel : "Encounter this boss in Wave 5+ or Boss Rush to decrypt intel."}</div>
            </div>
          </div>`;
      }
      const kills = data.killsByType?.[entry.id] || 0;
      const icon  = this._polygonSVG(entry.sides, entry.color);
      return `
        <div class="codex-entry">
          <div class="codex-entry__icon">${icon}</div>
          <div class="codex-entry__body">
            <div class="codex-entry__top">
              <span class="codex-entry__name">${entry.name}</span>
              <span class="codex-entry__stat">KILLS: ${kills}</span>
            </div>
            <div class="codex-entry__desc">${entry.intel}</div>
          </div>
        </div>`;
    }).join("");
  }

  showMedalToast(medal) {
    if (!medal) return;
    let toast = document.getElementById("medalToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "medalToast";
      toast.className = "medal-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = `// MEDAL UNLOCKED: ${medal.name}  +${medal.reward} CR`;
    toast.classList.remove("medal-toast--show");
    void toast.offsetWidth;
    toast.classList.add("medal-toast--show");
    clearTimeout(this._medalToastTimer);
    this._medalToastTimer = setTimeout(() => {
      toast.classList.remove("medal-toast--show");
    }, 3000);
    this.game.audio?.playLevelUp?.(false);
  }

  _renderCoinShop() {
    const el = this._el.coinShop;
    if (!el) return;

    const coins = this.game.meta.getCoins();
    const data  = this.game.meta.load();

    const rows = MetaProgression.UPGRADES.map(u => {
      const owned   = data[u.id] || 0;
      const maxed   = owned >= u.maxTier;
      const cost    = maxed ? "—" : u.cost(owned);
      const canAfford = !maxed && coins >= u.cost(owned);
      const pips      = "\u25AA".repeat(owned) + "\u25AB".repeat(u.maxTier - owned);
      return `
        <div class="shop-row">
          <div class="shop-info">
            <span class="shop-label">${u.label} <span class="shop-pips">${pips}</span></span>
            <span class="shop-desc">${u.desc} (${owned}/${u.maxTier})</span>
          </div>
          <button
            class="btn btn--shop ${maxed ? "btn--shop-maxed" : canAfford ? "btn--shop-buy" : "btn--shop-poor"}"
            data-upgrade="${u.id}"
            ${maxed ? "disabled" : ""}
          >${maxed ? "MAX" : `${cost} CR`}</button>
        </div>`;
    }).join("");

    el.innerHTML = `
      <div class="shop-header">
        <span class="shop-title">DEPOT CREDITS</span>
        <span class="shop-coins" id="shopCoinDisplay">${coins} CR</span>
      </div>
      ${rows}`;

    el.querySelectorAll("button[data-upgrade]").forEach(btn => {
      btn.addEventListener("click", () => {
        const success = this.game.meta.purchase(btn.dataset.upgrade);
        if (success) {
          this._renderCoinShop();
          this._renderHangar();
        }
      });
    });
  }

  _renderHangar() {
    const selEl = document.getElementById("hangarSelector");
    const specEl = document.getElementById("chassisSpecs");
    if (!selEl) return;

    const meta = this.game.meta;
    const selectedId = meta.getSelectedChassis();
    const coins = meta.getCoins();
    const order = ["viper", "phantom", "bastion"];

    selEl.innerHTML = order.map(id => {
      const ch = SHIP_CHASSIS[id];
      const unlocked = meta.isChassisUnlocked(id);
      const isSelected = id === selectedId;
      const cls = `btn--chassis${isSelected ? " is-selected" : ""}${unlocked ? "" : " is-locked"}`;
      const tag = isSelected ? "EQUIPPED" : unlocked ? "READY" : `${ch.cost} CR`;
      return `<button type="button" class="${cls}" data-chassis="${id}" title="${ch.name}: ${ch.specs}">
        <span class="chassis-btn__name">${ch.shortName}</span>
        <span class="chassis-btn__meta">${tag}</span>
      </button>`;
    }).join("");

    if (specEl) {
      const active = SHIP_CHASSIS[selectedId] || SHIP_CHASSIS.viper;
      specEl.textContent = `${active.name} // ${active.specs}`;
    }

    selEl.querySelectorAll("button[data-chassis]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.chassis;
        if (meta.isChassisUnlocked(id)) {
          meta.setSelectedChassis(id);
          this._renderHangar();
        } else if (meta.unlockChassis(id)) {
          this._renderHangar();
          this._renderCoinShop();
        } else if (specEl) {
          const ch = SHIP_CHASSIS[id];
          specEl.textContent = `NEED ${ch.cost} CR TO UNLOCK ${ch.name} (HAVE ${coins} CR)`;
        }
      });
    });
  }

  _esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  drawHUD(ctx) {
    const g  = this.game;
    const p  = g.player;
    if (!p) return;

    const screenW = g.cssWidth || g.width;
    const screenH = g.cssHeight || g.height;
    const s  = g.uiScale * g.accessibility.textScale;
    const state = g.fsm.state;

    ctx.save();
    ctx.textBaseline = "top";

    if (state !== GameState.GAME_OVER) {
      if (screenH < 500) {
        // Compact horizontal strip (<= 46px tall) for mobile landscape
        const topY = Math.max(8, (g.safeTop || 0) + 6);
        const leftX = Math.max(10, (g.safeLeft || 0) + 10);
        const maxRightX = screenW - (g.safeRight || 0) - 132;
        const fontSize = Math.max(10, Math.round(11 * s));
        ctx.font = `700 ${fontSize}px ${CONFIG.HUD_FONT_MONO}`;
        const timeSec = Math.floor(g.gameTime);
        const wStr = String(g.wave).padStart(2, "0");
        const kStr = String(g.kills).padStart(2, "0");
        const tStr = String(g.waveTotalEnemies).padStart(2, "0");
        const fullWaveText = g.boss
          ? `WV ${wStr} // B:${Math.max(0, Math.ceil(g.boss.hp))} · LV.${p.stats.level} · ${timeSec}S`
          : `WV ${wStr} // ${kStr}/${tStr} · LV.${p.stats.level} · ${timeSec}S`;
        const shortWaveText = g.boss
          ? `WV ${wStr} B:${Math.max(0, Math.ceil(g.boss.hp))} · L${p.stats.level} · ${timeSec}S`
          : `WV ${wStr} ${kStr}/${tStr} · L${p.stats.level} · ${timeSec}S`;
        const minWaveText = g.boss
          ? `WV ${wStr} B:${Math.max(0, Math.ceil(g.boss.hp))}`
          : `WV ${wStr} ${kStr}/${tStr}`;
        const availW = Math.max(60, maxRightX - leftX);
        let waveText = fullWaveText;
        let waveW = ctx.measureText(waveText).width;
        if (waveW > availW) {
          waveText = shortWaveText;
          waveW = ctx.measureText(waveText).width;
          if (waveW > availW) {
            waveText = minWaveText;
            waveW = ctx.measureText(waveText).width;
          }
        }
        ctx.fillStyle = g.boss ? "#FF2A5F" : CONFIG.HUD_COLOR_MAIN;
        ctx.fillText(waveText, leftX, topY, availW);
        let line1X = leftX + Math.min(waveW, availW) + 8;
        if (g.dailyMode && line1X < maxRightX) {
          const dLabel = "DAILY";
          const dW = ctx.measureText(dLabel).width;
          if (line1X + dW <= maxRightX) {
            ctx.fillStyle = "#38D9F5";
            ctx.fillText(dLabel, line1X, topY);
            line1X += dW + 8;
          }
        } else if (g.bossRush && line1X < maxRightX) {
          const rLabel = "RUSH";
          const rW = ctx.measureText(rLabel).width;
          if (line1X + rW <= maxRightX) {
            ctx.fillStyle = "#38D9F5";
            ctx.fillText(rLabel, line1X, topY);
            line1X += rW + 8;
          }
        }
        if (!g.dailyMode && g.threatLevel > 0 && line1X < maxRightX) {
          const tLabel = `T${g.threatLevel}`;
          const tW = ctx.measureText(tLabel).width;
          if (line1X + tW <= maxRightX) {
            ctx.fillStyle = "#F5B82E";
            ctx.fillText(tLabel, line1X, topY);
            line1X += tW + 8;
          }
        }
        const coverPct = g.coverRemainingPct();
        if (coverPct < 30 && line1X < maxRightX) {
          const cLabel = `WARN COV ${coverPct}%`;
          const cW = ctx.measureText(cLabel).width;
          if (line1X + cW <= maxRightX) {
            const pulse = 0.6 + 0.4 * Math.sin(g.gameTime * 6);
            ctx.fillStyle = `rgba(245,184,46,${pulse.toFixed(2)})`;
            ctx.fillText(cLabel, line1X, topY);
          }
        }

        const barY = topY + fontSize + 5;
        const hpW = 78;
        const hpH = 7;
        const hpR = Utils.clamp(p.health / p.maxHealth, 0, 1);
        const hpFg = (hpR > 0 && hpR <= CONFIG.LOW_HEALTH_THRESHOLD && !g.accessibility.colorblindMode)
          ? ((0.5 + 0.5 * Math.sin(g.gameTime * 8)) > 0.5 ? "#E8EEF2" : g.getColor("HUD_COLOR_HP_FG"))
          : g.getColor("HUD_COLOR_HP_FG");
        this._skewBar(ctx, leftX, barY, hpW, hpH, 4, hpR, CONFIG.HUD_COLOR_HP_BG, hpFg, "rgba(255,77,26,0.55)", 4);

        const tagFont = Math.max(9, fontSize - 1);
        ctx.font = `700 ${tagFont}px ${CONFIG.HUD_FONT_MONO}`;
        const hpText = `${Math.ceil(p.health)}`;
        const hpNumX = leftX + hpW + 7;
        ctx.fillStyle = CONFIG.HUD_COLOR_MAIN;
        ctx.fillText(hpText, hpNumX, barY - 2);

        const xpX = hpNumX + ctx.measureText(hpText).width + 8;
        const xpW = 54;
        if (xpX + xpW <= maxRightX) {
          const xpR = Utils.clamp(p.stats.xp / p.stats.xpToNext, 0, 1);
          this._skewBar(ctx, xpX, barY + 1, xpW, 5, 3, xpR, CONFIG.HUD_COLOR_XP_BG, CONFIG.HUD_COLOR_XP_FG, "rgba(56,217,245,0.5)", 3);
        }

        let bx = xpX + xpW + 10;
        if (g.combo > 0) {
          const cMult = g.getComboMultiplier();
          const cLabel = `${cMult}X(${g.combo})`;
          const cw = ctx.measureText(cLabel).width;
          if (bx + cw <= maxRightX) {
            ctx.fillStyle = cMult >= 4 ? "#F5B82E" : "#38D9F5";
            ctx.fillText(cLabel, bx, barY - 2);
            const cFrac = Utils.clamp(g._comboTimer / g._comboMaxTime, 0, 1);
            ctx.fillRect(bx, barY + 6, cw * cFrac, 2);
            bx += cw + 8;
          }
        }
        for (const key in p.buffs) {
          if (p.buffs[key] > 0) {
            const label = `${key.slice(0, 3).toUpperCase()}:${p.buffs[key].toFixed(0)}s`;
            const lw = ctx.measureText(label).width;
            if (bx + lw > maxRightX) break;
            ctx.fillStyle = CONFIG.POWERUP_COLORS[key] || "#E8EEF2";
            ctx.fillText(label, bx, barY - 2);
            bx += lw + 7;
          }
        }

        const synergies = p.getSynergies();
        const synShort = {
          piercingOverload: "[PRC]",
          vampiricRage:     "[VMP]",
          overchargedBeam:  "[OVR]",
        };
        for (const key in synergies) {
          if (synergies[key]) {
            const label = synShort[key];
            const lw = ctx.measureText(label).width;
            if (bx + lw > maxRightX) break;
            ctx.fillStyle = "#38D9F5";
            ctx.fillText(label, bx, barY - 2);
            bx += lw + 7;
          }
        }
      } else {
        const m  = 18 * s;
        const padX = 12 * s;
        const padY = 9 * s;
        const lh = 22 * s;
        const panelW = 248 * s;

        const showGhostLine = g.dailyMode && !!g.ghostPlayback;
        const showPaceLine  = g._paceDeltaState !== "none";
        const extraLines    = (showGhostLine ? 1 : 0) + (showPaceLine ? 1 : 0);
        const panelH        = padY * 2 + lh * (2 + extraLines) + 52 * s;

        // Subtle dark-void telemetry backing plate + signal orange left bar
        ctx.fillStyle = "rgba(14, 17, 22, 0.72)";
        ctx.fillRect(m, m, panelW, panelH);
        ctx.fillStyle = g.boss ? "#FF2A5F" : "#FF4D1A";
        ctx.fillRect(m, m, 3 * s, panelH);
        ctx.strokeStyle = "rgba(255, 77, 26, 0.28)";
        ctx.lineWidth = 1;
        ctx.strokeRect(m + 0.5, m + 0.5, panelW - 1, panelH - 1);

        const tx = m + padX;
        let ty   = m + padY;

        const wStr = String(g.wave).padStart(2, "0");
        const kStr = String(g.kills).padStart(2, "0");
        const tStr = String(g.waveTotalEnemies).padStart(2, "0");
        ctx.font      = `700 ${Math.max(12, 14 * s)}px ${CONFIG.HUD_FONT_MONO}`;
        ctx.fillStyle = g.boss ? "#FF2A5F" : CONFIG.HUD_COLOR_MAIN;
        const headerText = g.boss
          ? `WV ${wStr} // BOSS ${Math.max(0, Math.ceil(g.boss.hp))}`
          : `WV ${wStr} // ${kStr}/${tStr}  ENM ${g.enemies.length}`;
        ctx.fillText(headerText, tx, ty);
        ty += lh;

        ctx.font      = `500 ${Math.max(10, 12 * s)}px ${CONFIG.HUD_FONT_MONO}`;
        ctx.fillStyle = "rgba(139, 152, 169, 0.85)";
        const dailyTag  = g.dailyMode ? "  [DAILY]" : g.bossRush ? "  [BOSS RUSH]" : "";
        const threatTag = (!g.dailyMode && g.threatLevel > 0) ? `  [T${g.threatLevel}]` : "";
        ctx.fillText(`T+${g.gameTime.toFixed(1).padStart(5, "0")}S   LV.${String(p.stats.level).padStart(2, "0")}${dailyTag}${threatTag}`, tx, ty);
        ty += lh;

        if (showGhostLine) {
          ctx.fillStyle = "#38D9F5";
          ctx.fillText(`[GHOST] PB WV ${String(g.ghostPlayback.wave).padStart(2, "0")}`, tx, ty);
          ty += lh;
        }

        if (showPaceLine) {
          if (g._paceDeltaState === "new") {
            ctx.fillStyle = g.getColor("PACE_NEW_COLOR");
            ctx.fillText("[BEST] NEW PACE RECORD", tx, ty);
          } else {
            const ahead = g._paceDeltaState === "ahead";
            ctx.fillStyle = g.getColor(ahead ? "PACE_AHEAD_COLOR" : "PACE_BEHIND_COLOR");
            ctx.fillText(`${ahead ? "+" : "-"}${g._paceDeltaSeconds.toFixed(1)}S ${ahead ? "AHEAD" : "BEHIND"}`, tx, ty);
          }
          ty += lh;
        }

        const hbW = 148 * s;
        const hbH = 10 * s;
        const hpR = Utils.clamp(p.health / p.maxHealth, 0, 1);
        const hpFg = (hpR > 0 && hpR <= CONFIG.LOW_HEALTH_THRESHOLD && !g.accessibility.colorblindMode)
          ? ((0.5 + 0.5 * Math.sin(g.gameTime * 8)) > 0.5 ? "#E8EEF2" : g.getColor("HUD_COLOR_HP_FG"))
          : g.getColor("HUD_COLOR_HP_FG");
        this._skewBar(ctx, tx, ty + 2 * s, hbW, hbH, 5 * s, hpR, CONFIG.HUD_COLOR_HP_BG, hpFg, "rgba(255,77,26,0.6)", 5);

        ctx.font      = `700 ${Math.max(10, 12 * s)}px ${CONFIG.HUD_FONT_MONO}`;
        ctx.fillStyle = CONFIG.HUD_COLOR_MAIN;
        ctx.fillText(`HP ${Math.ceil(p.health)}/${p.maxHealth}`, tx + hbW + 10 * s, ty + 1 * s);
        ty += hbH + 10 * s;

        const xbW = 148 * s;
        const xbH = 6 * s;
        const xpR = Utils.clamp(p.stats.xp / p.stats.xpToNext, 0, 1);
        this._skewBar(ctx, tx, ty + 2 * s, xbW, xbH, 4 * s, xpR, CONFIG.HUD_COLOR_XP_BG, CONFIG.HUD_COLOR_XP_FG, "rgba(56,217,245,0.55)", 4);
        ctx.font      = `500 ${Math.max(9, 11 * s)}px ${CONFIG.HUD_FONT_MONO}`;
        ctx.fillStyle = "rgba(56,217,245,0.9)";
        ctx.fillText(`XP ${p.stats.xp}/${p.stats.xpToNext}`, tx + xbW + 10 * s, ty);

        // Tactical combo / buff / synergy / cover tags below visor block
        let buffY = m + panelH + 8 * s;
        const buffShort = { shield: "SHD", tripleShot: "TRI", speedBoost: "SPD", rage: "RGE", overcharge: "OVR" };
        ctx.font = `700 ${Math.max(10, 11 * s)}px ${CONFIG.HUD_FONT_MONO}`;
        if (g.combo > 0) {
          const cMult = g.getComboMultiplier();
          const cFrac = Utils.clamp(g._comboTimer / g._comboMaxTime, 0, 1);
          const col   = cMult >= 4 ? "#F5B82E" : "#38D9F5";
          const tag   = `COMBO ${cMult}X // ${g.combo}`;
          ctx.fillStyle = "rgba(14, 17, 22, 0.82)";
          ctx.fillRect(m, buffY, 132 * s, 20 * s);
          ctx.fillStyle = col;
          ctx.fillRect(m, buffY, 3 * s, 20 * s);
          ctx.fillText(tag, m + 8 * s, buffY + 3 * s);
          ctx.fillRect(m + 3 * s, buffY + 17 * s, (129 * s) * cFrac, 2 * s);
          buffY += 24 * s;
        }
        for (const key in p.buffs) {
          if (p.buffs[key] > 0) {
            const col = CONFIG.POWERUP_COLORS[key] || "#E8EEF2";
            const tag = `${buffShort[key] || key.slice(0, 3).toUpperCase()} ${p.buffs[key].toFixed(1)}S`;
            ctx.fillStyle = "rgba(14, 17, 22, 0.78)";
            ctx.fillRect(m, buffY, 104 * s, 18 * s);
            ctx.fillStyle = col;
            ctx.fillRect(m, buffY, 3 * s, 18 * s);
            ctx.fillText(tag, m + 8 * s, buffY + 3 * s);
            buffY += 22 * s;
          }
        }

        const synergyLabels = {
          piercingOverload: "SYN // PIERCING OVERLOAD",
          vampiricRage:     "SYN // VAMPIRIC RAGE",
          overchargedBeam:  "SYN // OVERCHARGED BEAM",
        };
        const synergies = p.getSynergies();
        for (const key in synergies) {
          if (synergies[key]) {
            const label = synergyLabels[key];
            const tw = ctx.measureText(label).width + 18 * s;
            ctx.fillStyle = "rgba(14, 17, 22, 0.82)";
            ctx.fillRect(m, buffY, tw, 18 * s);
            ctx.fillStyle = "#38D9F5";
            ctx.fillRect(m, buffY, 3 * s, 18 * s);
            ctx.fillText(label, m + 8 * s, buffY + 3 * s);
            buffY += 22 * s;
          }
        }

        const coverPct = g.coverRemainingPct();
        if (coverPct < 30) {
          const pulse = 0.6 + 0.4 * Math.sin(g.gameTime * 6);
          const label = `WARN // COVER ${coverPct}%`;
          const tw = ctx.measureText(label).width + 18 * s;
          ctx.fillStyle = "rgba(14, 17, 22, 0.85)";
          ctx.fillRect(m, buffY, tw, 18 * s);
          ctx.fillStyle = `rgba(245,184,46,${pulse.toFixed(2)})`;
          ctx.fillRect(m, buffY, 3 * s, 18 * s);
          ctx.fillText(label, m + 8 * s, buffY + 3 * s);
        }
      }
    } // end: state !== GameState.GAME_OVER

    if (state === GameState.PAUSED || state === GameState.LEVEL_UP) {
      ctx.fillStyle = "rgba(0,0,0,0.52)";
      ctx.fillRect(0, 0, screenW, screenH);
    }

    if (state === GameState.PAUSED) {
      const cx = screenW / 2;
      const cy = screenH / 2;
      const bw = Math.min(340 * s, screenW * 0.86);
      ctx.strokeStyle = "rgba(56, 217, 245, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - bw / 2, cy - 42 * s);
      ctx.lineTo(cx + bw / 2, cy - 42 * s);
      ctx.moveTo(cx - bw / 2, cy + 48 * s);
      ctx.lineTo(cx + bw / 2, cy + 48 * s);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.font      = `700 ${Math.max(18, 28 * s)}px ${CONFIG.HUD_FONT_DISPLAY}`;
      ctx.fillStyle = "#E8EEF2";
      ctx.fillText("// SYSTEM PAUSED", cx, cy - 30 * s);
      ctx.font      = `500 ${Math.max(11, 14 * s)}px ${CONFIG.HUD_FONT_MONO}`;
      ctx.fillStyle = "rgba(139,152,169,0.9)";
      ctx.fillText("ESC OR PAUSE TO RESUME", cx, cy + 6 * s);
      ctx.font      = `500 ${Math.max(10, 12 * s)}px ${CONFIG.HUD_FONT_MONO}`;
      ctx.fillStyle = "rgba(255,77,26,0.8)";
      ctx.fillText("Q: ABORT TO MENU  |  E: CYCLE WEAPON  |  SHIFT / RMB: DASH", cx, cy + 28 * s);

      const ws = g.player?.weaponShots || { default: 0, spread: 0, laser: 0 };
      const statLine = `WV ${g.wave} · KILLS ${g.totalKills} · ${g.gameTime.toFixed(1)}S · GUN:${ws.default} SHOT:${ws.spread} LSR:${ws.laser}`;
      ctx.font      = `500 ${Math.max(9, 11 * s)}px ${CONFIG.HUD_FONT_MONO}`;
      ctx.fillStyle = "rgba(232,238,242,0.45)";
      ctx.fillText(statLine, cx, cy + 56 * s);
      ctx.textAlign = "left";
    }

    if (state === GameState.GAME_OVER) {
      const cx = screenW / 2;
      const gy = screenH * 0.19;
      ctx.fillStyle = "rgba(0,0,0,0.8)";
      ctx.fillRect(0, 0, screenW, screenH);
      const isWin = !!g.victory;
      ctx.strokeStyle = isWin ? "rgba(56, 217, 245, 0.75)" : "rgba(255, 77, 26, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 180 * s, gy - 10 * s);
      ctx.lineTo(cx + 180 * s, gy - 10 * s);
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = isWin ? "#38D9F5" : "#FF4D1A";
      ctx.font      = `700 ${Math.max(26, 46 * s)}px ${CONFIG.HUD_FONT_DISPLAY}`;
      ctx.fillText(isWin ? "MISSION ACCOMPLISHED" : "MISSION FAILED", cx, gy);
      ctx.font      = `500 ${Math.max(10, 12 * s)}px ${CONFIG.HUD_FONT_MONO}`;
      ctx.fillStyle = "rgba(139, 152, 169, 0.55)";
      ctx.fillText("// BY LEAGUESTAR", cx, gy + 26 * s);
      ctx.textAlign = "left";
    }

    ctx.restore();
    this._drawOnboardingHint(ctx);
  }

  _skewBar(ctx, x, y, w, h, skew, ratio, bgColor, fgColor, borderColor, segments = 4) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.moveTo(x + skew, y);
    ctx.lineTo(x + w + skew, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();

    if (ratio > 0) {
      const fw = w * Utils.clamp(ratio, 0, 1);
      ctx.fillStyle = fgColor;
      ctx.beginPath();
      ctx.moveTo(x + skew, y);
      ctx.lineTo(x + fw + skew, y);
      ctx.lineTo(x + fw, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
    }

    if (segments > 1) {
      ctx.strokeStyle = "rgba(11, 13, 16, 0.75)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < segments; i++) {
        const sx = x + (w * i) / segments;
        ctx.moveTo(sx + skew, y);
        ctx.lineTo(sx, y + h);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + skew, y);
    ctx.lineTo(x + w + skew, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.stroke();
  }

  _drawOnboardingHint(ctx) {
    const g = this.game;
    if (g.wave !== 1 || g.fsm.isNot(GameState.PLAYING)) return;
    const t = CONFIG.ONBOARDING_HINT_DURATION - g.gameTime;
    if (t <= 0) return;

    const screenW = g.cssWidth || g.width;
    const screenH = g.cssHeight || g.height;
    const fade = Utils.clamp(t / 1.5, 0, 1);
    const s    = g.uiScale;
    const text = this._shouldShowMobileUI()
      ? (g.input?.mobileControlMode === "twinstick"
        ? "Left side: Move · Right side: Aim & Fire · WEAPON: Swap"
        : "Left side: Move · Auto-Aim active (drag right side to override)")
      : "WASD / Arrows to move · Mouse to aim · Click to shoot";

    ctx.save();
    ctx.textAlign    = "center";
    ctx.textBaseline = "top";
    ctx.font         = `700 ${Math.max(12, 15 * s)}px ${CONFIG.HUD_FONT}`;
    ctx.fillStyle    = `rgba(232,238,242,${0.85 * fade})`;
    ctx.fillText(text, screenW / 2, (screenH < 500 ? (g.safeTop || 0) + 48 : 20 * s));
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    if (w <= 0) return;
    r = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
  }
}


// ── DamageNumber ────────────────────────────────────────────────
class DamageNumber {
  constructor() {
    this.x = 0; this.y = 0; this.value = 0;
    this.isCrit = false; this.isBoss = false; this.isGraze = false;
    this.life = 0; this.maxLife = 0; this.vy = 0;
  }

  init(x, y, value, isCrit, isBoss, isGraze = false) {
    this.x       = x;
    this.y       = y;
    this.value   = value;
    this.isCrit  = isCrit;
    this.isBoss  = isBoss;
    this.isGraze = isGraze;
    this.life    = isGraze ? 0.55 : 0.85;
    this.maxLife = this.life;
    this.vy      = -58;
  }

  static get(x, y, value, isCrit, isBoss, isGraze = false) {
    const dn = DamageNumber._pool.pop() || new DamageNumber();
    dn.init(x, y, value, isCrit, isBoss, isGraze);
    return dn;
  }

  static release(dn) {
    if (DamageNumber._pool.length < 256) DamageNumber._pool.push(dn);
  }

  update(dt) {
    this.y    += this.vy * dt;
    this.life -= dt;
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.globalAlpha = this.life / this.maxLife;
    if (this.isBoss) {
      ctx.fillText(String(this.value), this.x, this.y);
    } else if (this.isCrit) {
      ctx.fillText(`✕${this.value}`, this.x, this.y);
    } else {
      ctx.fillText(String(this.value), this.x, this.y);
    }
  }
}
DamageNumber._pool = [];


// ── WaveSystem ──────────────────────────────────────────────────
class WaveSystem {
  static BOSS_WAVE_INTERVAL = 5;
  static ENV_DESTRUCTION_START_WAVE = 10;
  static ENV_DESTRUCTION_INTERVAL   = 3;
  static CORRUPTION_PERIODIC_START_WAVE = 12;
  static CORRUPTION_PERIODIC_INTERVAL   = 4;
  static ANOMALIES = Object.freeze([
    { id: "SWARM_SURGE",       label: "// ANOMALY: SWARM SURGE" },
    { id: "OVERCLOCKED_CRITS", label: "// ANOMALY: OVERCLOCKED CRITS" },
    { id: "VOLATILE_ARENA",    label: "// ANOMALY: VOLATILE ARENA" },
    { id: "ION_STORM",         label: "// ANOMALY: ION STORM — LOW COVER" },
  ]);

  isBossWave(wave, ctx) {
    if (ctx?.bossRush) return true;
    return wave % WaveSystem.BOSS_WAVE_INTERVAL === 0;
  }

  shouldTriggerEnvironmentalDestruction(wave) {
    return wave > WaveSystem.ENV_DESTRUCTION_START_WAVE &&
      (wave - WaveSystem.ENV_DESTRUCTION_START_WAVE) % WaveSystem.ENV_DESTRUCTION_INTERVAL === 0;
  }

  shouldTriggerPeriodicCorruption(wave) {
    return wave > WaveSystem.CORRUPTION_PERIODIC_START_WAVE &&
      (wave - WaveSystem.CORRUPTION_PERIODIC_START_WAVE) % WaveSystem.CORRUPTION_PERIODIC_INTERVAL === 0;
  }

    spawnWave(ctx) {
    const wave = ctx.wave;
    let budget = (wave === 1) ? CONFIG.ONBOARDING_WAVE1_BUDGET : Math.min(60, 4 + wave * 3);
    if (ctx.activeAnomaly?.id === "SWARM_SURGE") budget = Math.round(budget * 1.4);

    const _edgePos = () => {
      const side = Math.floor(ctx.rng() * 4);
      return {
        x: side === 0 ? 0 : side === 1 ? ctx.width  - 1 : ctx.rng() * ctx.width,
        y: side === 2 ? 0 : side === 3 ? ctx.height - 1 : ctx.rng() * ctx.height,
      };
    };

    const wf = Math.max(1, Math.log(wave + 1)) * CONFIG.WAVE_MULTIPLIER;
    let spawned = 0;
    const pool = this._spawnPool || (this._spawnPool = []);

    while (budget > 0) {
      pool.length = 0;
      for (const entry of ENEMY_TABLE) {
        if (entry.cost <= budget && entry.unlockWave <= wave) {
          for (let w = 0; w < entry.weight; w++) pool.push(entry);
        }
      }
      if (pool.length === 0) break;

      const chosen = pool[Math.floor(ctx.rng() * pool.length)];
      const enemyDef = ENEMY_TYPES[chosen.type] || ENEMY_TYPES.normal;
      let pos = _edgePos();
      for (let retry = 0; retry < 12; retry++) {
        if (!ctx.checkWallCollision(pos.x, pos.y, enemyDef.baseSize)) break;
        pos = _edgePos();
      }
      if (ctx.spawnPortal) {
        ctx.spawnPortal(pos.x, pos.y, chosen.type, wf);
      } else {
        ctx.enemies.push(ctx.createEnemy(pos.x, pos.y, chosen.type, wf));
      }
      spawned++;
      budget -= chosen.cost;
    }
    ctx.waveTotalEnemies = spawned;
  }

    checkWaveCleared(ctx) {
    const portalsPending = ctx.spawnPortals && ctx.spawnPortals.length > 0;
    const waveCleared = (ctx.isBossWave || ctx.bossRush)
      ? !ctx.boss
      : (ctx.enemies.length === 0 && !portalsPending && ctx.kills >= ctx.waveTotalEnemies);
    if (waveCleared && ctx.fsm.is(GameState.PLAYING)) {
      ctx.kills = 0;
      if (ctx.bossRush) {
        if (ctx.wave >= 4) {
          ctx.triggerBossRushVictory?.();
          return;
        }
        ctx.magnetizeAllPickups?.();
        ctx.clearEnemyBullets?.();
        if (ctx.player) ctx.player.health = ctx.player.maxHealth;
        ctx.openBossRushIntermissionDraft?.();
        return;
      }
      if (!ctx.isBossWave && ctx.coverRemainingPct && ctx.coverRemainingPct() < 20) {
        ctx.unlockMedal?.("architectsBane");
      }
      ctx.waveTransitionTimer = 3.0;
      const nextWave = ctx.wave + 1;
      if (ctx.activeAnomaly) ctx.addAnomalyBonusCoins?.();
      ctx.bossWarning = this.isBossWave(nextWave, ctx);
      if (ctx.bossWarning) ctx.playBossTelegraph();
      if (nextWave >= 4 && nextWave % 3 === 0 && !this.isBossWave(nextWave, ctx)) {
        const a = WaveSystem.ANOMALIES[Math.floor(ctx.rng() * WaveSystem.ANOMALIES.length)];
        ctx.setPendingAnomaly?.(a);
      } else {
        ctx.setPendingAnomaly?.(null);
      }
      ctx.magnetizeAllPickups?.();
      ctx.fsm.transition(GameState.WAVE_TRANSITION);
    }
  }

    advanceWave(ctx) {
    ctx.wave++;
    ctx.activatePendingAnomaly?.();
    ctx.addShake(CONFIG.SHAKE_MAX);
    ctx.recordPace(ctx.wave, ctx.gameTime);
    ctx.isBossWave = this.isBossWave(ctx.wave, ctx);
    ctx.checkThreatFourMedal?.();
    if (ctx.isBossWave) {
      ctx.boss = ctx.createBoss();
      ctx.bossWarning = false;
      ctx.triggerGlitch?.(0.25);
    } else {
      this.spawnWave(ctx);
    }
    if (ctx.wave % 3 === 0) ctx.spawnWalls();
    if (ctx.activeAnomaly?.id === "ION_STORM" && ctx.walls && ctx.walls.length > 2) {
      ctx.walls.length = Math.max(2, Math.floor(ctx.walls.length * 0.5));
      ctx.rebuildWallHash?.();
    }
    if (ctx.activeAnomaly?.id === "VOLATILE_ARENA") {
      ctx.schedulePeriodicCorruption();
    }
    if (this.shouldTriggerEnvironmentalDestruction(ctx.wave)) {
      ctx.scheduleEnvDestruction();
    }
    if (this.shouldTriggerPeriodicCorruption(ctx.wave)) {
      ctx.schedulePeriodicCorruption();
    }
  }
}


// ── CombatSystem ────────────────────────────────────────────────
class CombatSystem {
  constructor() {
    this._weaponHitCounts  = { default: 0, spread: 0, laser: 0, rail: 0 };
    this._enemyIndexMap    = new Map();
    this._outerCandidates  = [];
    this._innerCandidates  = [];
    this._wallHit          = { t: 0, nx: 0, ny: 0 };
    this._bestWallHit      = { t: 0, nx: 0, ny: 0 };
  }

  resolveBulletCollisions(ctx) {
    const enemyIndexMap = this._enemyIndexMap;
    enemyIndexMap.clear();
    for (let i = 0; i < ctx.enemies.length; i++) enemyIndexMap.set(ctx.enemies[i], i);
    const weaponHitsThisFrame = this._weaponHitCounts;
    weaponHitsThisFrame.default = 0;
    weaponHitsThisFrame.spread  = 0;
    weaponHitsThisFrame.laser   = 0;
    weaponHitsThisFrame.rail    = 0;
    const hitScratch = this._wallHit;
    const bestScratch = this._bestWallHit;

    for (let i = 0; i < ctx.bullets.length; i++) {
      const b = ctx.bullets[i];
      if (!b.active) continue;

      const bx0 = b.x;
      const by0 = b.y;
      if (b._homing && !b.isEnemy) {
        let target = null, bestDSq = 360 * 360;
        for (let ei = 0; ei < ctx.enemies.length; ei++) {
          const en = ctx.enemies[ei];
          if (!en.alive) continue;
          const dSq = Utils.distSq(b.x, b.y, en.x, en.y);
          if (dSq < bestDSq) { bestDSq = dSq; target = en; }
        }
        if (!target && ctx.boss?.alive) target = ctx.boss;
        if (target) {
          const curAng = Math.atan2(b.dy, b.dx);
          const desAng = Math.atan2(target.y - b.y, target.x - b.x);
          const diff = Math.atan2(Math.sin(desAng - curAng), Math.cos(desAng - curAng));
          const turn = Math.sign(diff) * Math.min(Math.abs(diff), 7.5 * ctx.fixedStep);
          const spd = Math.hypot(b.dx, b.dy);
          b.dx = Math.cos(curAng + turn) * spd;
          b.dy = Math.sin(curAng + turn) * spd;
        }
      }
      b.update(ctx.fixedStep);
      ctx.trailMgr.push(b);

      let hit = false;

      let bestWall = null;
      let bestT = 2;
      const r = b.size;
      for (let wi = 0; wi < ctx.walls.length; wi++) {
        const w = ctx.walls[wi];
        const t = Utils.sweepSegmentRect(bx0, by0, b.x, b.y, w.x - r, w.y - r, w.w + r * 2, w.h + r * 2, hitScratch);
        if (t >= 0 && t < bestT) {
          bestT = t; bestWall = w;
          bestScratch.t = t; bestScratch.nx = hitScratch.nx; bestScratch.ny = hitScratch.ny;
        }
      }
      if (ctx.crates) {
        for (let ci = 0; ci < ctx.crates.length; ci++) {
          const c = ctx.crates[ci];
          const t = Utils.sweepSegmentRect(bx0, by0, b.x, b.y, c.x - r, c.y - r, c.w + r * 2, c.h + r * 2, hitScratch);
          if (t >= 0 && t < bestT) {
            bestT = t; bestWall = c;
            bestScratch.t = t; bestScratch.nx = hitScratch.nx; bestScratch.ny = hitScratch.ny;
          }
        }
      }

      if (bestWall) {
        const hitX = bx0 + (b.x - bx0) * bestT;
        const hitY = by0 + (b.y - by0) * bestT;
        if (bestWall.hp !== undefined) {
          bestWall.hp -= b.damage;
          if (bestWall.hp <= 0) {
            bestWall.dead = true;
            DecalLayer.stampRubble(bestWall.x, bestWall.y, bestWall.w, bestWall.h);
            if (ctx.player.mods?.scrapSalvage && ctx.spawnPickup) {
              ctx.spawnPickup(hitX, hitY, "creditCell", 2);
              ctx.spawnPickup(hitX, hitY, "creditCell", 2);
              ctx.player.health = Math.min(ctx.player.maxHealth, ctx.player.health + 8);
            }
          }
        }
        ctx.spawnParticles(hitX, hitY, b.color, 5);
        const mods = ctx.player.mods || {};
        let maxBounces = mods.ricochet ? 1 : 0;
        if (mods.ricochetChain) maxBounces = 2;
        if (mods.ricochetCorrupt && ctx.isInCorruption(hitX, hitY)) maxBounces += 1;

        if (!b.isEnemy && b.weaponType === "rail" && bestWall.hp !== undefined) {
          DecalLayer.stampStreak(bx0, by0, hitX, hitY, b.color);
          // Rail-Arc pierces destructible walls without stopping
        } else if (!b.isEnemy && !bestWall.dead && b.weaponType === "default" && (b._ricochetCount || 0) < maxBounces) {
          b._ricochetCount = (b._ricochetCount || 0) + 1;
          if (mods.ricochetMastery) b._ricochetBoosted = true;
          if (bestScratch.nx !== 0) b.dx = -b.dx;
          if (bestScratch.ny !== 0) b.dy = -b.dy;
          b.x = hitX + bestScratch.nx * 0.5;
          b.y = hitY + bestScratch.ny * 0.5;
          b.prevX = b.x;
          b.prevY = b.y;
        } else {
          b.x = hitX;
          b.y = hitY;
          hit = true;
        }
      }

      if (!hit) {
        if (b.isEnemy) {
          if (!ctx.player.alive) {
            hit = true;
          } else {
            const t = Utils.sweepCircle(bx0, by0, b.x, b.y,
              ctx.player.x, ctx.player.y, b.size + ctx.player.hurtboxSize);
            if (t >= 0 && ctx.player._invulnTimer <= 0 && ctx.player._dashTimer <= 0) {
              if (ctx.player.takeDamage(b.damage)) {
                ctx.triggerDamageFlash(1.0);
                ctx.audio.playPlayerHit();
                ctx.addShake(5);
                ctx.vibrate(15);
              }
              hit = true;
            } else if (!b._grazed) {
              const ch = ctx.player.chassis || SHIP_CHASSIS.viper;
              const grazePad = 24 + (ch.grazeRadiusBonus || 0);
              const tGraze = Utils.sweepCircle(bx0, by0, b.x, b.y,
                ctx.player.x, ctx.player.y, b.size + ctx.player.hurtboxSize + grazePad);
              if (tGraze >= 0) {
                b._grazed = true;
                ctx.player.buffs.overcharge = 2.0 * (ch.overchargeMult || 1.0);
                ctx.player.addXP(10);
                ctx.registerComboEvent?.(1);
                ctx.recordGraze?.();
                ctx.audio?.playGraze?.();
                ctx.spawnParticles(ctx.player.x, ctx.player.y, "#38D9F5", ctx.reducedMotion ? 2 : 5);
                ctx.damageNumbers.push(DamageNumber.get(ctx.player.x, ctx.player.y - ctx.player.size - 8, "GRAZE", false, false, true));
                if (ctx.player.mods?.grazeNova) {
                  for (let gi = 0; gi < 3; gi++) {
                    const ang = (gi / 3) * Math.PI * 2;
                    const gb = ctx.bulletPool.get();
                    gb.init(ctx.player.x, ctx.player.y, Math.cos(ang) * 420, Math.sin(ang) * 420,
                      4, "#38D9F5", ctx.player.damage * 0.6, false, false, 1, "default", false);
                    gb._homing = true;
                    ctx.bullets.push(gb);
                    ctx.trailMgr.register(gb, gb.color);
                  }
                }
              }
            }
          }
        } else {
          const midX = (bx0 + b.x) * 0.5;
          const midY = (by0 + b.y) * 0.5;
          const candidates = ctx.spatialHash.query(midX, midY, b.size + 60, this._outerCandidates);

          for (const e of candidates) {
            if (!e.alive) continue;
            if (b.piercing && b._hitTargets.includes(e)) continue;
            const t = Utils.sweepCircle(bx0, by0, b.x, b.y, e.x, e.y, b.size + e.size);
            if (t >= 0) {
              const isCrit  = b.isCrit;
              let dmgDealt = b.damage;
              if (b._ricochetBoosted) dmgDealt *= 1.5;
              if (ctx.player.mods?.railVelocity && Utils.distSq(ctx.player.x, ctx.player.y, e.x, e.y) > 260 * 260) {
                dmgDealt *= 1.25;
              }
              e.hp -= dmgDealt;
              e._hitFlash = 0.08;
              e._squashTimer = 0.08;
              if (ctx.player.mods?.cryoRounds) e._slowTimer = 1.5;
              const bLen = Math.hypot(b.dx, b.dy) || 1;
              let kb = b.weaponType === "spread" ? 210 : 95;

              // Active Weapon Swap Synergies
              if (b.weaponType === "default") {
                e._primedTimer = 4.0;
              } else if (b.weaponType === "spread" && Utils.distSq(ctx.player.x, ctx.player.y, b.x, b.y) < 150 * 150) {
                kb = 320;
                for (let bi2 = 0; bi2 < ctx.bullets.length; bi2++) {
                  const eb = ctx.bullets[bi2];
                  if (eb.active && eb.isEnemy && Utils.distSq(b.x, b.y, eb.x, eb.y) <= 28 * 28) {
                    eb.active = false;
                    ctx.bulletPool.release(eb);
                    ctx.trailMgr.unregister(eb);
                    ctx.recordDeadBullet();
                  }
                }
              } else if (b.weaponType === "laser" && e._primedTimer > 0) {
                e._primedTimer = 0;
                const blastR = 95 * (ctx.player.chassis?.blastRadiusMult || 1.0);
                const blastDmg = b.damage * 1.6;
                const blastList = ctx.spatialHash.query(e.x, e.y, blastR, this._innerCandidates);
                for (let bi2 = 0; bi2 < blastList.length; bi2++) {
                  const be = blastList[bi2];
                  if (!be.alive) continue;
                  if (Utils.distSq(e.x, e.y, be.x, be.y) <= blastR * blastR) {
                    be.hp -= blastDmg;
                    be._hitFlash = 0.08;
                    ctx.damageNumbers.push(DamageNumber.get(be.x, be.y, Math.ceil(blastDmg), true, false));
                  }
                }
                ctx.spawnParticles(e.x, e.y, "#F5B82E", 14);
                DecalLayer.stampScorch(e.x, e.y, blastR);
                ctx.audio?.playSynergyCrack?.();
                ctx.flashWeaponHUD?.();
              }

              e._knockVx += (b.dx / bLen) * kb;
              e._knockVy += (b.dy / bLen) * kb;
              ctx.damageNumbers.push(DamageNumber.get(b.x, b.y, Math.ceil(dmgDealt), isCrit, false));

              if (b._teslaArc) {
                b._teslaArc = false;
                const arcList = ctx.spatialHash.query(e.x, e.y, 160, this._innerCandidates);
                let arcs = 0;
                for (let ai = 0; ai < arcList.length && arcs < 2; ai++) {
                  const ae = arcList[ai];
                  if (ae === e || !ae.alive) continue;
                  if (Utils.distSq(e.x, e.y, ae.x, ae.y) <= 160 * 160) {
                    const arcDmg = b.damage * 0.65;
                    ae.hp -= arcDmg;
                    ae._hitFlash = 0.08;
                    ctx.damageNumbers.push(DamageNumber.get(ae.x, ae.y, Math.ceil(arcDmg), false, false));
                    ctx.spawnParticles(ae.x, ae.y, "#38D9F5", 5);
                    arcs++;
                  }
                }
              }

              if (b.weaponType === "laser" || b.weaponType === "rail") {
                DecalLayer.stampStreak(bx0, by0, b.x, b.y, b.color);
              }
              const feel = CONFIG.WEAPON_FEEL[b.weaponType] || CONFIG.WEAPON_FEEL.default;
              weaponHitsThisFrame[b.weaponType] = (weaponHitsThisFrame[b.weaponType] || 0) + 1;
              const hitStopFrames = isCrit ? feel.critHitStop : feel.hitStop;
              if (hitStopFrames > 0) ctx.triggerHitStop(hitStopFrames);
              if (isCrit) ctx.rumble?.(55, 0.25, 0.15);
              let shakeAmt = isCrit ? feel.critShake : feel.shake;
              if (feel.pelletShakeStep) {
                const extraHits = Math.min(weaponHitsThisFrame[b.weaponType] - 1, feel.pelletShakeCapHits || 4);
                shakeAmt += extraHits * feel.pelletShakeStep;
              }
              ctx.addShake(shakeAmt, feel.big);

              if (b.piercing) {
                b._hitTargets.push(e);
                b.hitCount++;
                if (b.hitCount >= b.maxPierce) hit = true;
                const mods = ctx.player.mods || {};
                if (b.hitCount === 1 && b.weaponType === "laser" && !b._forked && mods.beamSplit) {
                  b._forked = true;
                  const baseAngle = Math.atan2(b.dy, b.dx);
                  const speed     = Math.hypot(b.dx, b.dy);
                  const offsets = mods.beamTriple ? [-0.3, 0, 0.3] : [-0.25, 0.25];
                  const forkDmgMult = (mods.beamMastery && mods.beamTriple) ? 1.2 : 1;
                  for (const off of offsets) {
                    const ang = baseAngle + off;
                    const fb  = ctx.bulletPool.get();
                    fb.init(b.x, b.y, Math.cos(ang) * speed, Math.sin(ang) * speed,
                      b.size * 0.6, b.color, b.damage * 0.5 * forkDmgMult, false, true, b.maxPierce, "laser", isCrit);
                    fb._hitTargets.push(e);
                    fb._forked = true;
                    ctx.bullets.push(fb);
                    ctx.trailMgr.register(fb, fb.color);
                  }
                }
                if (mods.beamCorrupt && !b._corruptPierceGranted && ctx.isInCorruption(e.x, e.y)) {
                  b._corruptPierceGranted = true;
                  b.maxPierce += 1;
                  if (b.hitCount >= b.maxPierce) hit = false;
                }
              } else if (!isCrit && !b._kineticBounced &&
                         ctx.player.mods?.kineticOverload && ctx.combatRng() < 0.25) {
                b._kineticBounced = true;
                const nearList = ctx.spatialHash.query(e.x, e.y, 240, this._innerCandidates);
                let next = null;
                for (let ni = 0; ni < nearList.length; ni++) {
                  const o = nearList[ni];
                  if (o !== e && o.alive) { next = o; break; }
                }
                if (next) {
                  const speed = Math.hypot(b.dx, b.dy);
                  const ang   = Math.atan2(next.y - e.y, next.x - e.x);
                  b.x = e.x; b.y = e.y;
                  b.dx = Math.cos(ang) * speed;
                  b.dy = Math.sin(ang) * speed;
                  ctx.spawnParticles(e.x, e.y, "#F5B82E", 4);
                } else {
                  hit = true;
                }
              } else {
                hit = true;
              }
              if (ctx.player.lifesteal > 0) {
                const healMult = ctx.player.getSynergies().vampiricRage ? 2 : 1;
                ctx.player.health = Math.min(
                  ctx.player.maxHealth,
                  ctx.player.health + b.damage * ctx.player.lifesteal * healMult
                );
              }
              const ei = enemyIndexMap.get(e);
              if (e.hp <= 0 && ei !== undefined) {
                const mods = ctx.player.mods || {};
                if (b.weaponType === "spread" && mods.detonatorPellets) {
                  let splashR = 70 * (ctx.player.chassis?.blastRadiusMult || 1.0);
                  if (mods.detonatorWide) splashR *= 1.6;
                  const splashRSq  = splashR * splashR;
                  const inCorrupt  = ctx.isInCorruption(e.x, e.y);
                  const dmgMult    = (mods.detonatorCorrupt && inCorrupt) ? 2 : 1;
                  const splashList = ctx.spatialHash.query(e.x, e.y, splashR, this._innerCandidates);
                  for (let si = 0; si < splashList.length; si++) {
                    const other = splashList[si];
                    if (other === e || !other.alive) continue;
                    if (Utils.distSq(e.x, e.y, other.x, other.y) <= splashRSq) {
                      const splashDmg = b.damage * 0.5 * dmgMult;
                      other.hp -= splashDmg;
                      ctx.damageNumbers.push(DamageNumber.get(other.x, other.y, Math.ceil(splashDmg), false, false));
                      if (other.hp <= 0) {
                        const oIdx = enemyIndexMap.get(other);
                        if (oIdx !== undefined) {
                          const lastO = ctx.enemies[ctx.enemies.length - 1];
                          ctx.handleEnemyDeath(other, oIdx);
                          enemyIndexMap.delete(other);
                          if (lastO !== other) enemyIndexMap.set(lastO, oIdx);
                        }
                      } else if (mods.detonatorMastery && mods.detonatorWide) {
                        const ang = Math.atan2(other.y - e.y, other.x - e.x);
                        const kx = Utils.clamp(other.x + Math.cos(ang) * 14, other.size, ctx.width - other.size);
                        const ky = Utils.clamp(other.y + Math.sin(ang) * 14, other.size, ctx.height - other.size);
                        if (!ctx.checkWallCollision(kx, ky, other.size)) {
                          other.x = kx;
                          other.y = ky;
                        }
                      }
                    }
                  }
                  ctx.spawnParticles(e.x, e.y, "#F5B82E", 10);
                  if (mods.detonatorMastery && mods.detonatorCorrupt) ctx.triggerCorrosivePulse(e.x, e.y);
                }
                const lastIdx    = ctx.enemies.length - 1;
                const movedEnemy = ctx.enemies[lastIdx];
                if (ctx.player.mods?.corrosiveRounds) {
                  ctx.triggerCorrosivePulse(e.x, e.y);
                }
                // Ricochet/Beam mastery: a kill scored via the mod's
                // corruption-branch bullet also seeds a corrosive pulse,
                // tying every ascension path back into the same mechanic.
                if (b._ricochetBoosted && ctx.player.mods?.ricochetMastery && ctx.player.mods?.ricochetCorrupt) {
                  ctx.triggerCorrosivePulse(e.x, e.y);
                }
                if (b._corruptPierceGranted && ctx.player.mods?.beamMastery && ctx.player.mods?.beamCorrupt) {
                  ctx.triggerCorrosivePulse(e.x, e.y);
                }
                ctx.handleEnemyDeath(e, ei);
                enemyIndexMap.delete(e);
                if (movedEnemy !== e) enemyIndexMap.set(movedEnemy, ei);
              }
              if (hit) break;
            }
          }

          if (!hit && ctx.boss?.alive) {
            let hitTarget = null;
            if (ctx.boss.archetype === "hydra" && ctx.boss._cores) {
              for (let ci = 0; ci < ctx.boss._cores.length; ci++) {
                const c = ctx.boss._cores[ci];
                if (!c.alive || (b.piercing && b._hitTargets.includes(c))) continue;
                if (Utils.sweepCircle(bx0, by0, b.x, b.y, c.x, c.y, b.size + ctx.boss.size) >= 0) {
                  hitTarget = c;
                  break;
                }
              }
            } else if (!b.piercing || !b._hitTargets.includes(ctx.boss)) {
              if (Utils.sweepCircle(bx0, by0, b.x, b.y, ctx.boss.x, ctx.boss.y, b.size + ctx.boss.size) >= 0) {
                hitTarget = ctx.boss;
              }
            }

            if (hitTarget) {
              const isCrit = b.isCrit;
              let dmgDealt = b.damage;
              if (b._ricochetBoosted) dmgDealt *= 1.5;
              hitTarget.hp -= dmgDealt;
              hitTarget._hitFlash = 0.08;
              if (hitTarget !== ctx.boss && hitTarget.hp <= 0) {
                hitTarget.hp = 0;
                hitTarget.alive = false;
              }
              ctx.damageNumbers.push(DamageNumber.get(b.x, b.y, Math.ceil(dmgDealt), isCrit, true));
              ctx.spawnParticles(b.x, b.y, b.color, 4);

              if (b.weaponType === "laser" || b.weaponType === "rail") {
                DecalLayer.stampStreak(bx0, by0, b.x, b.y, b.color);
              }
              const feel = CONFIG.WEAPON_FEEL[b.weaponType] || CONFIG.WEAPON_FEEL.default;
              const shakeAmt = (isCrit ? feel.critShake : feel.shake) * 0.5;
              if (shakeAmt > 0) ctx.addShake(shakeAmt, false);
              if (ctx.player.lifesteal > 0) {
                const healMult = ctx.player.getSynergies().vampiricRage ? 2 : 1;
                ctx.player.health = Math.min(
                  ctx.player.maxHealth,
                  ctx.player.health + b.damage * ctx.player.lifesteal * healMult
                );
              }

              if (b.piercing) {
                b._hitTargets.push(hitTarget);
                b.hitCount++;
                if (b.hitCount >= b.maxPierce) hit = true;
              } else {
                hit = true;
              }
            }
          }
        }
      }

      if (!hit) {
        hit = (b.x < -80 || b.x > ctx.width + 80 || b.y < -80 || b.y > ctx.height + 80);
      }

      if (hit) {
        b.active = false;
        ctx.bulletPool.release(b);
        ctx.trailMgr.unregister(b);
        ctx.recordDeadBullet();
      }
    }

    if (ctx.walls.some(w => w.dead)) {
      ctx.setWalls(ctx.walls.filter(w => !w.dead));
      ctx.rebuildWallHash();
    }
  }
}


// ── Game ────────────────────────────────────────────────────────
class Game {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx    = this.canvas.getContext("2d");

    this.accessibility = { shakeIntensity: 1, textScale: 1, shapeOnlyID: false, colorblindMode: false };
    try {
      const saved = JSON.parse(localStorage.getItem("ks_accessibility") || "{}");
      if (typeof saved.shakeIntensity === "number") this.accessibility.shakeIntensity = Utils.clamp(saved.shakeIntensity, 0, 1);
      if (typeof saved.textScale === "number")      this.accessibility.textScale      = saved.textScale;
      if (typeof saved.shapeOnlyID === "boolean")   this.accessibility.shapeOnlyID    = saved.shapeOnlyID;
      if (typeof saved.colorblindMode === "boolean") this.accessibility.colorblindMode = saved.colorblindMode;
    } catch {  }

    this.events = new EventBus();
    this.input  = new InputManager(this);
    this.audio  = new AudioEngine();
    this.meta   = new MetaProgression();
    this.meta.initSession();
    this.codex  = new CodexManager();
    this.ui     = new UIManager(this);
    this.rivalChallenge = null;
    if (typeof window !== "undefined" && window.location?.hash) {
      const parsed = Utils.decodeChallengePayload(window.location.hash);
      if (parsed) {
        this.rivalChallenge = parsed;
        const dailyToggle = document.getElementById("dailyModeToggle");
        if (dailyToggle) {
          dailyToggle.checked = true;
          dailyToggle.disabled = true;
        }
        const banner = document.getElementById("rivalBanner");
        if (banner) {
          banner.textContent = `// RIVAL DETECTED: ${parsed.n.toUpperCase()} — WAVE ${parsed.w}`;
          banner.classList.remove("hidden");
        }
      }
    }

    let isFramed = false;
    try {
      isFramed = window.self !== window.top;
    } catch {
      isFramed = true;
    }
    let host = "";
    try { host = window.location.hostname || ""; } catch { host = "unknown"; }
    const deployCheck = Utils.checkOfficialDeployment(host, isFramed);
    this._isUnofficialMirror = !deployCheck.allowed;
    if (this._isUnofficialMirror && typeof document !== "undefined") {
      const bar = document.createElement("div");
      bar.id = "mirrorNoticeBar";
      bar.className = "mirror-notice";
      bar.innerHTML = `UNOFFICIAL MIRROR DETECTED — <a href="https://leaguestar.github.io/KritikShoot/" target="_blank" rel="noopener noreferrer">PLAY OFFICIAL BUILD BY LEAGUESTAR</a>`;
      document.body.appendChild(bar);
    }

    this.bulletPool   = new ObjectPool(Bullet,   CONFIG.POOL_BULLETS);
    this.particlePool = new ObjectPool(Particle, CONFIG.POOL_PARTICLES);
    this.pickupPool   = new ObjectPool(Pickup,   200);

    this.spatialHash = new SpatialHash(80);
    this._wallHash   = new SpatialHash(120);
    this._wallProxyPool = [];
    this._activeWallProxies = [];
    this.trailMgr    = new TrailManager(10);

    this.waveSystem   = new WaveSystem();
    this.combatSystem = new CombatSystem();

    this.fsm = new GameFSM();
    this._wireFSM();

    this.cameraShake = 0;
    this.damageFlash = 0;
    this._shakeTime  = 0;
    this.thudShake   = 0;
    this._thudTime   = 0;
    this._camLeadX   = 0;
    this._camLeadY   = 0;
    this._ambientUpdateTimer = 0;
    this._lowPowerMode = (navigator.hardwareConcurrency || 8) <= 4;
    this._frameTimeWindow    = [];
    this._frameTimeWindowMax = 60;
    GlowCache.padScale = this._lowPowerMode ? 0.5 : 1;

    this._rafId      = null;
    this._menuRafId  = null;
    this._menuTime   = 0;
    this._menuLastTime = 0;

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    this._reducedMotion = reduceMotionQuery.matches;
    const onReducedMotionChange = mq => { this._reducedMotion = mq.matches; };
    reduceMotionQuery.addEventListener
      ? reduceMotionQuery.addEventListener("change", onReducedMotionChange)
      : reduceMotionQuery.addListener(onReducedMotionChange);

    this.dailyMode = false;
    this.bossRush  = false;
    this.victory   = false;
    this._bossRushIntermissionPending = false;
    this._protocolsSaved = this._loadProtocols();
    this.protocols = {};
    this.threatLevel = 0;
    this.creditMultiplier = 1;
    this.rng       = Math.random;
    this.worldRng  = Math.random;
    this.combatRng = Math.random;
    this.ghostRecording = null;
    this.ghostPlayback  = null;
    this._paceBest = this._loadPaceBest();
    this._paceIsNewBest = false;
    this._paceMaxWaveEver = Object.keys(this._paceBest).reduce((m, k) => Math.max(m, Number(k)), 0);
    this._paceDeltaState   = "none";
    this._paceDeltaSeconds = 0;
    this._paceUpdateTimer  = 0;

    this._FIXED_STEP  = 1 / 60;
    this._accumulator = 0;
    this._hitStopFrames = 0;

    this._bossDeathBursts = [];

    this.corruptionZones  = [];
    this._spawnPortals    = [];
    this._spawnPortalPool = [];
    this.pickups          = [];
    this.combo            = 0;
    this._comboTimer      = 0;
    this._comboMaxTime    = 3.5;
    this._pickupPitchStep = 0;
    this._pickupPitchIdleTimer = 0;
    this.pendingAnomaly = null;
    this.activeAnomaly  = null;
    this._glitchTimer   = 0;

    if (DEBUG) {
      this._debugHudOn    = false;
      this._debugFrameMs  = [];
      window.addEventListener("keydown", e => {
        if (e.key === "`") this._debugHudOn = !this._debugHudOn;
      });
    }

    this._pendingDestruction = [];
    this._coverBaseline      = 0;

    this._deadBullets   = 0;
    this._deadParticles = 0;

    this.dpr        = 1;
    this.cssWidth   = window.innerWidth;
    this.cssHeight  = window.innerHeight;
    this.worldScale = 1;
    this.safeTop    = 0;
    this.safeRight  = 0;
    this.safeBottom = 0;
    this.safeLeft   = 0;

    const game = this;
    this._combatCtx = {
      get bullets()       { return game.bullets; },
      get enemies()       { return game.enemies; },
      get boss()          { return game.boss; },
      get walls()         { return game.walls; },
      get crates()        { return game.crates; },
      get player()        { return game.player; },
      get damageNumbers() { return game.damageNumbers; },
      get width()         { return game.width; },
      get height()        { return game.height; },
      audio: game.audio,
      get reducedMotion() { return game._reducedMotion; },
      spatialHash: game.spatialHash,
      bulletPool: game.bulletPool,
      trailMgr: game.trailMgr,
      fixedStep: game._FIXED_STEP,
      rng: () => game.rng(),
      combatRng: () => game.combatRng(),
      checkWallCollision: (x, y, size) => game.checkWallCollision(x, y, size),
      spawnParticles: (x, y, color, count) => game.spawnParticles(x, y, color, count),
      addShake: (amount, big) => game._addShake(amount, big),
      triggerHitStop: (frames) => game.triggerHitStop(frames),
      triggerDamageFlash: (intensity) => game.triggerDamageFlash(intensity),
      vibrate: (ms) => game._vibrate(ms),
      rumble: (ms, w, s) => game.input?.rumble?.(ms, w, s),
      handleEnemyDeath: (enemy, index) => game._handleEnemyDeath(enemy, index),
      triggerCorrosivePulse: (x, y) => game._triggerCorrosivePulse(x, y),
      isInCorruption: (x, y) => game.isInCorruption(x, y),
      registerComboEvent: (pts) => game.registerComboEvent(pts),
      recordGraze: () => game.recordGraze(),
      spawnPickup: (x, y, type, val) => game.spawnPickup(x, y, type, val),
      flashWeaponHUD: () => game.flashWeaponHUD(),
      recordDeadBullet: () => { game._deadBullets++; },
      setWalls: (arr) => { game.walls = arr; },
      rebuildWallHash: () => game._rebuildWallHash(),
    };

    this.waveTotalEnemies = 0;

    this._waveCtx = {
      get enemies()             { return game.enemies; },
      get spawnPortals()        { return game._spawnPortals; },
      get walls()               { return game.walls; },
      get activeAnomaly()       { return game.activeAnomaly; },
      get bossRush()            { return game.bossRush; },
      get width()               { return game.width; },
      get height()              { return game.height; },
      fsm: game.fsm,
      rng: () => game.rng(),
      spawnPortal: (x, y, type, wf) => game._addSpawnPortal(x, y, type, wf),
      createEnemy: (x, y, type, wf) => new Enemy(game, x, y, type, wf),
      createBoss: () => new Boss(game),
      spawnWalls: () => game._spawnWalls(),
      rebuildWallHash: () => game._rebuildWallHash(),
      setPendingAnomaly: (a) => { game.pendingAnomaly = a; },
      activatePendingAnomaly: () => { game.activeAnomaly = game.pendingAnomaly; game.pendingAnomaly = null; },
      addAnomalyBonusCoins: () => game.meta.addCoins(Math.max(5, Math.round(game.wave * 2.5))),
      triggerGlitch: (dur) => { game._glitchTimer = dur; },
      checkWallCollision: (x, y, size) => game.checkWallCollision(x, y, size),
      scheduleEnvDestruction: () => game.scheduleEnvironmentalDestruction(),
      schedulePeriodicCorruption: () => game._schedulePeriodicCorruption(),
      addShake: (amount) => game._addShake(amount),
      magnetizeAllPickups: () => game.magnetizeAllPickups(),
      clearEnemyBullets: () => game.clearEnemyBullets(),
      openBossRushIntermissionDraft: () => game.openBossRushIntermissionDraft(),
      triggerBossRushVictory: () => game.triggerBossRushVictory(),
      coverRemainingPct: () => game.coverRemainingPct(),
      unlockMedal: (id) => game.unlockMedal(id),
      checkThreatFourMedal: () => game.checkThreatFourMedal(),
      playBossTelegraph: () => game.audio.playBossTelegraph(),
      recordPace: (wave, time) => game._recordPaceIfBest(wave, time),
      get wave()               { return game.wave; },
      set wave(v)              { game.wave = v; },
      get waveTotalEnemies()   { return game.waveTotalEnemies; },
      set waveTotalEnemies(v)  { game.waveTotalEnemies = v; },
      get gameTime()           { return game.gameTime; },
      get kills()              { return game.kills; },
      set kills(v)             { game.kills = v; },
      get boss()               { return game.boss; },
      set boss(v)              { game.boss = v; },
      get isBossWave()         { return game._isBossWave; },
      set isBossWave(v)        { game._isBossWave = v; },
      get bossWarning()        { return game._bossWarning; },
      set bossWarning(v)       { game._bossWarning = v; },
      get waveTransitionTimer()  { return game._waveTransitionTimer; },
      set waveTransitionTimer(v) { game._waveTransitionTimer = v; },
    };

    this._resize();
    window.addEventListener("resize", () => this._resize());
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", () => this._resize());
      window.visualViewport.addEventListener("scroll", () => this._resize());
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.input.resetActiveInputs();
        this.audio.suspend();
        if (this.fsm.is(GameState.PLAYING) || this.fsm.is(GameState.WAVE_TRANSITION)) {
          this.fsm.transition(GameState.PAUSED);
        }
      } else {
        if (this.fsm.isNot(GameState.MENU)) {
          this.audio.resume();
        }
      }
    });

    const portraitQuery = window.matchMedia("(orientation: portrait) and (hover: none) and (pointer: coarse)");
    const onPortraitChange = mq => {
      if (mq.matches && (this.fsm.is(GameState.PLAYING) || this.fsm.is(GameState.WAVE_TRANSITION))) {
        this.fsm.transition(GameState.PAUSED);
      }
    };
    portraitQuery.addEventListener
      ? portraitQuery.addEventListener("change", onPortraitChange)
      : portraitQuery.addListener(onPortraitChange);
  }

  _combatContext() {
    return this._combatCtx;
  }

  _waveContext() {
    return this._waveCtx;
  }

  _wireFSM() {
    this.fsm
      .register(GameState.MENU, {
        enter: () => {
          this.ui.showScreen(GameState.MENU);
          this.audio.stopAmbient();
          this._startMenuLoop();
        },
        exit: () => {
          this._stopMenuLoop();
        },
      })
      .register(GameState.PLAYING, {
        enter: () => {
          if (this._bossRushIntermissionPending) {
            this._bossRushIntermissionPending = false;
            this.waveTransitionTimer = 2.0;
            this._bossWarning = true;
            this.audio.playBossTelegraph();
            this.fsm.transition(GameState.WAVE_TRANSITION);
            return;
          }
          this.ui.showScreen(GameState.PLAYING);
          this.audio.setMusicFilter(6500);
          if (this._flushQueuedOnEnter) {
            this._flushQueuedOnEnter = false;
            this._flushNextLevelUp();
          }
        },
        exit:  () => {
          this.lastTime = performance.now();
          this.input.resetActiveInputs();
        },
      })
      .register(GameState.PAUSED, {
        enter: () => { this.ui.showScreen(GameState.PAUSED); this.audio.setMusicFilter(380); },
        exit:  () => { this.lastTime = performance.now(); },
      })
      .register(GameState.GAME_OVER, {
        enter: () => {
          this.ui.showScreen(GameState.GAME_OVER);
          this.ui.showGameOver();
          this._glitchTimer = 0.25;
          this.audio.stopAmbient();
        },
      })
      .register(GameState.WAVE_TRANSITION, {
        enter: () => { this.ui.showScreen(GameState.WAVE_TRANSITION); this.audio.setMusicFilter(380); },
      })
      .register(GameState.LEVEL_UP, {
        enter: () => { this.audio.setMusicFilter(380); },
      });


    this.ui.showScreen(GameState.MENU);
    this._startMenuLoop();
  }

  _startMenuLoop() {
    this._stopMenuLoop();
    this._menuLastTime = performance.now();
    const tick = now => {
      if (!this.fsm.is(GameState.MENU)) {
        this._menuRafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - this._menuLastTime) / 1000));
      this._menuLastTime = now;
      if (!document.hidden) {
        if (!this._reducedMotion) {
          this._menuTime += dt;
          BackgroundLayer.update(dt * 0.65);
        }
        this._drawMenuBackdrop();
      }
      this._menuRafId = requestAnimationFrame(tick);
    };
    this._menuRafId = requestAnimationFrame(tick);
  }

  _stopMenuLoop() {
    if (this._menuRafId !== null) {
      cancelAnimationFrame(this._menuRafId);
      this._menuRafId = null;
    }
  }

  _drawMenuBackdrop() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr * this.worldScale, 0, 0, this.dpr * this.worldScale, 0, 0);
    ctx.fillStyle = "#0B0D10";
    ctx.fillRect(0, 0, this.width, this.height);
    BackgroundLayer.draw(ctx, this.width, this.height, 0.25, false);

    const t = this._menuTime;
    const shipX = this.width * (this.cssWidth < 768 ? 0.5 : 0.72);
    const shipY = this.height * 0.5;
    const ringR = Math.min(this.width, this.height) * 0.24;

    // Faint tactical reticle rings + cardinal tick marks
    ctx.save();
    ctx.strokeStyle = "rgba(255, 77, 26, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(shipX, shipY, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 77, 26, 0.45)";
    ctx.beginPath();
    ctx.moveTo(shipX, shipY - ringR - 7); ctx.lineTo(shipX, shipY - ringR + 5);
    ctx.moveTo(shipX, shipY + ringR - 5); ctx.lineTo(shipX, shipY + ringR + 7);
    ctx.moveTo(shipX - ringR - 7, shipY); ctx.lineTo(shipX - ringR + 5, shipY);
    ctx.moveTo(shipX + ringR - 5, shipY); ctx.lineTo(shipX + ringR + 7, shipY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(56, 217, 245, 0.20)";
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.arc(shipX, shipY, ringR * 0.68, t * 0.2, t * 0.2 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating wireframe enemy polygons
    const polyX = [0.56, 0.86, 0.62, 0.88, 0.74];
    const polyY = [0.22, 0.26, 0.80, 0.76, 0.14];
    const polySides = [3, 4, 5, 6, 8];
    const polyColors = [
      "rgba(255,77,26,0.24)",
      "rgba(56,217,245,0.22)",
      "rgba(245,184,46,0.18)",
      "rgba(148,163,184,0.20)",
      "rgba(255,42,95,0.18)",
    ];
    for (let k = 0; k < 5; k++) {
      const px = this.width * polyX[k];
      const py = this.height * polyY[k];
      const rad = 18 + (k % 3) * 8;
      const rot = t * (0.25 + k * 0.08) * (k % 2 === 0 ? 1 : -1);
      const sides = polySides[k];
      ctx.strokeStyle = polyColors[k];
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const a = rot + (i / sides) * Math.PI * 2;
        const vx = px + Math.cos(a) * rad;
        const vy = py + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // Center-right chassis vector schematic
    const s = this.cssWidth >= 768 ? 54 : 42;
    ctx.translate(shipX, shipY);
    ctx.rotate(-Math.PI * 0.18 + Math.sin(t * 0.6) * 0.05);
    const activeChassisId = this.meta?.getSelectedChassis?.() || "viper";
    drawShipHull(ctx, activeChassisId, s, "rgba(20, 24, 31, 0.72)", "rgba(232, 238, 242, 0.55)", "rgba(56, 217, 245, 0.72)");
    ctx.restore();

    ctx.save();
    ctx.font = `500 11px ${CONFIG.HUD_FONT_MONO}`;
    ctx.fillStyle = "rgba(139, 152, 169, 0.45)";
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText("KRITIKSHOOT // BY LEAGUESTAR — LEAGUESTAR.GITHUB.IO/KRITIKSHOOT", this.width - 18, this.height - 14);
    ctx.restore();
  }

  _resize() {
    const vv = window.visualViewport;
    const cssW = Math.max(1, Math.round(vv ? vv.width : window.innerWidth));
    const cssH = Math.max(1, Math.round(vv ? vv.height : window.innerHeight));
    const dpr  = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr        = dpr;
    this.cssWidth   = cssW;
    this.cssHeight  = cssH;
    this.worldScale = Math.min(1, cssW / 960, cssH / 540);
    this.width      = cssW / this.worldScale;
    this.height     = cssH / this.worldScale;
    this.canvas.width  = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    DecalLayer.resize(this.width, this.height, this._lowPowerMode);

    const probe = document.getElementById("safeAreaProbe");
    if (probe) {
      const ps = getComputedStyle(probe);
      this.safeTop    = parseFloat(ps.paddingTop) || 0;
      this.safeRight  = parseFloat(ps.paddingRight) || 0;
      this.safeBottom = parseFloat(ps.paddingBottom) || 0;
      this.safeLeft   = parseFloat(ps.paddingLeft) || 0;
    }

    const isLandscapeMobile = cssW > cssH && cssH < 500;
    this.uiScale = isLandscapeMobile
      ? Utils.clamp(Math.min(cssW / 800, cssH / 420), 0.65, 0.85)
      : Utils.clamp(Math.min(cssW / 900, cssH / 650), 0.75, 1.35);
    document.documentElement.style.setProperty("--ui-scale", this.uiScale);

    if (this.player) {
      this.player.x = Utils.clamp(this.player.x, this.player.size, this.width - this.player.size);
      this.player.y = Utils.clamp(this.player.y, this.player.size, this.height - this.player.size);
    }
    if (this.enemies) {
      for (const e of this.enemies) {
        e.x = Utils.clamp(e.x, e.size, this.width - e.size);
        e.y = Utils.clamp(e.y, e.size, this.height - e.size);
      }
    }
    if (this.boss) {
      this.boss.x = Utils.clamp(this.boss.x, this.boss.size, this.width - this.boss.size);
      this.boss.y = Utils.clamp(this.boss.y, this.boss.size, this.height - this.boss.size);
    }
    if (this.powerups) {
      for (const pu of this.powerups) {
        pu.x = Utils.clamp(pu.x, pu.size, this.width - pu.size);
        pu.y = Utils.clamp(pu.y, pu.size, this.height - pu.size);
      }
    }
    let obstaclesMoved = false;
    if (this.walls) {
      for (const w of this.walls) {
        const nx = Utils.clamp(w.x, 0, Math.max(0, this.width - w.w));
        const ny = Utils.clamp(w.y, 0, Math.max(0, this.height - w.h));
        if (nx !== w.x || ny !== w.y) { w.x = nx; w.y = ny; obstaclesMoved = true; }
      }
    }
    if (this.crates) {
      for (const c of this.crates) {
        const nx = Utils.clamp(c.x, 0, Math.max(0, this.width - c.w));
        const ny = Utils.clamp(c.y, 0, Math.max(0, this.height - c.h));
        if (nx !== c.x || ny !== c.y) { c.x = nx; c.y = ny; obstaclesMoved = true; }
      }
    }
    if (obstaclesMoved) this._rebuildWallHash();
  }

  start(options = {}) {
    cancelAnimationFrame(this._rafId);
    this._stopMenuLoop();

    this.ui.clearPendingAscension();

    if (this.bullets) {
      for (const b of this.bullets) { if (b.active) { b.active = false; this.bulletPool.release(b); } }
    }
    if (this.particles) {
      for (const p of this.particles) { if (p.active) { p.active = false; this.particlePool.release(p); } }
    }
    if (this.pickups) {
      for (const pu of this.pickups) { if (pu.active) { pu.active = false; this.pickupPool.release(pu); } }
    }

    this.dailyMode = options.daily !== undefined ? !!options.daily : !!this.dailyMode;
    this.victory = false;
    this._bossRushIntermissionPending = false;
    this._bossDamagedThisFight = false;
    this._runGrazes = 0;
    this._hydraSuperGrazed = false;
    this._corruptionTimeThisRun = 0;
    if (this.dailyMode) {
      this.bossRush = false;
      this.protocols = {};
      this.threatLevel = 0;
      this.creditMultiplier = 1;
    } else {
      this.bossRush = options.bossRush !== undefined ? !!options.bossRush : !!this.bossRush;
      this.protocols = { ...this._protocolsSaved };
      this.threatLevel = PROTOCOL_MODIFIERS.reduce((acc, m) => acc + (this.protocols[m.id] ? 1 : 0), 0);
      this.creditMultiplier = 1 + this.threatLevel * 0.25;
    }
    this.dailySeedDate = (this.dailyMode && this.rivalChallenge)
      ? this.rivalChallenge.d
      : Utils.todayUTCString();
    if (this.dailyMode) {
      this.worldRng  = Utils.createSeededRNG(`kritikshoot-daily-${this.dailySeedDate}-world`);
      this.combatRng = Utils.createSeededRNG(`kritikshoot-daily-${this.dailySeedDate}-combat`);
    } else {
      this.worldRng  = Math.random;
      this.combatRng = Math.random;
    }
    this.rng = this.worldRng;
    this.ghostRecording = this.dailyMode ? { samples: [], tickCounter: 0 } : null;
    this._loadGhost();

    this.meta.initSession();
    this.player    = new Player(this);
    this.enemies   = [];
    this.bullets   = [];
    this.particles = [];
    this.pickups   = [];
    this.walls     = [];
    this.crates    = [];
    this.powerups  = [];
    this.boss      = null;
    this.combo     = 0;
    this._comboTimer = 0;
    this._pickupPitchStep = 0;
    this._pickupPitchIdleTimer = 0;
    this.corruptionZones  = [];
    this._bossDeathBursts = [];
    if (this._spawnPortals) {
      for (let i = 0; i < this._spawnPortals.length; i++) this._spawnPortalPool.push(this._spawnPortals[i]);
      this._spawnPortals.length = 0;
    }
    this._isBossWave = this.bossRush;

    this.wave      = 1;
    this.kills     = 0;
    this.totalKills = 0;
    this.pendingAnomaly = null;
    this.activeAnomaly  = null;
    this._glitchTimer   = 0;
    DecalLayer.clear();
    this.setWeaponLabel(this.player.weapon === "spread" ? "SHOT" : "GUN", this.player.weapon);
    this.gameTime  = 0;
    this.lastTime  = performance.now();
    this.cameraShake  = 0;
    this.damageFlash  = 0;
    this._shakeTime   = 0;
    this.thudShake    = 0;
    this._thudTime    = 0;
    this._camLeadX    = 0;
    this._camLeadY    = 0;
    this._lowHealthCueTimer = 0;
    this._paceUpdateTimer  = 0;
    this._paceIsNewBest    = false;
    this._paceDeltaState   = "none";
    this._paceDeltaSeconds = 0;
    this._accumulator = 0;
    this.trailMgr.clear();

    this._deadBullets   = 0;
    this._deadParticles = 0;

    this._pendingDestruction = [];

    this.fsm.transition(GameState.PLAYING);
    this.input.resetActiveInputs();
    if (this.input.isMobile) this.input._mouseMoved = false;
    this._spawnWalls();
    if (this.bossRush) {
      this.boss = new Boss(this);
      this._glitchTimer = 0.25;
    }
    this.waveSystem.spawnWave(this._waveContext());

    this._waveTransitionTimer = 0;

    this.damageNumbers = [];

    this.setWeaponLabel({ default: "GUN", spread: "SHOT", laser: "LASER" }[this.player.weapon] || "GUN", this.player.weapon);

    this.audio.startAmbient();
    this.audio.setAmbientIntensity(0);

    this._rafId = requestAnimationFrame(ts => this._loop(ts));
  }

  // ── Game Loop ──────────────────────────────────────────────────────────────

  _loop(now) {
    this._rafId = requestAnimationFrame(ts => this._loop(ts));

    const frameDt = Math.min((now - this.lastTime) / 1000, 0.25);
    this.lastTime = now;

    if (DEBUG) {
      const w = this._debugFrameMs;
      w.push(frameDt * 1000);
      if (w.length > 30) w.shift();
    }

    if (!this._lowPowerMode) {
      const w = this._frameTimeWindow;
      w.push(frameDt * 1000);
      if (w.length > this._frameTimeWindowMax) w.shift();
      if (w.length === this._frameTimeWindowMax) {
        let sum = 0;
        for (const ms of w) sum += ms;
        if (sum / w.length > 20) {
          this._lowPowerMode  = true;
          GlowCache.padScale  = 0.5;
          DecalLayer.disabled = true;
        }
      }
    }
    if (this._glitchTimer > 0) this._glitchTimer = Math.max(0, this._glitchTimer - frameDt);

    this.input.pollGamepad();
    this._handleInputEvents();

    if (this.fsm.is(GameState.PLAYING)) {
      if (this._hitStopFrames > 0) {
        this._hitStopFrames--;
      } else {
        this._accumulator += frameDt;
        while (this._accumulator >= this._FIXED_STEP) {
          this._update(this._FIXED_STEP);
          this._accumulator -= this._FIXED_STEP;
        }
      }
    }

    if (this.fsm.is(GameState.WAVE_TRANSITION)) {
      this._updatePickups(frameDt);
      this._waveTransitionTimer -= frameDt;
      if (this._waveTransitionTimer <= 0) {
        this.waveSystem.advanceWave(this._waveContext());
        this.fsm.transition(GameState.PLAYING);
        this.lastTime = performance.now();
        this._updateAmbientIntensity();
      }
    }

    if (this.fsm.is(GameState.GAME_OVER) && this.damageFlash > 0) {
      this.damageFlash = Math.max(0, this.damageFlash - 1.8 * frameDt);
    }

    const alpha = this._accumulator / this._FIXED_STEP;
    this._draw(alpha);
  }

  _handleInputEvents() {
    const state = this.fsm.state;

    if (this.input.keys["escape"] || this.input._pausePressed) {
      this.input.keys["escape"] = false;
      this.input._pausePressed  = false;
      if (this.player?.alive) {
        if (state === GameState.PLAYING) this.fsm.transition(GameState.PAUSED);
        else if (state === GameState.PAUSED) this.fsm.transition(GameState.PLAYING);
      }
    }

    if ((this.input.keys["q"] || this.input._quitPressed) && state === GameState.PAUSED) {
      this.input.keys["q"]    = false;
      this.input._quitPressed = false;
      this.ui.quitToMenu();
    }

    const weaponSwitchRequested =
      this.input.keys["e"] || this.input._weaponPressed;
    const weaponPrevRequested = this.input._weaponPrevPressed;
    const selectedWeapon = this.input._selectedWeapon;
    const key1 = this.input.keys["1"];
    const key2 = this.input.keys["2"];
    const key3 = this.input.keys["3"];
    const key4 = this.input.keys["4"];
    this.input.keys["e"]      = false;
    this.input.keys["shift"]  = false;
    this.input.keys["1"]      = false;
    this.input.keys["2"]      = false;
    this.input.keys["3"]      = false;
    this.input.keys["4"]      = false;
    this.input._weaponPressed     = false;
    this.input._weaponPrevPressed = false;
    this.input._selectedWeapon    = null;

    const dashBtn = document.getElementById("dashBtn");
    if (dashBtn && this.player) {
      dashBtn.classList.toggle("is-cooldown", this.player._dashCooldown > 0);
    }
    if (state === GameState.PLAYING) {
      const railUnlocked = (this.meta?.getBonus?.("railWeapon") || 0) > 0;
      const prevWeapon = this.player.weapon;
      const labels = { default: "GUN", spread: "SHOT", laser: "LASER", rail: "RAIL" };
      if (selectedWeapon && labels[selectedWeapon] && (selectedWeapon !== "rail" || railUnlocked)) {
        this.player.weapon = selectedWeapon;
        this.setWeaponLabel(labels[selectedWeapon], selectedWeapon);
      } else if (key1) {
        this.player.weapon = "default";
        this.setWeaponLabel(labels.default, "default");
      } else if (key2) {
        this.player.weapon = "spread";
        this.setWeaponLabel(labels.spread, "spread");
      } else if (key3) {
        this.player.weapon = "laser";
        this.setWeaponLabel(labels.laser, "laser");
      } else if (key4 && railUnlocked) {
        this.player.weapon = "rail";
        this.setWeaponLabel(labels.rail, "rail");
      } else if (weaponSwitchRequested) {
        const modes = railUnlocked ? ["default", "spread", "laser", "rail"] : ["default", "spread", "laser"];
        const idx   = modes.indexOf(this.player.weapon);
        this.player.weapon = modes[(idx + 1) % modes.length];
        this.setWeaponLabel(labels[this.player.weapon] || "GUN", this.player.weapon);
      } else if (weaponPrevRequested) {
        const modes = railUnlocked ? ["default", "spread", "laser", "rail"] : ["default", "spread", "laser"];
        const idx   = modes.indexOf(this.player.weapon);
        this.player.weapon = modes[(idx - 1 + modes.length) % modes.length];
        this.setWeaponLabel(labels[this.player.weapon] || "GUN", this.player.weapon);
      }
      if (this.player.weapon !== prevWeapon && this.player.mods.explosiveSwap && this.player._swapShockCooldown <= 0) {
        this.player._swapShockCooldown = 3.0;
        this._triggerSwapShockwave();
      }
    }
  }

  setWeaponLabel(label, weapon = "default") {
    const weaponBtn = document.getElementById("weaponBtn");
    if (weaponBtn) {
      weaponBtn.textContent = label;
      weaponBtn.dataset.weapon = weapon;
    }
    const weaponBtnPC = document.getElementById("weaponBtnPC");
    if (weaponBtnPC) {
      const railUnlocked = (this.meta?.getBonus?.("railWeapon") || 0) > 0;
      weaponBtnPC.dataset.weapon = weapon;
      const slots = weaponBtnPC.querySelectorAll(".wr-slot");
      slots.forEach(s => {
        if (s.dataset.slot === "rail") s.classList.toggle("hidden", !railUnlocked);
        s.classList.toggle("is-active", s.dataset.slot === weapon);
      });
    }
  }

  // ── Fixed-step physics update ──────────────────────────────────────────────

  _update(dt) {
    if (DEBUG) console.assert(dt === this._FIXED_STEP, "_update called with non-fixed dt:", dt);
    this.gameTime += dt;
    BackgroundLayer.update(dt);
    DecalLayer.fadeTick(this._lowPowerMode);
    this.audio.setSequencerContext({
      wave: this.wave,
      comboMult: this.getComboMultiplier(),
      corruption: this.corruptionZones.length,
      boss: !!this.boss,
      lowPower: this._lowPowerMode,
    });
    if (this.damageFlash > 0) {
      this.damageFlash = Math.max(0, this.damageFlash - 1.8 * dt);
    }

    this.spatialHash.clear();
    for (const e of this.enemies) this.spatialHash.insert(e);

    this._updateCorruptionZones(dt);

    this._ambientUpdateTimer -= dt;
    if (this._ambientUpdateTimer <= 0) {
      this._ambientUpdateTimer = CONFIG.AMBIENT_UPDATE_INTERVAL;
      this._updateAmbientIntensity();
    }

    this._paceUpdateTimer -= dt;
    if (this._paceUpdateTimer <= 0) {
      this._paceUpdateTimer = CONFIG.PACE_UPDATE_INTERVAL;
      this._updatePaceDelta();
    }

    this.player.update(dt, this.input);
    this._updateCameraLead(dt);
    if (this.dailyMode) this._updateGhostPlayback(dt);

    for (let i = this._spawnPortals.length - 1; i >= 0; i--) {
      const sp = this._spawnPortals[i];
      sp.timer -= dt;
      if (sp.timer <= 0) {
        this.enemies.push(new Enemy(this, sp.x, sp.y, sp.type, sp.wf));
        Utils.removeFast(this._spawnPortals, i);
        this._spawnPortalPool.push(sp);
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.alive) continue;
      if (e.hp <= 0) {
        this._handleEnemyDeath(e, i);
        continue;
      }
      e.update(dt, this.player);
      if (e.hp <= 0) this._handleEnemyDeath(e, i);
    }

    this.combatSystem.resolveBulletCollisions(this._combatContext());
    if (this._deadBullets > 0 &&
        this._deadBullets / this.bullets.length >= CONFIG.COMPACT_THRESHOLD_BULLETS) {
      let write = 0;
      for (let read = 0; read < this.bullets.length; read++) {
        if (this.bullets[read].active) this.bullets[write++] = this.bullets[read];
      }
      this.bullets.length = write;
      this._deadBullets   = 0;
    }

    if (this._comboTimer > 0) {
      this._comboTimer -= dt;
      if (this._comboTimer <= 0) { this._comboTimer = 0; this.combo = 0; }
    }
    if (this._pickupPitchIdleTimer > 0) {
      this._pickupPitchIdleTimer -= dt;
      if (this._pickupPitchIdleTimer <= 0) { this._pickupPitchIdleTimer = 0; this._pickupPitchStep = 0; }
    }
    this._updatePickups(dt);

    const pickupMult = 1 + this.meta.getBonus("pickupRadius");
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      const rad = (this.player.size + pu.size) * pickupMult;
      if (Utils.distSq(this.player.x, this.player.y, pu.x, pu.y) < rad * rad) {
        this._applyPowerup(pu.type);
        this.spawnParticles(pu.x, pu.y, pu.color, 20);
        Utils.removeFast(this.powerups, i);
      }
    }

    // ── Particles ─────────────────────────────────────────────────────────
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;

      p.update(dt);

      if (p.life <= 0) {
        p.active = false;
        this.particlePool.release(p);
        this._deadParticles++;
      }
    }

    if (this._deadParticles > 0 &&
        this._deadParticles / this.particles.length >= CONFIG.COMPACT_THRESHOLD_PARTICLES) {
      let write = 0;
      for (let read = 0; read < this.particles.length; read++) {
        if (this.particles[read].active) this.particles[write++] = this.particles[read];
      }
      this.particles.length = write;
      this._deadParticles   = 0;
    }

    // ── Boss ──────────────────────────────────────────────────────────────
    if (this.boss) {
      this.boss.update(this._FIXED_STEP, this.player);
      if (!this.boss.isAlive) {
        this.boss.alive = false;
        this.spawnParticles(this.boss.x, this.boss.y, this.boss.color, 60);
        this.audio.playEnemyDeath();
        this._addShake(CONFIG.SHAKE_MAX * 2, true);
        this.triggerHitStop(4);
        this._vibrate(40);
        this.input?.rumble?.(220, 0.5, 0.9);
        this._bossDeathBursts.push({ x: this.boss.x, y: this.boss.y, age: 0, life: 0.9, color: this.boss.color });
        DecalLayer.stampScorch(this.boss.x, this.boss.y, 130);
        if (this.wave >= CONFIG.CORRUPTION_START_WAVE) {
          this.scheduleCorruptionZone(this.boss.x, this.boss.y);
        }
        this.meta.awardCoins(this.wave * 3, 0, this.creditMultiplier || 1);
        const mult = this.getLootValueMultiplier();
        for (let bi = 0; bi < 10; bi++) this.spawnPickup(this.boss.x, this.boss.y, "xpShard", Math.round((5 + this.wave * 0.5) * mult));
        for (let bi = 0; bi < 5; bi++)  this.spawnPickup(this.boss.x, this.boss.y, "creditCell", Math.round(5 * mult * (this.creditMultiplier || 1)));
        this.totalKills++;
        const defeatedArch = this.boss.archetype;
        this.codex?.recordBossKill?.(defeatedArch);
        if (!this._bossDamagedThisFight) this.unlockMedal("untouchable");
        if (defeatedArch === "hydra" && this._hydraSuperGrazed) this.unlockMedal("hydraSlayer");
        this.boss = null;
      }
    }

    if (this._bossDeathBursts.length > 0) {
      for (let i = this._bossDeathBursts.length - 1; i >= 0; i--) {
        const b = this._bossDeathBursts[i];
        b.age += dt;
        if (b.age >= b.life) Utils.removeFast(this._bossDeathBursts, i);
      }
    }

    this.waveSystem.checkWaveCleared(this._waveContext());

    this._processEnvironmentalDestruction();

    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      this.damageNumbers[i].update(dt);
      if (this.damageNumbers[i].life <= 0) {
        DamageNumber.release(this.damageNumbers[i]);
        Utils.removeFast(this.damageNumbers, i);
      }
    }

    if (this.cameraShake > 0) {
      this._shakeTime  += dt;
      this.cameraShake *= Math.exp(-CONFIG.SHAKE_DECAY * dt);
      if (this.cameraShake < 0.05) { this.cameraShake = 0; this._shakeTime = 0; }
    }
    if (this.thudShake > 0) {
      this._thudTime  += dt;
      this.thudShake  *= Math.exp(-CONFIG.SHAKE_DECAY * dt);
      if (this.thudShake < 0.05) { this.thudShake = 0; this._thudTime = 0; }
    }
    if (this.player && this.player.alive) {
      this._lowHealthCueTimer = Math.max(0, (this._lowHealthCueTimer || 0) - dt);
      if (this.player.health / this.player.maxHealth <= CONFIG.LOW_HEALTH_THRESHOLD && this._lowHealthCueTimer <= 0) {
        this._lowHealthCueTimer = CONFIG.LOW_HEALTH_CUE_COOLDOWN;
        this.audio.playLowHealth();
      }
    }

    if (this.player && !this.player.alive && this.fsm.isNot(GameState.GAME_OVER)) {
      this.fsm.transition(GameState.GAME_OVER);
    } else {
      this._flushNextLevelUp();
    }
  }

  _flushNextLevelUp() {
    if (!this.player || !this.player.alive || this.fsm.isNot(GameState.PLAYING)) return;
    const next = this.player._pendingLevelUps.shift();
    if (!next) return;
    this._flushQueuedOnEnter = true;
    this.events.emit("player:levelup", next);
  }

  // ── Batched render pipeline ────────────────────────────────────────────────

  _draw(alpha) {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr * this.worldScale, 0, 0, this.dpr * this.worldScale, 0, 0);

    ctx.fillStyle = "#0B0D10";
    ctx.fillRect(0, 0, this.width, this.height);

    const waveLevel  = Utils.clamp(this.wave / 15, 0, 1);
    BackgroundLayer.draw(ctx, this.width, this.height, waveLevel, !!this.boss);
    DecalLayer.draw(ctx, this.width, this.height);

    ctx.save();

    {
      let ox = this._camLeadX, oy = this._camLeadY;
      if (this.cameraShake > 0.05) {
        ox += Math.sin(this._shakeTime * CONFIG.SHAKE_FREQ * Math.PI * 2)       * this.cameraShake;
        oy += Math.sin(this._shakeTime * CONFIG.SHAKE_FREQ * Math.PI * 2 + 1.5) * this.cameraShake;
      }
      if (this.thudShake > 0.05) {
        ox += Math.sin(this._thudTime * CONFIG.SHAKE_THUD_FREQ * Math.PI * 2)       * this.thudShake;
        oy += Math.sin(this._thudTime * CONFIG.SHAKE_THUD_FREQ * Math.PI * 2 + 2.1) * this.thudShake;
      }
      if (ox !== 0 || oy !== 0) ctx.translate(ox, oy);
    }

    // ── Walls (body → HP bg → HP fg, single pass per wall) ─────────────────
    for (const w of this.walls) {
      ctx.fillStyle = CONFIG.WALL_COLOR;
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = CONFIG.WALL_HP_COLOR;
      ctx.fillRect(w.x, w.y - 9, w.w, 4);
      ctx.fillStyle = this.getColor("WALL_HP_GOOD_COLOR");
      ctx.fillRect(w.x, w.y - 9, w.w * Utils.clamp(w.hp / w.maxHp, 0, 1), 4);
      this._drawEnvCrackWarning(ctx, w, w.y - 16);
    }

    // ── Crates & Pillars (indestructible environment) ─────────────────────
    if (this.crates) {
      for (const c of this.crates) {
        if (c.isPillar) {
          ctx.fillStyle   = "#0F1319";
          ctx.fillRect(c.x, c.y, c.w, c.h);
          ctx.strokeStyle = "rgba(56,217,245,0.65)";
          ctx.lineWidth   = 2;
          ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
          ctx.fillStyle = "rgba(56,217,245,0.08)";
          ctx.fillRect(c.x + c.w * 0.35, c.y, c.w * 0.3, c.h);
        } else {
          ctx.fillStyle = "#1C222C";
          ctx.fillRect(c.x, c.y, c.w, c.h);
          ctx.strokeStyle = "rgba(139,152,169,0.45)";
          ctx.lineWidth   = 1.5;
          ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
          ctx.strokeStyle = "rgba(139,152,169,0.16)";
          ctx.lineWidth   = 1;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + c.w, c.y + c.h);
          ctx.moveTo(c.x + c.w, c.y); ctx.lineTo(c.x, c.y + c.h);
          ctx.stroke();
          ctx.fillStyle = "rgba(139,152,169,0.45)";
          const rv = 3;
          for (const [rx, ry] of [[c.x+rv, c.y+rv],[c.x+c.w-rv, c.y+rv],[c.x+rv, c.y+c.h-rv],[c.x+c.w-rv, c.y+c.h-rv]]) {
            ctx.beginPath(); ctx.arc(rx, ry, rv * 0.7, 0, Math.PI * 2); ctx.fill();
          }
        }
        this._drawEnvCrackWarning(ctx, c, c.y - 9);
      }
    }

    if (this.corruptionZones.length > 0) this._drawCorruptionZones(ctx);

    // ── Powerups (batched by color) ───────────────────────────────────────
    if (this.powerups.length > 0) {
      const pulse = Math.sin(this.gameTime * 5) * 2;
      for (const pu of this.powerups) {
        ctx.fillStyle = pu.color;
        ctx.beginPath();
        ctx.moveTo(pu.x + pu.size + pulse, pu.y);
        ctx.arc(pu.x, pu.y, pu.size + pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";
      for (const pu of this.powerups) {
        const glyph = CONFIG.POWERUP_GLYPHS[pu.type];
        if (!glyph) continue;
        ctx.font = `700 ${Math.max(10, (pu.size + pulse) * 1.15)}px ${CONFIG.HUD_FONT}`;
        ctx.fillStyle = "rgba(11,13,16,0.85)";
        ctx.fillText(glyph, pu.x, pu.y + 1);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(glyph, pu.x, pu.y);
      }
      ctx.textAlign    = "left";
      ctx.textBaseline = "alphabetic";
    }

    // ── Particles ──────────────────────────────────────────────────────
    const densityT = Utils.clamp(
      (this.enemies.length - CONFIG.PARTICLE_DENSITY_CULL_START) /
      (CONFIG.PARTICLE_DENSITY_CULL_MAX - CONFIG.PARTICLE_DENSITY_CULL_START), 0, 1
    );
    const particleDensityMult = 1 - densityT * (1 - CONFIG.PARTICLE_DENSITY_MIN_ALPHA);
    for (const p of this.particles) p.draw(ctx, alpha, particleDensityMult);
    ctx.globalAlpha = 1;

    // ── Pooled Pickups (XP Shards & Credit Cells) ─────────────────────────
    for (let i = 0; i < this.pickups.length; i++) this.pickups[i].draw(ctx, alpha);

    // ── Bullet trails ─────────────────────────────────────────────────────
    this.trailMgr.draw(ctx);

    // ── Bullets: glow layer ───────────────────────────────────────────────
    for (const b of this.bullets) {
      if (!b.active) continue;
      const rx   = Utils.lerp(b.prevX, b.x, alpha);
      const ry   = Utils.lerp(b.prevY, b.y, alpha);
      const glow = GlowCache.get(b.color, b.size, b.size * 3);
      ctx.drawImage(glow.canvas, rx - glow.half, ry - glow.half);
    }
    ctx.fillStyle = "rgba(232,238,242,0.85)";
    ctx.beginPath();
    for (const b of this.bullets) {
      if (!b.active) continue;
      const rx = Utils.lerp(b.prevX, b.x, alpha);
      const ry = Utils.lerp(b.prevY, b.y, alpha);
      ctx.moveTo(rx + b.size * 0.35, ry);
      ctx.arc(rx, ry, b.size * 0.35, 0, Math.PI * 2);
    }
    ctx.fill();

    if (this._spawnPortals.length > 0) {
      for (let i = 0; i < this._spawnPortals.length; i++) {
        const sp = this._spawnPortals[i];
        const frac = Utils.clamp(sp.timer / sp.maxTimer, 0, 1);
        const rad = 36 * (0.25 + 0.75 * frac);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate((1 - frac) * Math.PI * 0.75);
        ctx.globalAlpha = 0.35 + 0.55 * (1 - frac);
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < sp.sides; k++) {
          const a = (k / sp.sides) * Math.PI * 2 - Math.PI / 2;
          const vx = Math.cos(a) * rad;
          const vy = Math.sin(a) * rad;
          k === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    for (const e of this.enemies) e.draw(ctx, alpha);

    // ── Boss ─────────────────────────────────────────────────────────────
    if (this.boss) this.boss.draw(ctx, alpha);

    if (this._bossDeathBursts.length > 0) this._drawBossDeathBursts(ctx);

    // ── Enemy HP bars (single batched pass, damaged enemies only) ──────────
    const barW = 44;
    const barH = 5;
    ctx.fillStyle = CONFIG.WALL_HP_COLOR;
    for (const e of this.enemies) {
      if (e.hp >= e.maxHp || e.maxHp <= 0) continue;
      const rx  = Utils.lerp(e.prevX, e.x, alpha);
      const ry  = Utils.lerp(e.prevY, e.y, alpha);
      ctx.fillRect(rx - barW / 2, ry - e.size - barH - 6, barW, barH);
    }
    ctx.fillStyle = this.getColor("WALL_HP_GOOD_COLOR");
    for (const e of this.enemies) {
      if (e.hp >= e.maxHp || e.maxHp <= 0) continue;
      const rx   = Utils.lerp(e.prevX, e.x, alpha);
      const ry   = Utils.lerp(e.prevY, e.y, alpha);
      ctx.fillRect(rx - barW / 2, ry - e.size - barH - 6, barW * Utils.clamp(e.hp / e.maxHp, 0, 1), barH);
    }

    // ── Ghost replay (Daily Challenge) ──────────────────────────────────────
    if (this.dailyMode && this.ghostPlayback && this.ghostPlayback.alive) this._drawGhost(ctx, alpha);

    // ── Player & World-Space Aim Reticle ────────────────────────────────────
    this.player.draw(ctx, this.input, alpha);
    this._drawAimReticle(ctx, alpha);

    // ── World-Space Damage Numbers ──────────────────────────────────────────
    if (this.damageNumbers && this.damageNumbers.length > 0) {
      ctx.save();
      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";

      ctx.font = `bold 17px ${CONFIG.HUD_FONT}`;
      ctx.fillStyle = "#FF2A5F";
      for (const dn of this.damageNumbers) {
        if (dn.life > 0 && dn.isBoss) dn.draw(ctx);
      }

      ctx.fillStyle = "#F5B82E";
      for (const dn of this.damageNumbers) {
        if (dn.life > 0 && !dn.isBoss && dn.isCrit) dn.draw(ctx);
      }

      ctx.font = `bold 14px ${CONFIG.HUD_FONT}`;
      ctx.fillStyle = "#E8EEF2";
      for (const dn of this.damageNumbers) {
        if (dn.life > 0 && !dn.isBoss && !dn.isCrit && !dn.isGraze) dn.draw(ctx);
      }

      ctx.font = `700 11px ${CONFIG.HUD_FONT_MONO}`;
      ctx.fillStyle = "#38D9F5";
      for (const dn of this.damageNumbers) {
        if (dn.life > 0 && dn.isGraze) dn.draw(ctx);
      }
      ctx.restore();
    }

    ctx.restore();

    // ── Screen-Space Pass (1:1 CSS px at DPR for razor-sharp HUD & sticks) ──
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // ── Damage vignette flash (layered edge bands, zero per-frame gradient) ─
    if (this.damageFlash > 0) {
      const a = Utils.clamp(this.damageFlash, 0, 0.72);
      const sw = this.cssWidth;
      const sh = this.cssHeight;
      const edge = Math.min(sw, sh) * 0.16;
      ctx.fillStyle = `rgba(255,77,26,${(a * 0.28).toFixed(3)})`;
      ctx.fillRect(0, 0, sw, sh);
      ctx.strokeStyle = `rgba(255,77,26,${(a * 0.65).toFixed(3)})`;
      ctx.lineWidth = edge;
      ctx.strokeRect(edge * 0.5, edge * 0.5, sw - edge, sh - edge);
    }

    this._drawTouchControls(ctx);
    this._drawEdgeChevrons(ctx);
    this.ui.drawHUD(ctx);

    if (this._glitchTimer > 0 && !this._reducedMotion) {
      const gFrac = Utils.clamp(this._glitchTimer / 0.25, 0, 1);
      ctx.save();
      ctx.globalAlpha = 0.35 * gFrac;
      for (let gi = 0; gi < 5; gi++) {
        const y = ((this.gameTime * 370 + gi * 97) % Math.max(40, this.cssHeight));
        ctx.fillStyle = gi % 2 === 0 ? "#38D9F5" : "#FF4D1A";
        ctx.fillRect(0, y, this.cssWidth, 3);
      }
      ctx.restore();
    }

    if (this.fsm.is(GameState.WAVE_TRANSITION)) {
      const countdown = Math.ceil(this._waveTransitionTimer);
      const cx = this.cssWidth / 2;
      const cy = this.cssHeight / 2;
      const bw = Math.min(360 * this.uiScale, this.cssWidth * 0.86);
      ctx.save();
      ctx.strokeStyle = "rgba(56, 217, 245, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - bw / 2, cy - 58);
      ctx.lineTo(cx + bw / 2, cy - 58);
      ctx.moveTo(cx - bw / 2, cy + 38);
      ctx.lineTo(cx + bw / 2, cy + 38);
      ctx.stroke();

      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";
      ctx.font         = `700 ${Math.round(36 * this.uiScale)}px ${CONFIG.HUD_FONT_DISPLAY}`;
      ctx.fillStyle    = "#E8EEF2";
      ctx.fillText(`// WAVE ${String(this.wave + 1).padStart(2, "0")} INCOMING`, cx, cy - 28);
      ctx.font         = `700 ${Math.round(20 * this.uiScale)}px ${CONFIG.HUD_FONT_MONO}`;
      ctx.fillStyle    = "#38D9F5";
      ctx.fillText(`T-${countdown}S`, cx, cy + 12);
      if (this._bossWarning) {
        ctx.font      = `700 ${Math.round(16 * this.uiScale)}px ${CONFIG.HUD_FONT_MONO}`;
        ctx.fillStyle = "#FF2A5F";
        ctx.fillText("// BOSS INCOMING", cx, cy + 56);
      } else if (this.pendingAnomaly) {
        ctx.font      = `700 ${Math.round(15 * this.uiScale)}px ${CONFIG.HUD_FONT_MONO}`;
        ctx.fillStyle = "#F5B82E";
        ctx.fillText(this.pendingAnomaly.label, cx, cy + 56);
      }
      ctx.restore();
    }

    if (DEBUG && this._debugHudOn) this._drawDebugHud(ctx);

    if (this._isUnofficialMirror) {
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.font = `700 11px ${CONFIG.HUD_FONT_MONO}`;
      ctx.fillStyle = "rgba(245, 184, 46, 0.24)";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("UNOFFICIAL MIRROR // OFFICIAL: LEAGUESTAR.GITHUB.IO/KRITIKSHOOT", this.cssWidth * 0.5, this.cssHeight - 36);
      ctx.restore();
    }
  }

  _drawBossDeathBursts(ctx) {
    for (const b of this._bossDeathBursts) {
      const t     = Utils.clamp(b.age / b.life, 0, 1);
      const ease  = 1 - (1 - t) * (1 - t);
      const maxR  = 220;
      const r     = 24 + ease * maxR;
      const alpha = 1 - t;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      ctx.fillStyle = this._hexA(b.color, 0.14 * alpha);
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = this._hexA(b.color, 0.38 * alpha);
      ctx.lineWidth   = 6;
      ctx.beginPath();
      ctx.arc(b.x, b.y, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();

      if (t < 0.35) {
        const coreAlpha = (1 - t / 0.35) * 0.65;
        ctx.fillStyle = `rgba(255,255,255,${coreAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 32 * (1 - t), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  _hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  _drawDebugHud(ctx) {
    let msSum = 0;
    for (const ms of this._debugFrameMs) msSum += ms;
    const avgMs = this._debugFrameMs.length ? msSum / this._debugFrameMs.length : 0;

    const lines = [
      `ms/frame: ${avgMs.toFixed(2)}  (${(1000 / (avgMs || 1)).toFixed(0)} fps)`,
      `enemies: ${this.enemies.length}   bullets: ${this.bullets.length}   particles: ${this.particles.length}`,
      `lowPowerMode: ${this._lowPowerMode}`,
      `spatialHash buckets: ${this.spatialHash._map.size}`,
    ];

    ctx.save();
    ctx.font = `600 13px ${CONFIG.HUD_FONT}`;
    const lineH  = 16;
    const padX   = 10;
    const padY   = 8;
    const boxW   = 300;
    const boxH   = padY * 2 + lines.length * lineH;
    ctx.fillStyle = "rgba(14,17,22,0.82)";
    ctx.fillRect(8, 8, boxW, boxH);
    ctx.fillStyle = "#38D9F5";
    ctx.fillText("DEV PERF (`)", 8 + padX, 8 + padY + 10);
    ctx.fillStyle = "#E8EEF2";
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 8 + padX, 8 + padY + 10 + (i + 1) * lineH);
    }
    ctx.restore();
  }

  // ── Spawning helpers ───────────────────────────────────────────────────────

  _spawnWalls() {
    this.walls   = [];
    this.crates  = [];

    const cx = this.width / 2;
    const cy = this.height / 2;
    const EXCLUSION = 90;
    const PLAYER_EXCLUSION = 110;
    const p = this.player;
    const _tooClose = (rx, ry, rw, rh) => {
      const nearX = Utils.clamp(cx, rx, rx + rw);
      const nearY = Utils.clamp(cy, ry, ry + rh);
      if (Utils.distSq(cx, cy, nearX, nearY) < EXCLUSION * EXCLUSION) return true;
      if (p) {
        const pNearX = Utils.clamp(p.x, rx, rx + rw);
        const pNearY = Utils.clamp(p.y, ry, ry + rh);
        if (Utils.distSq(p.x, p.y, pNearX, pNearY) < PLAYER_EXCLUSION * PLAYER_EXCLUSION) return true;
      }
      return false;
    };

    // ── Destructible walls (existing behaviour) ─────────────────────────────
    const wCount = Math.floor(this.rng() * 6) + 5;
    for (let i = 0; i < wCount; i++) {
      let wx, wy, w, h;
      let attempts = 0;
      do {
        w  = 100 + this.rng() * 110;
        h  = 18  + this.rng() * 28;
        wx = this.rng() * (this.width  - w - 40) + 20;
        wy = this.rng() * (this.height - h - 40) + 20;
        attempts++;
      } while (_tooClose(wx, wy, w, h) && attempts < 20);
      if (_tooClose(wx, wy, w, h)) continue;
      const hp = Math.floor(this.rng() * 5) + 3;
      this.walls.push({ x: wx, y: wy, w, h, hp, maxHp: hp });
    }

    // ── Indestructible crates / pillars ─────────────────────────────────────
    const cCount = Math.floor(this.rng() * 5) + 4;
    const margin = 60;
    for (let i = 0; i < cCount; i++) {
      let cx2, cy2, w, h;
      const isPillar = this.rng() < 0.35;
      let attempts = 0;
      do {
        w = isPillar ? 22 + this.rng() * 14 : 38 + this.rng() * 30;
        h = isPillar ? 70 + this.rng() * 50 : w * (0.8 + this.rng() * 0.4);
        cx2 = this.rng() * (this.width  - w - margin * 2) + margin;
        cy2 = this.rng() * (this.height - h - margin * 2) + margin;
        attempts++;
      } while (_tooClose(cx2, cy2, w, h) && attempts < 20);
      if (_tooClose(cx2, cy2, w, h)) continue;
      this.crates.push({ x: cx2, y: cy2, w, h, isPillar });
    }

    this._rebuildWallHash();
    this._coverBaseline = this.walls.length + this.crates.length;
  }

  _rebuildWallHash() {
    this._wallHash.clear();
    for (let i = 0; i < this._activeWallProxies.length; i++) {
      const p = this._activeWallProxies[i];
      p._rect = null;
      this._wallProxyPool.push(p);
    }
    this._activeWallProxies.length = 0;

    const _insertRect = (r) => {
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const sz = Math.sqrt(r.w * r.w + r.h * r.h) / 2;
      let proxy = this._wallProxyPool.pop();
      if (!proxy) proxy = { x: 0, y: 0, size: 0, _rect: null };
      proxy.x = cx; proxy.y = cy; proxy.size = sz; proxy._rect = r;
      this._activeWallProxies.push(proxy);
      this._wallHash.insert(proxy);
    };
    for (const w of this.walls)  _insertRect(w);
    for (const c of this.crates) _insertRect(c);
  }

  // ── Environmental Destruction ────────────────────────────────────────────

  scheduleEnvironmentalDestruction() {
    const cx = this.width  / 2;
    const cy = this.height / 2;
    const radius   = Math.min(this.width, this.height) * 0.35;
    const radiusSq = radius * radius;

    const candidates = [...this.walls, ...this.crates].filter(o => {
      if (o._envDestructAt !== undefined) return false;
      const ox = o.x + o.w / 2;
      const oy = o.y + o.h / 2;
      return Utils.distSq(ox, oy, cx, cy) <= radiusSq;
    });
    if (candidates.length === 0) return;

    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const count = Math.min(candidates.length, 1 + Math.floor(this.rng() * 2));
    const WARN_DURATION = 1.6;

    for (let i = 0; i < count; i++) {
      const target = candidates[i];
      target._envWarnStart  = this.gameTime;
      target._envDestructAt = this.gameTime + WARN_DURATION;
      this._pendingDestruction.push(target);
    }
  }

  _processEnvironmentalDestruction() {
    if (this._pendingDestruction.length === 0) return;
    let destroyedAny = false;
    for (let i = this._pendingDestruction.length - 1; i >= 0; i--) {
      const target = this._pendingDestruction[i];
      if (this.gameTime >= target._envDestructAt) {
        this.spawnParticles(target.x + target.w / 2, target.y + target.h / 2, "#FF4D1A", 14);
        this._addShake(6);
        target._envDestroyed = true;
        Utils.removeFast(this._pendingDestruction, i);
        destroyedAny = true;
      }
    }
    if (destroyedAny) {
      this.walls  = this.walls.filter(w => !w._envDestroyed);
      this.crates = this.crates.filter(c => !c._envDestroyed);
      this._rebuildWallHash();
    }
  }

  coverRemainingPct() {
    if (!this._coverBaseline) return 100;
    const current = this.walls.length + this.crates.length;
    return Math.round(Utils.clamp(current / this._coverBaseline, 0, 1) * 100);
  }

  spawnParticles(x, y, color, count = 20) {
    let n = count;
    if (this._lowPowerMode)  n = Math.round(n * 0.5);
    if (this._reducedMotion) n = Math.round(n * 0.35);
    n = Math.max(1, n);

    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.5 + 0.8;
      const p     = this.particlePool.get();
      p.init(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
        color, Math.random() * 4 + 1.5, Math.random() * 0.55 + 0.35);
      this.particles.push(p);
    }

    if (count >= 15) {
      let shards = this._lowPowerMode ? 6 : 12;
      if (this._reducedMotion) shards = Math.max(2, Math.round(shards * 0.35));
      for (let i = 0; i < shards; i++) {
        const angle = (i / shards) * Math.PI * 2;
        const speed = 6.5 + Math.random() * 2.5;
        const p     = this.particlePool.get();
        p.init(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
          "#ffffff", 2.5, 0.4 + Math.random() * 0.2);
        this.particles.push(p);
      }
    }
  }

  _drawEnvCrackWarning(ctx, obj, barY) {
    if (obj._envDestructAt === undefined) return;
    const remain = obj._envDestructAt - this.gameTime;
    if (remain <= 0) return;
    const total = obj._envDestructAt - obj._envWarnStart;
    const frac  = Utils.clamp(remain / total, 0, 1);

    const pulseSpeed = 8 + (1 - frac) * 10;
    const pulse      = 0.12 + 0.14 * Math.sin(this.gameTime * pulseSpeed);
    ctx.fillStyle = `rgba(255,77,26,${pulse})`;
    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);

    ctx.fillStyle = "rgba(20,24,31,0.6)";
    ctx.fillRect(obj.x, barY, obj.w, 4);
    ctx.fillStyle = "#FF4D1A";
    ctx.fillRect(obj.x, barY, obj.w * frac, 4);
  }

  // ── "Corruption" arena mechanic ──────────────────────────────────────────
  isInCorruption(x, y) {
    for (const z of this.corruptionZones) {
      if (Utils.distSq(x, y, z.x, z.y) <= z.radius * z.radius) return true;
    }
    return false;
  }
  _reshapeCorruptionArena(z) {
    const rSq = z.maxRadius * z.maxRadius;
    const candidates = [...this.walls, ...this.crates].filter(o => {
      if (o._envDestructAt !== undefined) return false;
      const ox = o.x + o.w / 2, oy = o.y + o.h / 2;
      return Utils.distSq(ox, oy, z.x, z.y) <= rSq;
    });
    if (candidates.length === 0) return;

    const WARN_DURATION = 1.6;
    const count = Math.min(candidates.length, 2);
    for (let i = 0; i < count; i++) {
      const target = candidates[i];
      target._envWarnStart  = this.gameTime;
      target._envDestructAt = this.gameTime + WARN_DURATION;
      this._pendingDestruction.push(target);
    }
  }
  _schedulePeriodicCorruption() {
    const margin = 80;
    let x, y, tries = 0;
    do {
      x = margin + this.rng() * (this.width  - margin * 2);
      y = margin + this.rng() * (this.height - margin * 2);
      tries++;
    } while (tries < 6 && Utils.distSq(x, y, this.player.x, this.player.y) < 200 * 200);
    this.scheduleCorruptionZone(x, y);
  }

  scheduleCorruptionZone(x, y, opts = {}) {
    const motes = [];
    for (let i = 0; i < CONFIG.CORRUPTION_MOTE_COUNT; i++) {
      motes.push({
        angleOffset: this.rng() * Math.PI * 2,
        radiusFrac:  0.35 + this.rng() * 0.6,
        speed:       (0.15 + this.rng() * 0.25) * (this.rng() < 0.5 ? 1 : -1),
        bob:         this.rng() * Math.PI * 2,
      });
    }
    this.corruptionZones.push({
      x, y,
      radius:    opts.startRadius ?? CONFIG.CORRUPTION_START_RADIUS,
      maxRadius: opts.maxRadius   ?? CONFIG.CORRUPTION_MAX_RADIUS,
      lifetime:  opts.lifetime    ?? CONFIG.CORRUPTION_LIFETIME,
      age:       0,
      motes,
      reshapesArena: opts.reshapesArena !== false,
      _reshaped: false,
    });
  }

  _triggerCorrosivePulse(x, y) {
    const p = this.player;
    if (this.gameTime < (p._corrosivePulseReadyAt || 0)) return;
    p._corrosivePulseReadyAt = this.gameTime + 1.5;
    this.scheduleCorruptionZone(x, y, { startRadius: 12, maxRadius: 44, lifetime: 3.5, reshapesArena: false });
  }

  _triggerArmorPulse() {
    const p = this.player;
    if (!p || !p.alive) return;
    const rad = 115;
    const radSq = rad * rad;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (b.active && b.isEnemy && Utils.distSq(p.x, p.y, b.x, b.y) <= radSq) {
        b.active = false;
        this.bulletPool.release(b);
        this.trailMgr.unregister(b);
        this.bullets[i] = this.bullets[this.bullets.length - 1];
        this.bullets.pop();
      }
    }
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.alive) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d <= rad && d > 0.01) {
        e._knockVx += (dx / d) * 320;
        e._knockVy += (dy / d) * 320;
      }
    }
    this.spawnParticles(p.x, p.y, "#FF4D1A", this._reducedMotion ? 4 : 18);
    DecalLayer.stampScorch(p.x, p.y, rad);
    this._addShake(5);
    this.audio?.playExplosion?.();
  }

  _loadPaceBest() {
    try {
      const raw = localStorage.getItem("ks_pace_best");
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === "object") ? parsed : {};
    } catch (e) { return {}; }
  }

  _recordPaceIfBest(wave, time) {
    if (typeof time !== "number" || !Number.isFinite(time)) return;
    const prev = this._paceBest[wave];
    if (prev === undefined) {
      this._paceIsNewBest = true;
      this._paceMaxWaveEver = Math.max(this._paceMaxWaveEver || 0, wave);
    } else if (time < prev) {
      this._paceIsNewBest = true;
    } else {
      this._paceIsNewBest = false;
      return;
    }
    this._paceBest[wave] = time;
    try { localStorage.setItem("ks_pace_best", JSON.stringify(this._paceBest)); } catch (e) {  }
  }

  _updatePaceDelta() {
    const best = this._paceBest[this.wave];
    if (best === undefined) { this._paceDeltaState = "none"; this._paceDeltaSeconds = 0; return; }
    if (this._paceIsNewBest && this.wave === this._paceMaxWaveEver) {
      this._paceDeltaState = "new"; this._paceDeltaSeconds = 0; return;
    }
    const delta = best - this.gameTime;
    this._paceDeltaState   = delta >= 0 ? "ahead" : "behind";
    this._paceDeltaSeconds = Math.abs(delta);
  }

  // ── Ghost Replay (Daily Challenge) ─────────────────────────────────────
  _recordGhostTick(dx, dy, aimAngle, shooting) {
    const rec = this.ghostRecording;
    if (!rec || !this.player || rec.samples.length >= 14400) return;
    rec.tickCounter++;
    if (rec.tickCounter % 3 !== 0) return; // ~20Hz at a 60Hz fixed step
    rec.samples.push(
      Math.round((this.player.x / this.width) * 10000) / 10000,
      Math.round((this.player.y / this.height) * 10000) / 10000,
      Math.round(aimAngle * 1000) / 1000,
      shooting ? 1 : 0,
    );
  }

  _loadGhost() {
    this.ghostPlayback = null;
    if (!this.dailyMode) return;
    if (this.rivalChallenge && this.rivalChallenge.s.length >= 4) {
      const s = this.rivalChallenge.s;
      const dequant = new Array(s.length);
      for (let i = 0; i < s.length; i += 4) {
        dequant[i]     = s[i] / 1000;
        dequant[i + 1] = s[i + 1] / 1000;
        dequant[i + 2] = s[i + 2] / 100;
        dequant[i + 3] = s[i + 3];
      }
      const sx = dequant[0] * this.width;
      const sy = dequant[1] * this.height;
      this.ghostPlayback = {
        version: 3,
        isRival: true,
        stride: this.rivalChallenge.st || 1,
        name: this.rivalChallenge.n,
        samples: dequant,
        wave: this.rivalChallenge.w,
        idx: 0, tickCounter: 0,
        dx: 0, dy: 0,
        prevX: sx, prevY: sy, nextX: sx, nextY: sy,
        prevAim: dequant[2], nextAim: dequant[2], aim: dequant[2],
        shoot: false, x: sx, y: sy, alive: true,
      };
      return;
    }
    try {
      const raw = localStorage.getItem(`ks_ghost_best_${this.dailySeedDate}`);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.samples) || data.samples.length < 4) return;
      const ver = data.version === 3 ? 3 : (data.version === 2 ? 2 : 1);
      const startX = ver === 3 ? data.samples[0] * this.width : (ver === 2 ? data.samples[0] : this.width / 2);
      const startY = ver === 3 ? data.samples[1] * this.height : (ver === 2 ? data.samples[1] : this.height / 2);
      this.ghostPlayback = {
        version: ver,
        samples: data.samples,
        wave: data.wave || 0,
        idx: 0, tickCounter: 0,
        dx: 0, dy: 0,
        prevX: startX,
        prevY: startY,
        nextX: startX,
        nextY: startY,
        prevAim: ver >= 2 ? data.samples[2] : 0,
        nextAim: ver >= 2 ? data.samples[2] : 0,
        aim: ver >= 2 ? data.samples[2] : 0,
        shoot: false,
        x: startX,
        y: startY,
        alive: true,
      };
    } catch (e) {  }
  }

  _updateGhostPlayback(dt) {
    const g = this.ghostPlayback;
    if (!g || !g.alive) return;
    if (g.version >= 2) {
      const stepInterval = 3 * (g.stride || 1);
      const stepTick = g.tickCounter % stepInterval;
      if (stepTick === 0) {
        const i = g.idx * 4;
        if (i >= g.samples.length) { g.alive = false; return; }
        g.prevX   = g.x;
        g.prevY   = g.y;
        g.prevAim = g.aim;
        g.nextX   = g.version === 3 ? g.samples[i] * this.width : g.samples[i];
        g.nextY   = g.version === 3 ? g.samples[i + 1] * this.height : g.samples[i + 1];
        g.nextAim = g.samples[i + 2];
        g.shoot   = g.samples[i + 3] === 1;
        g.idx++;
      }
      const t = (stepTick + 1) / stepInterval;
      g.x = Utils.lerp(g.prevX, g.nextX, t);
      g.y = Utils.lerp(g.prevY, g.nextY, t);
      const aimDiff = Math.atan2(Math.sin(g.nextAim - g.prevAim), Math.cos(g.nextAim - g.prevAim));
      g.aim = g.prevAim + aimDiff * t;
      g.tickCounter++;
      return;
    }
    if (g.tickCounter % 3 === 0) {
      const i = g.idx * 4;
      if (i >= g.samples.length) { g.alive = false; return; }
      g.dx = g.samples[i]; g.dy = g.samples[i + 1];
      g.aim = g.samples[i + 2]; g.shoot = g.samples[i + 3] === 1;
      g.idx++;
    }
    g.tickCounter++;
    g.prevX = g.x;
    g.prevY = g.y;
    const speed = CONFIG.PLAYER_BASE_SPEED;
    g.x = Utils.clamp(g.x + g.dx * speed * dt, 20, this.width  - 20);
    g.y = Utils.clamp(g.y + g.dy * speed * dt, 20, this.height - 20);
  }

  _saveGhostIfBest() {
    if (!this.dailyMode || !this.ghostRecording || this.ghostRecording.samples.length < 4) return;
    const key = `ks_ghost_best_${this.dailySeedDate}`;
    try {
      const prevRaw = localStorage.getItem(key);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw);
        const prevScore = (prev.wave || 0) * 100000 + (prev.gameTime || 0);
        const thisScore = this.wave * 100000 + this.gameTime;
        if (thisScore <= prevScore) return;
      }
      localStorage.setItem(key, JSON.stringify({
        version: 3,
        wave: this.wave,
        gameTime: this.gameTime,
        samples: this.ghostRecording.samples,
      }));
    } catch (e) {  }
  }

  _loadProtocols() {
    try {
      const parsed = JSON.parse(localStorage.getItem("ks_protocols") || "{}");
      return (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : {};
    } catch { return {}; }
  }

  _saveProtocols() {
    try { localStorage.setItem("ks_protocols", JSON.stringify(this._protocolsSaved || {})); } catch { }
  }

  clearEnemyBullets() {
    if (!this.bullets) return;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (b.active && b.isEnemy) {
        b.active = false;
        this.bulletPool.release(b);
        this.trailMgr.unregister(b);
        this.bullets[i] = this.bullets[this.bullets.length - 1];
        this.bullets.pop();
      }
    }
  }

  openBossRushIntermissionDraft() {
    this._bossRushIntermissionPending = true;
    this.ui.showLevelUp({ bossRushIntermission: true });
  }

  triggerBossRushVictory() {
    this.victory = true;
    this.unlockMedal("gauntletMaster");
    this.checkThreatFourMedal();
    this.fsm.transition(GameState.GAME_OVER);
  }

  unlockMedal(medalId) {
    return this.codex?.unlockMedal(medalId, this.meta, m => {
      this.ui?.showMedalToast?.(m);
    }) || null;
  }

  checkThreatFourMedal() {
    if (!this.dailyMode && this.threatLevel >= 4 && ((this.wave >= 10 && !this.bossRush) || (this.bossRush && this.victory))) {
      this.unlockMedal("threatFour");
    }
  }

  recordGraze() {
    this._runGrazes = (this._runGrazes || 0) + 1;
    this.codex?.recordGraze?.();
    if (this._runGrazes >= 20) this.unlockMedal("bulletDancer");
  }

  _updateCorruptionZones(dt) {
    if (this.protocols?.permaCorrupt) {
      while (this.corruptionZones.length < 2) {
        const margin = 90;
        let x, y, tries = 0;
        do {
          x = margin + this.worldRng() * Math.max(40, this.width - margin * 2);
          y = margin + this.worldRng() * Math.max(40, this.height - margin * 2);
          tries++;
        } while (tries < 6 && this.player && Utils.distSq(x, y, this.player.x, this.player.y) < 180 * 180);
        this.scheduleCorruptionZone(x, y, { reshapesArena: false });
      }
    }
    if (this.corruptionZones.length === 0) return;
    for (let i = this.corruptionZones.length - 1; i >= 0; i--) {
      const z = this.corruptionZones[i];
      z.age   += dt;
      const wasFullySpread = z.radius >= z.maxRadius;
      z.radius = Math.min(z.maxRadius, z.radius + CONFIG.CORRUPTION_SPREAD_RATE * dt);
      const rSq = z.radius * z.radius;
      if (!wasFullySpread && z.radius >= z.maxRadius && !z._maturedCuePlayed) {
        z._maturedCuePlayed = true;
        this.audio.playCorruptionMature();
      }

      if (z.reshapesArena && !z._reshaped && z.radius >= z.maxRadius * 0.5) {
        z._reshaped = true;
        this._reshapeCorruptionArena(z);
      }

      if (this.player.alive) {
        const dSq = Utils.distSq(this.player.x, this.player.y, z.x, z.y);
        if (dSq < rSq) {
          this._corruptionTimeThisRun = (this._corruptionTimeThisRun || 0) + dt;
          if (this._corruptionTimeThisRun >= 10) this.unlockMedal("corruptionWalker");
          if (this.player.mods?.corruptionSiphon) {
            this.player.health = Math.min(this.player.maxHealth, this.player.health + 6 * dt);
          } else if (this.player.buffs.shield <= 0) {
            this.player.health -= CONFIG.CORRUPTION_DPS * dt;
            if (this.player.health <= 0) { this.player.alive = false; this.player.health = 0; }
          }
        }
      }

      for (const e of this.spatialHash.query(z.x, z.y, z.radius)) {
        if (!e.alive) continue;
        const dSq = Utils.distSq(e.x, e.y, z.x, z.y);
        if (dSq < rSq) e.hp -= CONFIG.CORRUPTION_DPS * dt;
      }

      if (z.age >= (z.lifetime ?? CONFIG.CORRUPTION_LIFETIME)) Utils.removeFast(this.corruptionZones, i);
    }
  }

  _drawCorruptionZones(ctx) {
    for (const z of this.corruptionZones) {
      const lifetime  = z.lifetime ?? CONFIG.CORRUPTION_LIFETIME;
      const fadeStart = lifetime - CONFIG.CORRUPTION_FADE_TIME;
      const alpha = z.age > fadeStart
        ? Utils.clamp(1 - (z.age - fadeStart) / CONFIG.CORRUPTION_FADE_TIME, 0, 1)
        : 1;
      if (alpha <= 0) continue;

      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.fillStyle = "rgba(101,163,13,0.24)";
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(163,230,53,0.28)";
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();

      if (this.accessibility.shapeOnlyID) {
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth   = 2;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (this.accessibility.colorblindMode) {
        ctx.save();
        ctx.strokeStyle = "rgba(230,159,0,0.75)";
        ctx.lineWidth   = 1.5;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (const m of z.motes) {
        const angle = m.angleOffset + this.gameTime * m.speed;
        const r     = z.radius * m.radiusFrac;
        const mx    = z.x + Math.cos(angle) * r;
        const my    = z.y + Math.sin(angle) * r + Math.sin(this.gameTime * 1.5 + m.bob) * 3;
        ctx.fillStyle = "rgba(184,255,44,0.70)";
        ctx.beginPath();
        ctx.arc(mx, my, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawGhost(ctx, alpha = 1) {
    const g = this.ghostPlayback;
    const gx = Utils.lerp(g.prevX ?? g.x, g.x, alpha);
    const gy = Utils.lerp(g.prevY ?? g.y, g.y, alpha);
    const col = g.isRival ? "#F5B82E" : "#38D9F5";
    ctx.save();
    ctx.globalAlpha = 0.50;
    ctx.fillStyle   = col;
    ctx.strokeStyle = col;
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(gx + Math.cos(g.aim) * 18, gy + Math.sin(g.aim) * 18);
    ctx.lineTo(gx + Math.cos(g.aim + 2.5) * 9, gy + Math.sin(g.aim + 2.5) * 9);
    ctx.lineTo(gx + Math.cos(g.aim - 2.5) * 9, gy + Math.sin(g.aim - 2.5) * 9);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.font = `700 ${11 * this.uiScale * this.accessibility.textScale}px ${CONFIG.HUD_FONT_MONO}`;
    ctx.textAlign = "center";
    ctx.fillText(g.isRival ? g.name.toUpperCase() : "GHOST", gx, gy - 22);
    ctx.textAlign = "left";
    ctx.restore();
  }

  checkWallCollision(x, y, size) {
    if (this._wallHash) {
      const candidates = this._wallHash.query(x, y, size + 80);
      for (const proxy of candidates) {
        const r = proxy._rect;
        if (Utils.circleRect(x, y, size, r.x, r.y, r.w, r.h)) return r;
      }
      return null;
    }
    for (const w of this.walls) {
      if (Utils.circleRect(x, y, size, w.x, w.y, w.w, w.h)) return w;
    }
    if (this.crates) {
      for (const c of this.crates) {
        if (Utils.circleRect(x, y, size, c.x, c.y, c.w, c.h)) return c;
      }
    }
    return null;
  }

  flashWeaponHUD() {
    const pc = document.getElementById("weaponBtnPC");
    const mb = document.getElementById("weaponBtn");
    for (const el of [pc, mb]) {
      if (!el) continue;
      el.classList.add("is-synergy-flash");
      clearTimeout(el._synFlashTimer);
      el._synFlashTimer = setTimeout(() => el.classList.remove("is-synergy-flash"), 180);
    }
  }

  registerComboEvent(points = 1) {
    this.combo += points;
    this._comboTimer = this._comboMaxTime;
    const mult = this.getComboMultiplier();
    this.codex?.recordCombo?.(mult);
    if (mult >= 8) this.unlockMedal("signalOverdrive");
  }

  resetCombo() {
    this.combo = 0;
    this._comboTimer = 0;
  }

  getComboMultiplier() {
    if (this.combo >= 25) return 8;
    if (this.combo >= 12) return 4;
    if (this.combo >= 5)  return 2;
    return 1;
  }

  getLootValueMultiplier() {
    const mult = this.getComboMultiplier();
    return 1 + (mult - 1) / 7;
  }

  spawnPickup(x, y, type = "xpShard", value = 1) {
    const ang = this.combatRng() * Math.PI * 2;
    const spd = 90 + this.combatRng() * 100;
    const pu = this.pickupPool.get();
    pu.init(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, type, value);
    this.pickups.push(pu);
  }

  magnetizeAllPickups() {
    for (let i = 0; i < this.pickups.length; i++) {
      this.pickups[i].magnetized = true;
    }
  }

  _updatePickups(dt) {
    if (!this.pickups || this.pickups.length === 0) return;
    const p = this.player;
    const pickupRadius = 120 * (1 + (this.meta?.getBonus?.("pickupRadius") || 0));
    const snapSq = p ? (p.size + 12) * (p.size + 12) : 0;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pu = this.pickups[i];
      if (!pu.active) continue;
      pu.update(dt, p, pickupRadius, this.width, this.height);

      if (p && p.alive && Utils.distSq(p.x, p.y, pu.x, pu.y) <= snapSq) {
        if (pu.type === "creditCell") {
          this.meta.addCoins(pu.value);
        } else {
          p.addXP(pu.value);
        }
        this.audio.playPickup(this._pickupPitchStep);
        this._pickupPitchStep = Math.min(12, this._pickupPitchStep + 1);
        this._pickupPitchIdleTimer = 0.35;
        pu.active = false;
        this.pickupPool.release(pu);
        Utils.removeFast(this.pickups, i);
        continue;
      }

      if (pu.life <= 0) {
        pu.active = false;
        this.pickupPool.release(pu);
        Utils.removeFast(this.pickups, i);
      }
    }
  }

  _triggerSwapShockwave() {
    const p = this.player;
    const r = 160;
    const rSq = r * r;
    this.spawnParticles(p.x, p.y, "#38D9F5", 18);
    this._addShake(6);
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.alive) continue;
      const dSq = Utils.distSq(p.x, p.y, e.x, e.y);
      if (dSq < rSq && dSq > 0.01) {
        const ang = Math.atan2(e.y - p.y, e.x - p.x);
        e._knockVx += Math.cos(ang) * 320;
        e._knockVy += Math.sin(ang) * 320;
      }
    }
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (b.active && b.isEnemy && Utils.distSq(p.x, p.y, b.x, b.y) < rSq) {
        b.active = false;
        this.bulletPool.release(b);
        this.trailMgr.unregister(b);
        this._deadBullets++;
      }
    }
  }

  _handleEnemyDeath(enemy, index) {
    enemy.alive = false;
    if (this.combatRng() < 0.2) {
      const type = CONFIG.POWERUP_TYPES[Math.floor(this.combatRng() * CONFIG.POWERUP_TYPES.length)];
      this.powerups.push({ x: enemy.x, y: enemy.y, type, size: 12, color: CONFIG.POWERUP_COLORS[type] });
    }
    this.kills++;
    this.totalKills = (this.totalKills || 0) + 1;
    this.codex?.recordKill?.(enemy.type);
    this.registerComboEvent(1);

    if (this.player.mods?.vampireShield) {
      this.player._vampKillCounter = (this.player._vampKillCounter || 0) + 1;
      if (this.player._vampKillCounter >= 15) {
        this.player._vampKillCounter = 0;
        this.player.buffs.shield = Math.max(this.player.buffs.shield, 2.5);
      }
    }

    const mult = this.getLootValueMultiplier();
    const totalXp = Math.round((10 + Math.floor(Math.log2(this.wave + 1)) * 2) * mult);
    const shardCount = 2;
    const perShard = Math.max(1, Math.round(totalXp / shardCount));
    for (let si = 0; si < shardCount; si++) {
      this.spawnPickup(enemy.x, enemy.y, "xpShard", perShard);
    }
    if (this.combatRng() < 0.18) {
      this.spawnPickup(enemy.x, enemy.y, "creditCell", Math.max(1, Math.round(2 * mult * (this.creditMultiplier || 1))));
    }

    this.spawnParticles(enemy.x, enemy.y, enemy.color, 22);
    this.audio.playEnemyDeath();
    this._vibrate(10);
    Utils.removeFast(this.enemies, index);
  }

  getColor(key) {
    if (this.accessibility.colorblindMode && CONFIG.COLORBLIND_OVERRIDES[key] !== undefined) {
      return CONFIG.COLORBLIND_OVERRIDES[key];
    }
    return CONFIG[key];
  }

  getEnemyColor(type) {
    if (this.accessibility.colorblindMode && CONFIG.COLORBLIND_ENEMY_COLORS[type]) {
      return CONFIG.COLORBLIND_ENEMY_COLORS[type];
    }
    return (ENEMY_TYPES[type] || ENEMY_TYPES.normal).color;
  }

  _saveAccessibility() {
    try { localStorage.setItem("ks_accessibility", JSON.stringify(this.accessibility)); }
    catch {  }
  }

  _drawEdgeChevrons(ctx) {
    if (this.fsm.isNot(GameState.PLAYING)) return;
    const sw = this.cssWidth || this.width;
    const sh = this.cssHeight || this.height;
    const pad = 18;
    const minX = pad + (this.safeLeft || 0);
    const maxX = sw - pad - (this.safeRight || 0);
    const minY = pad + (this.safeTop || 0);
    const maxY = sh - pad - (this.safeBottom || 0);

    const drawChevron = (wx, wy, color) => {
      const sx = wx * this.worldScale;
      const sy = wy * this.worldScale;
      if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) return;
      const cx = Utils.clamp(sx, minX, maxX);
      const cy = Utils.clamp(sy, minY, maxY);
      const ang = Math.atan2(sy - sh * 0.5, sx - sw * 0.5);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-5, -5);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    if (this.boss && this.boss.alive) drawChevron(this.boss.x, this.boss.y, "#FF2A5F");
    if (this.enemies && this.enemies.length <= 3) {
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.alive) drawChevron(e.x, e.y, "#F5B82E");
      }
    }
  }

  _drawAimReticle(ctx, alpha) {
    const p = this.player;
    if (!p || !p.alive || this.fsm.isNot(GameState.PLAYING)) return;
    const arrowAiming = !this.input.isMobile && (
      this.input.keys["arrowup"] || this.input.keys["arrowdown"] ||
      this.input.keys["arrowleft"] || this.input.keys["arrowright"]
    );
    if (!this.input.isMobile && !this.input._mouseMoved && !arrowAiming) return;

    const px = Utils.lerp(p.prevX, p.x, alpha);
    const py = Utils.lerp(p.prevY, p.y, alpha);
    const ang = p._cachedAimAngle;
    const dist = 54;
    const rx = px + Math.cos(ang) * dist;
    const ry = py + Math.sin(ang) * dist;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(ang);
    ctx.strokeStyle = this.input.aimVectorActive
      ? "rgba(56, 217, 245, 0.90)"
      : "rgba(232, 238, 242, 0.60)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, -5);
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, 5);
    ctx.stroke();
    ctx.restore();

    const target = p._lockedTarget;
    if (target && target.alive) {
      const tx = Utils.lerp(target.prevX ?? target.x, target.x, alpha);
      const ty = Utils.lerp(target.prevY ?? target.y, target.y, alpha);
      const r = (target.size || 18) + 8;
      ctx.strokeStyle = this.input.aimVectorActive
        ? "rgba(56, 217, 245, 0.55)"
        : "rgba(255, 77, 26, 0.50)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  _drawTouchControls(ctx) {
    const input = this.input;
    if (!input || !input.isMobile) return;
    if (this.fsm.isNot(GameState.PLAYING) && this.fsm.isNot(GameState.WAVE_TRANSITION)) return;

    const sw = this.cssWidth || this.width;
    const sh = this.cssHeight || this.height;

    // Subtle Wave-1 left-side move hint while idle
    if (this.wave === 1 && this.gameTime < CONFIG.ONBOARDING_HINT_DURATION && !input.joystickActive) {
      const fade = Utils.clamp((CONFIG.ONBOARDING_HINT_DURATION - this.gameTime) / 1.5, 0, 1);
      const hx = sw * 0.16;
      const hy = sh * 0.72;
      const hr = input._stickMaxRadius();
      ctx.save();
      ctx.strokeStyle = `rgba(232, 238, 242, ${(0.22 * fade).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (input.joystickActive) {
      const ox = input.moveOriginX;
      const oy = input.moveOriginY;
      const cx = input.moveCurX;
      const cy = input.moveCurY;
      const r  = input.moveMaxRadius;

      ctx.fillStyle = "rgba(232, 238, 242, 0.08)";
      ctx.strokeStyle = "rgba(232, 238, 242, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 77, 26, 0.80)";
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    if (input.aimTouchActive) {
      const ox = input.aimOriginX;
      const oy = input.aimOriginY;
      const cx = input.aimCurX;
      const cy = input.aimCurY;
      const r  = input.aimMaxRadius;

      ctx.fillStyle = "rgba(56, 217, 245, 0.08)";
      ctx.strokeStyle = "rgba(56, 217, 245, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(56, 217, 245, 0.80)";
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _vibrate(ms) {
    if (!this.input?.isMobile) return;
    const now = performance.now();
    if (this._lastVibrateTime && now - this._lastVibrateTime < 120) return;
    this._lastVibrateTime = now;
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (e) {  }
  }

  triggerHitStop(frames) {
    const rm     = this._reducedMotion ? 0.35 : 1;
    const scaled = Math.max(1, Math.round(frames * rm));
    this._hitStopFrames = Math.max(this._hitStopFrames || 0, scaled);
    this.audio.duckAmbient(CONFIG.DUCK_HITSTOP_DEPTH, CONFIG.DUCK_HITSTOP_HOLD);
  }

  triggerDamageFlash(intensity = 1.0, big = false) {
    const rm = this._reducedMotion ? 0.35 : 1;
    this.damageFlash  = Math.min(1, this.damageFlash + 0.35 * intensity * rm);
    this._addShake(CONFIG.SHAKE_MAX * 0.6 * intensity, big);
    this.audio.duckAmbient(CONFIG.DUCK_DAMAGE_DEPTH, CONFIG.DUCK_DAMAGE_HOLD);
    this.input?.rumble?.(big ? 160 : 95, 0.35 * intensity, 0.65 * intensity);
  }

  _updateAmbientIntensity() {
    const waveLevel      = Utils.clamp(this.wave / CONFIG.AMBIENT_WAVE_DIVISOR, 0, 1);
    const densityLevel   = Utils.clamp(this.enemies.length / CONFIG.AMBIENT_DENSITY_DIVISOR, 0, 1);
    const corruptionLevel = Utils.clamp(this.corruptionZones.length / CONFIG.AMBIENT_CORRUPTION_DIVISOR, 0, 1);
    this.audio.setAmbientIntensity(
      waveLevel * CONFIG.AMBIENT_WAVE_WEIGHT +
      densityLevel * CONFIG.AMBIENT_DENSITY_WEIGHT +
      corruptionLevel * CONFIG.AMBIENT_CORRUPTION_WEIGHT
    );
  }

  _updateCameraLead(dt) {
    const p = this.player;
    if (!p || !p.alive) return;

    const aim      = p._cachedAimAngle;
    const moveDx   = p.x - p.prevX;
    const moveDy   = p.y - p.prevY;
    const moveLen  = Math.hypot(moveDx, moveDy);
    const moveDirX = moveLen > 0.001 ? moveDx / moveLen : 0;
    const moveDirY = moveLen > 0.001 ? moveDy / moveLen : 0;

    const rm = this._reducedMotion ? 0.3 : 1;
    const targetX = (Math.cos(aim) * CONFIG.CAMERA_LEAD_AIM_WEIGHT + moveDirX * CONFIG.CAMERA_LEAD_MOVE_WEIGHT)
      * CONFIG.CAMERA_LEAD_MAX * rm;
    const targetY = (Math.sin(aim) * CONFIG.CAMERA_LEAD_AIM_WEIGHT + moveDirY * CONFIG.CAMERA_LEAD_MOVE_WEIGHT)
      * CONFIG.CAMERA_LEAD_MAX * rm;

    const smooth = Math.min(1, dt * CONFIG.CAMERA_LEAD_SMOOTH);
    this._camLeadX += (targetX - this._camLeadX) * smooth;
    this._camLeadY += (targetY - this._camLeadY) * smooth;
  }

  _addShake(amount, big = false) {
    const rm     = this._reducedMotion ? 0.35 : 1;
    const scaled = amount * rm * this.accessibility.shakeIntensity;
    this.cameraShake = Math.max(this.cameraShake, scaled);
    if (big) this.thudShake = Math.max(this.thudShake, scaled);
  }

  _addSpawnPortal(x, y, type, wf) {
    const def = ENEMY_TYPES[type] || ENEMY_TYPES.normal;
    let sp = this._spawnPortalPool.pop();
    if (!sp) sp = { x: 0, y: 0, type: "normal", wf: 1, color: "#FF4D1A", sides: 4, timer: 0.75, maxTimer: 0.75 };
    sp.x = x;
    sp.y = y;
    sp.type = type;
    sp.wf = wf;
    sp.color = this.getEnemyColor(type);
    sp.sides = def.sides;
    sp.timer = 0.75;
    sp.maxTimer = 0.75;
    this._spawnPortals.push(sp);
  }

  _applyPowerup(type) {
    switch (type) {
      case "health":      this.player.health = Math.min(this.player.maxHealth, this.player.health + 35); break;
      case "xp":          this.player.addXP(30); break;
      case "shield":      this.player.buffs.shield     = 10; break;
      case "triple_shot": this.player.buffs.tripleShot = 8;  break;
      case "speed_boost": this.player.buffs.speedBoost = 7;  break;
      case "rage":        this.player.buffs.rage       = 5;  break;
      default: console.warn(`Unknown powerup type: ${type}`);
    }
  }
}


// ── _fatalErrorShown ────────────────────────────────────────────
let _fatalErrorShown = false;

function showFatalErrorOverlay(err) {
  if (_fatalErrorShown) return;
  _fatalErrorShown = true;

  try { if (window.kGame && window.kGame._rafId) cancelAnimationFrame(window.kGame._rafId); } catch {}

  const overlay = document.createElement("div");
  overlay.setAttribute("role", "alertdialog");
  overlay.setAttribute("aria-label", "Error");
  overlay.style.cssText = [
    "position:fixed", "inset:0", "z-index:99999",
    "display:flex", "flex-direction:column",
    "align-items:center", "justify-content:center",
    "gap:16px", "padding:24px", "text-align:center",
    "background:rgba(11,13,16,0.94)", "color:#E8EEF2",
    `font-family:${CONFIG.HUD_FONT}`, "font-size:20px",
  ].join(";");
  overlay.innerHTML = `
    <div>Something went wrong — reload to keep playing.</div>
    <button type="button" style="
      font:inherit; font-weight:700; padding:10px 24px; cursor:pointer;
      background:#FF4D1A; color:#0B0D10; border:none; border-radius:2px;
    ">Reload</button>`;
  overlay.querySelector("button").addEventListener("click", () => window.location.reload());
  document.body.appendChild(overlay);
}

if (typeof window !== "undefined") {
  window.addEventListener("error", e => {
    if (e.filename && !e.filename.startsWith(window.location.origin) && !e.filename.endsWith("game.js")) {
      return;
    }
    console.error("KritikShoot fatal error:", e.error || e.message, e);
    showFatalErrorOverlay(e.error || e.message);
  });

  window.addEventListener("unhandledrejection", e => {
    console.error("KritikShoot unhandled rejection:", e.reason);
    showFatalErrorOverlay(e.reason);
  });

  // =============================================================================
  // SECTION 15 — BOOTSTRAP
  // =============================================================================
  window.addEventListener("load", () => {
    try {
      window.kGame = new Game();
    } catch (err) {
      showFatalErrorOverlay(err);
    }
    if ("serviceWorker" in navigator && (
      location.protocol === "https:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1"
    )) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CONFIG, ENEMY_TYPES, WEAPON_TUNING, SHIP_CHASSIS, PROTOCOL_MODIFIERS, CODEX_MEDALS, CODEX_BESTIARY, CodexManager, drawShipHull, Utils, SpatialHash,
    GameFSM, GameState, EventBus, ObjectPool, MetaProgression,
    Bullet, WaveSystem, CombatSystem, AudioEngine, Boss, Player, Enemy,
    ASCENSION_TREE, UIManager, Pickup, STAT_UPGRADES, BUILD_MODS, DecalLayer,
  };
}
