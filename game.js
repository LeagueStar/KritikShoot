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
    health:       "#CD1C18",
    xp:           "#feca57",
    shield:       "#9400D3",
    triple_shot:  "#FFA896",
    speed_boost:  "#ED80E9",
    rage:         "#9B1313",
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
  HUD_FONT_DISPLAY:     "'Cinzel', Georgia, 'Times New Roman', serif",
  HUD_COLOR_MAIN:       "#D3D3FF",
  HUD_COLOR_HP_BG:      "rgba(42, 10, 28, 0.55)",
  HUD_COLOR_HP_FG:      "#CD1C18",
  HUD_COLOR_XP_BG:      "rgba(42, 10, 28, 0.45)",
  HUD_COLOR_XP_FG:      "#9400D3",
  WALL_COLOR:           "#2A0A1C",
  WALL_HP_COLOR:        "#2A0A1C",
  WALL_HP_GOOD_COLOR:   "#CD1C18",
  PACE_AHEAD_COLOR:  "#ED80E9",
  PACE_BEHIND_COLOR: "#FFA896",
  PACE_NEW_COLOR:    "#ED80E9",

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
  { type: "rusher",   cost: 1, unlockWave: 1, weight: 4 },
  { type: "fast",     cost: 2, unlockWave: 2, weight: 3 },
  { type: "ranged",   cost: 2, unlockWave: 3, weight: 3 },
  { type: "spread",   cost: 2, unlockWave: 4, weight: 2 },
  { type: "exploder", cost: 3, unlockWave: 5, weight: 2 },
  { type: "tank",     cost: 3, unlockWave: 6, weight: 1 },
]);

// ── ENEMY_TYPES ─────────────────────────────────────────────────
const ENEMY_TYPES = Object.freeze({
  normal: {
    color: "#CD1C18", baseSize: 20, speed: CONFIG.BASE_ENEMY_SPEED,
    hpMul: 1.0, shootDelay: 2.0, sides: 4, rotSpeed: 1.2,
  },
  rusher: {
    color: "#9B1313", baseSize: 14, speed: 240,
    hpMul: 0.4, shootDelay: 99, sides: 3, rotSpeed: 4.0,
    meleeCooldown: 0.4, meleeDamageMult: 1.0,
  },
  fast: {
    color: "#FFA896", baseSize: 16, speed: 185,
    hpMul: 0.6, shootDelay: 1.5, sides: 3, rotSpeed: 4.0,
  },
  ranged: {
    color: "#ED80E9", baseSize: 18, speed: 60,
    hpMul: 0.8, shootDelay: 1.2, sides: 8, rotSpeed: 1.2,
    preferredDistMul: 260,
  },
  spread: {
    color: "#9B1313", baseSize: 20, speed: 70,
    hpMul: 1.0, shootDelay: 2.5, sides: 5, rotSpeed: 1.2,
  },
  exploder: {
    color: "#E66257", baseSize: 22, speed: 105,
    hpMul: 1.0, shootDelay: 4.0, sides: 4, rotSpeed: 1.2,
  },
  tank: {
    color: "#9400D3", baseSize: 30, speed: 40,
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
});

// ── ASCENSION_LEVELS ────────────────────────────────────────────
const ASCENSION_LEVELS = Object.freeze([10, 20, 30]);

const ASCENSION_TREE = {
  ricochet: {
    id: "ricochet", weapon: "default", masteryId: "ricochetMastery",
    label: "\u{1F501} Ricochet Rounds",
    desc: "Gun bullets bounce off one wall instead of dying on contact.",
    tier2: [
      { id: "ricochetChain",   label: "\u{1F300} Chain Ricochet",     desc: "Bullets bounce off two walls instead of one." },
      { id: "ricochetCorrupt", label: "\u{2623}\u{FE0F} Volatile Ricochet", desc: "Bullets gain an extra bounce while inside a corruption zone." },
    ],
    tier3: { label: "\u{1F525} Ricochet Mastery", desc: "Your ricochet path reaches its final form." },
  },
  detonatorPellets: {
    id: "detonatorPellets", weapon: "spread", masteryId: "detonatorMastery",
    label: "\u{1F4A3} Detonator Pellets",
    desc: "Shotgun pellets chain-explode in a small radius on enemy kill.",
    tier2: [
      { id: "detonatorWide",    label: "\u{1F4A5} Wide Blast",       desc: "Chain-explosion radius +60%." },
      { id: "detonatorCorrupt", label: "\u{2623}\u{FE0F} Corrosive Blast", desc: "Explosions inside a corruption zone deal double damage." },
    ],
    tier3: { label: "\u{1F525} Detonator Mastery", desc: "Your detonator path reaches its final form." },
  },
  beamSplit: {
    id: "beamSplit", weapon: "laser", masteryId: "beamMastery",
    label: "\u{1F374} Beam Split",
    desc: "Laser bolts fork into two thinner beams on their first pierce.",
    tier2: [
      { id: "beamTriple",  label: "\u{1F531} Triple Split",     desc: "Laser forks into three beams instead of two." },
      { id: "beamCorrupt", label: "\u{2623}\u{FE0F} Amplified Beam", desc: "Beams pierce one extra enemy while inside a corruption zone." },
    ],
    tier3: { label: "\u{1F525} Beam Mastery", desc: "Your beam path reaches its final form." },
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

const BUILD_MODS = Object.freeze([
  {
    id: "corrosiveRounds", minLevel: 3,
    label: "\u{2623}\u{FE0F} Corrosive Rounds",
    desc: "Kills leave a small corruption pulse that burns nearby enemies. -10% damage.",
  },
  {
    id: "kineticOverload", minLevel: 3,
    label: "\u{1F3B1} Kinetic Overload",
    desc: "25% chance for a non-crit hit to ricochet into the next enemy. -5% crit chance.",
  },
  {
    id: "glassCannonCore", minLevel: 3,
    label: "\u{1F480} Glass Cannon Core",
    desc: "+40% damage. -25% max health.",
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

    lineIntersectsRect(x0, y0, x1, y1, rx, ry, rw, rh) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    let tMin = 0, tMax = 1;
    const checks = [
      [-dx, -(rx - x0)],
      [ dx,   rx + rw - x0],
      [-dy, -(ry - y0)],
      [ dy,   ry + rh - y0],
    ];
    for (const [p, q] of checks) {
      if (p === 0) { if (q < 0) return false; continue; }
      const r = q / p;
      if (p < 0) { if (r > tMax) return false; if (r > tMin) tMin = r; }
      else        { if (r < tMin) return false; if (r < tMax) tMax = r; }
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
    octx.strokeStyle = "rgba(148,0,211,0.06)";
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
      ? "rgba(148,0,211,0.25)"
      : `rgba(42,10,28,${(0.35 + waveLevel * 0.25).toFixed(3)})`;
    if (!this._vignette || this._vignette.key !== color) this._buildVignette(color);
    ctx.drawImage(this._vignette.canvas, 0, 0, width, height);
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
  constructor() {
    this._ctx = null;
    this._noiseBuffer = null;
    try { this.muted = localStorage.getItem("ks_muted") === "true"; }
    catch { this.muted = false; }
    this._ambientNodes = null;
    this._ambientLevel = 0;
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
    if (this._ctx && this._ctx.state === "running") {
      try { this._ctx.suspend(); } catch {}
    }
  }

  resume() {
    if (this._ctx && this._ctx.state === "suspended" && !this.muted) {
      try { this._ctx.resume(); } catch {}
    }
  }

  _getCtx() {
    if (!this._ctx) {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this._ctx.state === "suspended") this._ctx.resume();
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
      gain.connect(ctx.destination);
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
    if (this._ambientNodes) {
      const ctx = this._ambientNodes.gain.context;
      const target = this.muted ? 0 : this._ambientLevel * CONFIG.AMBIENT_MAX_GAIN;
      this._ambientNodes.gain.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.3);
    }
  }

  startAmbient() {
    if (this._ambientNodes) return;
    try {
      const ctx = this._getCtx();

      const master = ctx.createGain();
      master.gain.setValueAtTime(this.muted ? 0 : 0, ctx.currentTime);
      master.connect(ctx.destination);

      const mk = (freq, type, gainVal) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        const g = ctx.createGain();
        g.gain.setValueAtTime(gainVal, ctx.currentTime);
        osc.connect(g);
        g.connect(master);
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
      lfoGain.connect(master.gain);
      lfo.start(ctx.currentTime);

      this._ambientNodes = { gain: master, oscA, oscB, oscC, lfo, lfoGain };
      this.setAmbientIntensity(this._ambientLevel);
    } catch (e) {  }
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
      noiseGain.connect(ctx.destination);
      src.start(ctx.currentTime, 0, 0.15);
      src.onended = () => noiseGain.disconnect();
      return osc;
    }, 0.31);
  }

  playEnemyDeath() {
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

  playSpread() {
    this._play((ctx, gain) => {
      let firstOsc = null;
      for (const freq of [320, 295]) {
        const osc = ctx.createOscillator();
        osc.type  = "triangle";
        osc.frequency.setValueAtTime(this._jitter(freq), ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(this._jitter(80, 0.1), ctx.currentTime + 0.14);
        const g2  = ctx.createGain();
        g2.gain.setValueAtTime(0.18, ctx.currentTime);
        g2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
        osc.connect(g2);
        g2.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.15);
        osc.onended = () => g2.disconnect();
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
        g.connect(ctx.destination);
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
        g.connect(ctx.destination);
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
      g.connect(ctx.destination);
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
        g.connect(ctx.destination);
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
      label:   "⚡ Fire Rate",
      desc:    "+5% fire rate per tier",
      maxTier: 5,
      cost:    tier => 40 + tier * 20,
      bonus:   tiers => tiers * 0.01,
    },
    {
      id:      "health",
      label:   "❤ Max HP",
      desc:    "+25 max HP per tier",
      maxTier: 8,
      cost:    tier => 30 + tier * 15,
      bonus:   tiers => tiers * 25,
    },
    {
      id:      "damage",
      label:   "💥 Damage",
      desc:    "+5 damage per tier",
      maxTier: 6,
      cost:    tier => 50 + tier * 25,
      bonus:   tiers => tiers * 5,
    },
    {
      id:      "speed",
      label:   "🏃 Move Speed",
      desc:    "+15 speed per tier",
      maxTier: 5,
      cost:    tier => 35 + tier * 20,
      bonus:   tiers => tiers * 15,
    },
    {
      id:      "bulletSpeed",
      label:   "🚀 Bullet Speed",
      desc:    "+40 bullet speed per tier",
      maxTier: 4,
      cost:    tier => 45 + tier * 20,
      bonus:   tiers => tiers * 40,
    },
    {
      id:      "startShield",
      label:   "🛡 Starting Ward",
      desc:    "+3s of starting shield per tier — a cushion for the opening seconds of every run",
      maxTier: 3,
      cost:    tier => 60 + tier * 30,
      bonus:   tiers => tiers * 3,
    },
    {
      id:      "pickupRadius",
      label:   "🧲 Magnetism",
      desc:    "+15% powerup pickup radius per tier — fewer risky detours to grab drops",
      maxTier: 4,
      cost:    tier => 35 + tier * 18,
      bonus:   tiers => tiers * 0.15,
    },
    {
      id:      "startWeapon",
      label:   "🔫 Loadout Swap",
      desc:    "One-time: every run now starts with Shotgun equipped instead of the default Gun",
      maxTier: 1,
      cost:    () => 150,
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

  awardCoins(wave, gameTime) {
    const earned = wave * 10 + Math.floor(gameTime / 5);
    this.setCoins(this.getCoins() + earned);
    return earned;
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
    this._ricocheted = false;
    this._ricochetCount = 0;
    this._ricochetBoosted = false;
    this._corruptPierceGranted = false;
    this._kineticBounced = false;
    this._forked     = false;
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


// ── Player ──────────────────────────────────────────────────────
class Player {
  constructor(game) {
    this.game = game;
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
    this.health = CONFIG.PLAYER_BASE_HEALTH;

    this.stats    = { level: 1, xp: 0, xpToNext: 100 };
    this.upgrades = { speed: 0, health: 0, damage: 0, fireRate: 0, bulletSpeed: 0, critChance: 0, lifesteal: 0 };
    this.buffs    = { shield: this.game.meta.getBonus("startShield"), tripleShot: 0, speedBoost: 0, rage: 0 };
    this._lastShot = 0;

    this.mods = {};
    this._ascensionLevelsSeen = new Set();

    this.weapon   = (this.game.meta.getBonus("startWeapon") > 0) ? "spread" : "default";

    this.weaponShots = { default: 0, spread: 0, laser: 0 };

    this._cachedAimAngle = 0;
    this._autoAimTarget = null;
    this._autoAimLockTimer = 0;
    this._lockedTarget = null;

    this.health = this.maxHealth;
  }

  get hurtboxSize() { return this.game.input?.isMobile ? this.size * 0.8 : this.size; }
  get maxHealth()  {
    let h = CONFIG.PLAYER_BASE_HEALTH + this.upgrades.health * 20 + this.game.meta.getBonus("health");
    if (this.mods.glassCannonCore) h *= 0.75;
    return h;
  }
  get speed()      { return Math.min(800, CONFIG.PLAYER_BASE_SPEED + (this.upgrades.speed * 30) + (this.buffs.speedBoost > 0 ? 150 : 0) + this.game.meta.getBonus("speed")); }
  get damage()     {
    let d = CONFIG.PLAYER_BASE_DAMAGE + (this.upgrades.damage * 2) + this.game.meta.getBonus("damage");
    if (this.mods.glassCannonCore)  d *= 1.4;
    if (this.mods.corrosiveRounds)  d *= 0.9;
    return d;
  }
  get shootDelay() {
    const baseDelay = Math.max(0.05, CONFIG.PLAYER_SHOOT_DELAY - (this.upgrades.fireRate * 0.02) - this.game.meta.getBonus("fireRate"));
    return baseDelay * (WEAPON_TUNING[this.weapon]?.fireRateMult || 1);
  }
  get bulletSpd()  { return CONFIG.PLAYER_BULLET_SPEED + (this.upgrades.bulletSpeed * 30) + this.game.meta.getBonus("bulletSpeed"); }
  get critChance() {
    let c = this.upgrades.critChance * 0.05;
    if (this.mods.kineticOverload) c = Math.max(0, c - 0.05);
    return c;
  }
  get lifesteal()  { return this.upgrades.lifesteal  * 0.05; }

  static SYNERGY_TIER = 3;

  getSynergies() {
    const u = this.upgrades;
    return {
      piercingOverload: this.weapon === "laser" && u.critChance >= Player.SYNERGY_TIER,
      vampiricRage: this.buffs.rage > 0 && u.lifesteal >= Player.SYNERGY_TIER,
      overchargedBeam: this.weapon === "laser" && u.fireRate >= Player.SYNERGY_TIER,
    };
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

  update(dt, input) {
    if (!this.alive) return;

    this.prevX = this.x;
    this.prevY = this.y;

    this._cachedAimAngle = this._computeAimAngle(input, dt);
    for (const key in this.buffs) {
      if (this.buffs[key] > 0) this.buffs[key] = Math.max(0, this.buffs[key] - dt);
    }

    let dx = 0, dy = 0;
    if (input.joystickActive) {
      dx = input.joystickX;
      dy = input.joystickY;
    } else {
      if (input.keys["w"]) dy -= 1;
      if (input.keys["s"]) dy += 1;
      if (input.keys["a"]) dx -= 1;
      if (input.keys["d"]) dx += 1;
    }

    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }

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
    this.game._recordGhostTick(dx, dy, this._cachedAimAngle, wantsShoot);

    const nx = this.x + dx * this.speed * dt;
    const ny = this.y + dy * this.speed * dt;
    if (!this.game.checkWallCollision(nx, this.y, this.size)) this.x = nx;
    if (!this.game.checkWallCollision(this.x, ny, this.size)) this.y = ny;

    this.x = Utils.clamp(this.x, this.size, this.game.width  - this.size);
    this.y = Utils.clamp(this.y, this.size, this.game.height - this.size);

    if (wantsShoot && (this.game.gameTime - this._lastShot) >= this.shootDelay) {
      input._shootBuffer = false;
      this._shoot(input);
    }
  }

  _shoot(input) {
    this._lastShot = this.game.gameTime;
    const audio    = this.game.audio;

    const angle = this._cachedAimAngle;

    this.weaponShots[this.weapon] = (this.weaponShots[this.weapon] || 0) + 1;

    // ── Weapon dispatch ────────────────────────────────────────────────────
    const rng = this.game.rng;
    if (this.weapon === "spread") {
      const T = WEAPON_TUNING.spread;
      audio.playSpread();
      for (let i = 0; i < T.pellets; i++) {
        const spreadOff = (i / (T.pellets - 1) - 0.5) * T.spreadHalfAngle * 2;
        const ang    = angle + spreadOff;
        const isCrit = rng() < this.critChance;
        const isRage = this.buffs.rage > 0;
        const dmg    = ((isRage || isCrit) ? this.damage * T.critRageDamageMult : this.damage) * T.damageMult;
        const color  = isCrit ? "#ED80E9" : isRage ? "#D3D3FF" : "#FFA896";
        const velMul = T.velocitySpreadMin + rng() * T.velocitySpreadRange;
        const b      = this.game.bulletPool.get();
        b.init(this.x, this.y,
          Math.cos(ang) * this.bulletSpd * velMul,
          Math.sin(ang) * this.bulletSpd * velMul,
          (isCrit ? T.bulletSizeCrit : T.bulletSizeNormal), color, dmg, false, false, T.maxPierce, "spread", isCrit);
        this.game.bullets.push(b);
        this.game.trailMgr.register(b, b.color);
      }
      return;
    }

    if (this.weapon === "laser") {
      const T = WEAPON_TUNING.laser;
      audio.playLaser();
      const synergy = this.getSynergies();
      const isCrit = rng() < this.critChance;
      const isRage = this.buffs.rage > 0;
      let   dmg    = (isRage || isCrit) ? this.damage * T.critMultiplier : this.damage * T.baseMultiplier;
      if (synergy.overchargedBeam) {
        dmg *= 1 + (this.upgrades.fireRate - Player.SYNERGY_TIER + 1) * T.overchargedBeamBonusPerTier;
      }
      const color  = "#FFA896";
      const b      = this.game.bulletPool.get();
      const maxPierce = (synergy.piercingOverload && isCrit) ? T.maxPiercePiercingOverload : T.maxPierceBase;
      b.init(this.x, this.y,
        Math.cos(angle) * this.bulletSpd * T.velocityMultiplier,
        Math.sin(angle) * this.bulletSpd * T.velocityMultiplier,
        (isCrit ? T.bulletSizeCrit : T.bulletSizeNormal), color, dmg, false, true, maxPierce, "laser", isCrit);
      this.game.bullets.push(b);
      this.game.trailMgr.register(b, b.color);
      return;
    }

    // ── Default gun (original logic, tripleShot buff preserved) ───────────
    const T = WEAPON_TUNING.default;
    audio.playShoot();
    const baseAngles = (this.buffs.tripleShot > 0)
      ? [angle, angle - T.tripleShotSpreadAngle, angle + T.tripleShotSpreadAngle]
      : [angle];

    for (const ang of baseAngles) {
      const isCrit = rng() < this.critChance;
      const isRage = this.buffs.rage > 0;
      const dmg    = (isRage || isCrit) ? this.damage * T.critRageDamageMult : this.damage;
      const color  = isCrit ? "#ED80E9" : isRage ? "#D3D3FF" : "#FFA896";
      const size   = isCrit ? T.bulletSizeCrit : T.bulletSizeNormal;

      const b = this.game.bulletPool.get();
      b.init(this.x, this.y, Math.cos(ang) * this.bulletSpd, Math.sin(ang) * this.bulletSpd, size, color, dmg, false, false, T.maxPierce, "default", isCrit);
      this.game.bullets.push(b);
      this.game.trailMgr.register(b, b.color);
    }
  }

  applyUpgrade(type) {
    if (!type || !(type in this.upgrades)) return false;
    this.upgrades[type]++;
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

  addXP(amount) {
    this.stats.xp += amount;
    if (this.stats.xp >= this.stats.xpToNext) {
      this.stats.level++;
      this.stats.xp      -= this.stats.xpToNext;
      this.stats.xpToNext = Math.floor(this.stats.xpToNext * 1.2);
      this.game._vibrate(25);
      const ascension = ASCENSION_LEVELS.includes(this.stats.level) && !this._ascensionLevelsSeen.has(this.stats.level);
      if (ascension) this._ascensionLevelsSeen.add(this.stats.level);
      this.game.events.emit("player:levelup", { level: this.stats.level, ascension });
    }
  }

    draw(ctx, input, alpha) {
    if (!this.alive) return;

    const rx = Utils.lerp(this.prevX, this.x, alpha);
    const ry = Utils.lerp(this.prevY, this.y, alpha);

    const angle = this._cachedAimAngle;

    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(angle);

    const s = this.size;

    if (this.buffs.shield > 0) {
      ctx.strokeStyle = "rgba(148,0,211,0.22)";
      ctx.lineWidth   = 8;
      ctx.beginPath();
      ctx.arc(0, 0, s + 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(148,0,211,0.72)";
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
    ctx.fillStyle = `rgba(205,28,24,${(0.55 * flicker).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(-s * 0.22,  s * 0.18);
    ctx.lineTo(-s * 1.1 * flicker, 0);
    ctx.lineTo(-s * 0.22, -s * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(255,168,150,${(0.85 * flicker).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(-s * 0.22,  s * 0.10);
    ctx.lineTo(-s * 0.72 * flicker, 0);
    ctx.lineTo(-s * 0.22, -s * 0.10);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo( s * 1.1,   0);
    ctx.lineTo( s * 0.1,   s * 0.18);
    ctx.lineTo(-s * 0.35,  s * 0.85);
    ctx.lineTo(-s * 0.5,   s * 0.22);
    ctx.lineTo(-s * 0.22,  0);
    ctx.lineTo(-s * 0.5,  -s * 0.22);
    ctx.lineTo(-s * 0.35, -s * 0.85);
    ctx.lineTo( s * 0.1,  -s * 0.18);
    ctx.closePath();

    ctx.fillStyle = this.color;
    ctx.fill();

    ctx.strokeStyle = "rgba(20,4,13,0.8)";
    ctx.lineWidth   = 1.5;
    ctx.stroke();

    ctx.fillStyle = "rgba(211,211,255,0.55)";
    ctx.beginPath();
    ctx.ellipse(s * 0.45, 0, s * 0.18, s * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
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
    this.color      = game.getEnemyColor(type);
    this.size       = def.baseSize;
    this.speed      = def.speed;
    this.hp         = baseHp * def.hpMul;
    this.shootDelay = def.shootDelay;

    if (def.preferredDistMul !== undefined) {
      this._preferredDist = def.preferredDistMul;
      this.orbitDirection = game.rng() < 0.5 ? 1 : -1;
    }
    if (def.meleeCooldown !== undefined) {
      this.meleeCooldown   = def.meleeCooldown;
      this.meleeDamageMult = def.meleeDamageMult;
    }

    this.maxHp = this.hp;
    this._hitFlash = 0;
  }

    _hasLineOfSight(player) {
    return Utils.hasLineOfSight(this.game, this.x, this.y, player.x, player.y);
  }

  update(dt, player) {
    this.prevX = this.x;
    this.prevY = this.y;
    if (this._hitFlash > 0) this._hitFlash = Math.max(0, this._hitFlash - dt);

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
    const len = Math.hypot(sdx, sdy);
    if (len > 0.001) { sdx = (sdx / len) * this.speed; sdy = (sdy / len) * this.speed; }

    const nx = this.x + sdx * dt;
    const ny = this.y + sdy * dt;
    if (!this.game.checkWallCollision(nx, this.y, this.size)) this.x = nx;
    if (!this.game.checkWallCollision(this.x, ny, this.size)) this.y = ny;

    if ((this.type === "tank" || this.type === "rusher") && player.alive) {
      const meleeDSq = Utils.distSq(this.x, this.y, player.x, player.y);
      const meleeMinD = this.size + player.hurtboxSize;
      if (meleeDSq < meleeMinD * meleeMinD) {
        const sinceLastMelee = this.game.gameTime - this._lastMeleeHit;
        if (sinceLastMelee >= this.meleeCooldown) {
          this._lastMeleeHit = this.game.gameTime;
          if (player.buffs.shield <= 0) {
            player.health -= this.damage * this.meleeDamageMult;
            this.game.triggerDamageFlash(this.type === "tank" ? 1.2 : 0.8);
            this.game.audio.playPlayerHit();
            this.game._vibrate(20);
            if (player.health <= 0) { player.alive = false; player.health = 0; }
          }
        }
      }
    }

    const timeSinceShot = this.game.gameTime - this._lastShot;
    const canFire = (this.type === "ranged")
      ? timeSinceShot >= this.shootDelay && this._hasLineOfSight(player)
      : timeSinceShot >= this.shootDelay && !this.game.checkWallCollision(this.x, this.y, this.size);

    if (canFire) {
      this._lastShot = this.game.gameTime;

      if (this.type === "exploder") {
        this.game.spawnParticles(this.x, this.y, this.color, 35);
        this.hp = 0;
        this.game.triggerHitStop(2);
        const blastRadSq = 105 * 105;
        const dSq        = Utils.distSq(this.x, this.y, player.x, player.y);
        if (dSq < blastRadSq && player.alive && player.buffs.shield <= 0) {
          const falloff = 1 - (Math.sqrt(dSq) / Math.sqrt(blastRadSq));
          player.health -= this.damage * 2 * falloff;
          this.game.triggerDamageFlash(1.5, true);
          this.game.audio.playPlayerHit();
          this.game._vibrate(30);
          this.game._addShake(CONFIG.SHAKE_MAX * 1.5, true);
          if (player.health <= 0) { player.alive = false; player.health = 0; }
        }
        return;
      }

      if (this.type === "tank" || this.type === "rusher") return;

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
  }

  draw(ctx, alpha) {
    const rx   = Utils.lerp(this.prevX, this.x, alpha);
    const ry   = Utils.lerp(this.prevY, this.y, alpha);
    const s    = this.size;
    const t    = this.game.gameTime;

    const glow = GlowCache.get(this.color, s, s * 1.4);
    ctx.drawImage(glow.canvas, rx - glow.half, ry - glow.half);

    ctx.save();
    ctx.translate(rx, ry);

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

    ctx.fillStyle   = "rgba(20,4,13,0.7)";
    ctx.fill();
    const shapeOnlyID = this.game.accessibility.shapeOnlyID;
    const flashing = this._hitFlash > 0;
    ctx.strokeStyle = flashing ? "#FFFFFF" : this.color;
    ctx.lineWidth   = shapeOnlyID ? 4 : (flashing ? 3 : 2.5);
    ctx.stroke();
    if (shapeOnlyID) {
      ctx.lineWidth   = 1.5;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
    }

    ctx.fillStyle   = flashing ? "#FFFFFF" : this.color;
    ctx.globalAlpha = flashing ? 0.9 : (0.5 + Math.sin(t * 6 + this.x) * 0.25);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.restore();
  }
}


// ── Boss ────────────────────────────────────────────────────────
class Boss {
  constructor(game) {
    this.game   = game;
    this.x      = game.width  / 2;
    this.y      = -80;
    this.prevX  = this.x;
    this.prevY  = this.y;
    this.alive  = true;
    this.size   = 52;
    this.color  = "#9400D3";
    this.speed  = 80;

    const wf    = Math.max(1, Math.log(game.wave + 1));
    this.maxHp  = 800 + game.wave * 120;
    this.hp     = this.maxHp;
    this.damage = 20 + Math.floor(wf * 4);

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
    this._shootInterval = 0.18;
    this._burstShots    = 0;
    this._burstTarget   = 16;
    this._hitFlash      = 0;
  }

  get isAlive() { return this.hp > 0; }

    _hasLineOfSight(player) {
    return Utils.hasLineOfSight(this.game, this.x, this.y, player.x, player.y);
  }

  update(dt, player) {
    this.prevX = this.x;
    this.prevY = this.y;
    if (this._hitFlash > 0) this._hitFlash = Math.max(0, this._hitFlash - dt);

    switch (this._phase) {

      // ── ENTER: glide to arena centre ──────────────────────────────────────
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

      // ── RADIAL: fire expanding rings of bullets ────────────────────────────
      case "radial": {
        this._phaseTimer += dt;
        const sinceShot = this.game.gameTime - this._lastShot;
        if (sinceShot >= this._shootInterval && this._burstShots < this._burstTarget) {
          this._lastShot = this.game.gameTime;
          this._burstShots++;
          const offset = (this._burstShots / this._burstTarget) * Math.PI * 0.5;
          const rings  = 12 + this._radialCount * 2;
          const mobileBulletMult = this.game.input?.isMobile ? 0.9 : 1;
          for (let i = 0; i < rings; i++) {
            const ang = (i / rings) * Math.PI * 2 + offset;
            const spd = (220 + this._radialCount * 18) * mobileBulletMult;
            const b   = this.game.bulletPool.get();
            b.init(this.x, this.y,
              Math.cos(ang) * spd, Math.sin(ang) * spd,
              6, "#9400D3", this.damage, true);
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

      // ── REST: short pause then telegraph charge ────────────────────────────
      case "rest": {
        this._phaseTimer += dt;

        const sinceShot = this.game.gameTime - this._lastShot;
        if (sinceShot >= 0.55 && this._phaseTimer < 1.2 && this._hasLineOfSight(player)) {
          this._lastShot = this.game.gameTime;
          const shootAngle = Math.atan2(player.y - this.y, player.x - this.x);
          const bSpd = 280 * (this.game.input?.isMobile ? 0.9 : 1);
          for (let i = -1; i <= 1; i++) {
            const ang = shootAngle + i * 0.18;
            const b   = this.game.bulletPool.get();
            b.init(this.x, this.y,
              Math.cos(ang) * bSpd, Math.sin(ang) * bSpd,
              6, "#FFA896", this.damage * 0.7, true);
            this.game.bullets.push(b);
            this.game.trailMgr.register(b, b.color);
          }
        }

        if (this._phaseTimer >= 1.4) {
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

      // ── TELEGRAPH: flash yellow for 1.2 s before charging ─────────────────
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
        }
        break;
      }

      // ── DASH: fast linear charge in the locked direction ─────────────────
      case "dash": {
        this._phaseTimer += dt;
        const dashSpeed = this.speed * 7.5;
        const nx = this.x + this._dashDx * dashSpeed * dt;
        const ny = this.y + this._dashDy * dashSpeed * dt;

        if (player.alive) {
          const dSq = Utils.distSq(nx, ny, player.x, player.y);
          if (dSq < (this.size + player.hurtboxSize) ** 2) {
            if (player.buffs.shield <= 0) {
              player.health -= this.damage * 3;
              this.game.triggerDamageFlash(2.0, true);
              this.game.audio.playPlayerHit();
              this.game._vibrate(30);
              if (player.health <= 0) { player.alive = false; player.health = 0; }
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

  _startRadial() {
    this._phase        = "radial";
    this._phaseTimer   = 0;
    this._burstShots   = 0;
    this._burstTarget  = 14 + this._radialCount * 2;
    this._lastShot     = this.game.gameTime;
  }

  draw(ctx, alpha) {
    const rx = Utils.lerp(this.prevX, this.x, alpha);
    const ry = Utils.lerp(this.prevY, this.y, alpha);
    const s  = this.size;
    const t  = this.game.gameTime;

    const drawColor = (this._phase === "telegraph" && this._flashToggle) ? "#ED80E9" : this.color;

    const glow = GlowCache.get(drawColor, s, s * 1.8);
    ctx.drawImage(glow.canvas, rx - glow.half, ry - glow.half);

    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(t * 0.6);

    const outer = s;
    const inner = s * 0.45;
    const pts   = 8;
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r   = i % 2 === 0 ? outer : inner;
      const ang = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
      i === 0 ? ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r)
              : ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.fillStyle   = "rgba(20,4,13,0.82)";
    ctx.fill();
    const shapeOnlyID = this.game.accessibility.shapeOnlyID;
    const flashing = this._hitFlash > 0;
    ctx.strokeStyle = flashing ? "#FFFFFF" : drawColor;
    ctx.lineWidth   = shapeOnlyID ? 5 : (flashing ? 4 : 3.5);
    ctx.stroke();
    if (shapeOnlyID) {
      ctx.lineWidth   = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
    }

    ctx.fillStyle   = flashing ? "#FFFFFF" : drawColor;
    ctx.globalAlpha = flashing ? 0.92 : (0.55 + Math.sin(t * 8) * 0.3);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.restore();

    const barW = s * 3.5;
    const barH = 10;
    const barX = rx - barW / 2;
    const barY = ry - s - barH - 14;
    const hpR  = Utils.clamp(this.hp / this.maxHp, 0, 1);
    ctx.fillStyle = "rgba(148,0,211,0.3)";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = "#9400D3";
    ctx.fillRect(barX, barY, barW * hpR, barH);

    ctx.save();
    ctx.font      = `900 18px ${CONFIG.HUD_FONT_DISPLAY}`;
    ctx.fillStyle = "#9400D3";
    ctx.textAlign = "center";
    ctx.fillText("BOSS", rx, barY - 6);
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
    this.isShooting     = false;
    this._shootBuffer   = false;
    this.joystickActive = false;
    this.joystickX      = 0;
    this.joystickY      = 0;
    this._pausePressed  = false;
    this._quitPressed   = false;
    this._weaponPressed = false;

    this._shootSources = { mouse: false, aimTouch: false, keyboard: false, autoFire: false };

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

    this._bindListeners();
    this.syncMobileModeUI();
  }

  _updateShootState() {
    const s = this._shootSources;
    this.isShooting = s.mouse || s.aimTouch || s.keyboard || s.autoFire;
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
    this.isShooting             = false;
    this._shootBuffer           = false;

    this._movePointerId  = null;
    this.joystickActive  = false;
    this.joystickX       = 0;
    this.joystickY       = 0;

    this._aimPointerId   = null;
    this.aimTouchActive  = false;
    this.aimVectorActive = false;
    this.aimDeflection   = 0;
  }

  get isMobile() {
    if (window.matchMedia) return window.matchMedia("(pointer: coarse)").matches;
    if ("ontouchstart" in window) return true;
    return /Mobi|Android|iPad|iPhone/i.test(navigator.userAgent) || window.innerWidth <= 1024;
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
    });
    window.addEventListener("mousedown", e => {
      if (e.button !== 0 || e.target !== canvas) return;
      if (performance.now() - this._lastTouchTime < 800) return;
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
    bindMobileHUDButton(document.getElementById("mobileModeBtn"), () => {
      const next = this.mobileControlMode === "auto" ? "twinstick" : "auto";
      this.setMobileControlMode(next);
    });

    const weaponBtnPC = document.getElementById("weaponBtnPC");
    if (weaponBtnPC) {
      weaponBtnPC.addEventListener("click", e => {
        e.stopPropagation();
        this._weaponPressed = true;
      });
    }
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
    this._renderLeaderboard();
    this._renderCoinShop();
    this._renderDailyHistory();
    this._applyTextScale();

    const dailyDateLabel = document.getElementById("dailyDateLabel");
    if (dailyDateLabel) dailyDateLabel.textContent = `(${Utils.todayUTCString()})`;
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
  }

  _bindUI() {
    const muteBtn = document.getElementById("muteBtn");
    if (muteBtn) {
      muteBtn.textContent = this.game.audio.muted ? "🔇" : "🔊";
      muteBtn.addEventListener("click", () => {
        this.game.audio.toggleMute();
        muteBtn.textContent = this.game.audio.muted ? "🔇" : "🔊";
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

    const startBtn = document.getElementById("startBtn");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        const nicknameInput = document.getElementById("nicknameInput");
        const raw  = nicknameInput ? nicknameInput.value.trim() : "";
        const name = raw.length > 0 ? raw : "Ghost";
        try { localStorage.setItem("ks_nickname", name); } catch {  }
        if (this._shouldShowMobileUI()) attemptLandscapeLock();
        const dailyToggle = document.getElementById("dailyModeToggle");
        this.game.start({ daily: !!dailyToggle?.checked });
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

  hasPendingAscension() { return !!this._pendingAscension; }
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
      const target = container.querySelector("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
      if (target) target.focus();
    });
  }

  showLevelUp() {
    this._populateLevelUpGrid();
    this.game.fsm.transition(GameState.LEVEL_UP);
    this.showScreen(GameState.LEVEL_UP, { panel: "levelup" });
  }

  _populateLevelUpGrid() {
    const grid = this._el.levelUp?.querySelector(".upgrade-grid");
    if (!grid) return;
    grid.querySelectorAll(".btn--buildmod").forEach(b => b.remove());

    const player    = this.game.player;
    const available = BUILD_MODS.filter(m => player.stats.level >= m.minLevel && !player.mods[m.id]);
    const rng = this.game.rng;
    if (available.length === 0 || rng() >= 0.4) return;

    const pick = available[Math.floor(rng() * available.length)];
    const btn = document.createElement("button");
    btn.className = "btn btn--upgrade btn--buildmod";
    btn.setAttribute("role", "listitem");
    btn.dataset.buildId = pick.id;
    const title = document.createElement("span");
    title.className   = "upgrade-title";
    title.textContent = pick.label;
    const desc = document.createElement("span");
    desc.className   = "upgrade-desc";
    desc.textContent = pick.desc;
    btn.append(title, desc);
    btn.addEventListener("click", () => {
      if (!this.game.player.applyBuildMod(pick.id)) return;
      this.game.fsm.transition(GameState.PLAYING);
      this.game.lastTime = performance.now();
    });
    grid.appendChild(btn);
  }

  showAscensionChoice() {
    const options = this._buildAscensionOptions();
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
      const rng = this.game.rng;
      const bases = Object.values(ASCENSION_TREE).slice();
      for (let i = bases.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = bases[i]; bases[i] = bases[j]; bases[j] = tmp;
      }
      return bases.slice(0, 2).map(base => ({ id: base.id, label: base.label, desc: base.desc }));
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
    this._saveScore(name, g.wave, g.gameTime, g.player.stats.level);
    this._renderLeaderboard();
    g._saveGhostIfBest();
    const coinsEarned = g.meta.awardCoins(g.wave, g.gameTime);
    this._lastCoinsEarned = coinsEarned;
    return coinsEarned;
  }

  quitToMenu() {
    const g = this.game;
    cancelAnimationFrame(g._rafId);
    g.audio.stopAmbient();

    let coinsEarned = 0;
    if (g.player) coinsEarned = this._finalizeRun();

    this._pendingAscension = null;

    this.game.fsm.transition(GameState.MENU);
    this._renderLeaderboard();
    this._renderCoinShop();

    if (coinsEarned > 0) this._showQuitToast(`+${coinsEarned} coins earned — returning to menu`);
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
    const weaponLabel = { default: "GUN", spread: "SHOTGUN", laser: "LASER" }[mostUsedWeapon] || mostUsedWeapon.toUpperCase();
    const mins = Math.floor(g.gameTime / 60);
    const secs = (g.gameTime % 60).toFixed(0).padStart(2, "0");
    const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${g.gameTime.toFixed(1)}s`;

    const summaryEl = document.createElement("div");
    summaryEl.className = "run-summary";
    summaryEl.innerHTML = `
      <div class="run-summary__row"><span class="run-summary__label">KILLS</span><span class="run-summary__value">${g.totalKills}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">WAVE</span><span class="run-summary__value">${g.wave}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">TIME</span><span class="run-summary__value">${timeStr}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">LEVEL</span><span class="run-summary__value">${p.stats.level}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">WEAPON</span><span class="run-summary__value">${weaponLabel}</span></div>
      <div class="run-summary__row"><span class="run-summary__label">COINS</span><span class="run-summary__value">+${coinsEarned} 🪙</span></div>
    `;
    const existingSummary = this._el.gameOverActions.querySelector(".run-summary");
    if (existingSummary) existingSummary.remove();
    this._el.gameOverActions.prepend(summaryEl);

    const copyBtn = document.getElementById("copyResultBtn");
    if (g.dailyMode) {
      this._updateDailyResult({
        date: g.dailySeedDate || Utils.todayUTCString(),
        wave: g.wave, time: g.gameTime, kills: g.totalKills, weaponLabel,
      });
      copyBtn?.classList.remove("hidden");
    } else {
      this._lastDailyResult = null;
      copyBtn?.classList.add("hidden");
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

    const streakLabel = streak > 0 ? `\u{1F525} ${streak} day${streak === 1 ? "" : "s"}` : "";
    el.innerHTML = `<div class="daily-pips">${pips.join("")}</div>${streakLabel ? `<span class="daily-streak">${streakLabel}</span>` : ""}`;
  }

  _saveScore(name, wave, time, level) {
    this._scores.push({ name, wave, time: +time.toFixed(1), level, date: new Date().toLocaleDateString() });
    this._scores.sort((a, b) => b.wave - a.wave || b.time - a.time);
    const seen = new Set();
    this._scores = this._scores.filter(s => {
      const key = `${s.name}|${s.wave}|${s.time}`;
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
    const rows = scores.map((s, i) =>
      `<tr><td>${i + 1}</td><td>${this._esc(s.name)}</td><td>${s.wave}</td><td>${s.time}s</td><td>${s.level}</td></tr>`
    ).join("");
    this._el.leaderboard.innerHTML = `
      <table>
        <thead><tr><th>#</th><th>NAME</th><th>WAVE</th><th>TIME</th><th>LVL</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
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
      return `
        <div class="shop-row">
          <div class="shop-info">
            <span class="shop-label">${u.label}</span>
            <span class="shop-desc">${u.desc} (${owned}/${u.maxTier})</span>
          </div>
          <button
            class="btn btn--shop ${maxed ? "btn--shop-maxed" : canAfford ? "btn--shop-buy" : "btn--shop-poor"}"
            data-upgrade="${u.id}"
            ${maxed ? "disabled" : ""}
          >${maxed ? "MAX" : `${cost} 🪙`}</button>
        </div>`;
    }).join("");

    el.innerHTML = `
      <div class="shop-header">
        <span class="shop-title">⚙ UPGRADE DEPOT</span>
        <span class="shop-coins" id="shopCoinDisplay">🪙 ${coins}</span>
      </div>
      ${rows}`;

    el.querySelectorAll("button[data-upgrade]").forEach(btn => {
      btn.addEventListener("click", () => {
        const success = this.game.meta.purchase(btn.dataset.upgrade);
        if (success) this._renderCoinShop();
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
        const fontSize = Math.max(11, Math.round(12 * s));
        ctx.font = `700 ${fontSize}px ${CONFIG.HUD_FONT}`;
        const timeSec = Math.floor(g.gameTime);
        const waveText = g.boss
          ? `W${g.wave} BOSS ${Math.max(0, Math.ceil(g.boss.hp))}/${g.boss.maxHp} · LV${p.stats.level} · ${timeSec}s`
          : `W${g.wave} · ${g.kills}/${g.waveTotalEnemies} · LV${p.stats.level} · ${timeSec}s`;
        let line1X = leftX;
        const waveW = ctx.measureText(waveText).width;
        if (line1X + waveW <= maxRightX) {
          ctx.fillStyle = g.boss ? "#9400D3" : CONFIG.HUD_COLOR_MAIN;
          ctx.fillText(waveText, line1X, topY);
          line1X += waveW + 8;
        }
        if (g.dailyMode && line1X < maxRightX) {
          const dLabel = "DAILY";
          const dW = ctx.measureText(dLabel).width;
          if (line1X + dW <= maxRightX) {
            ctx.fillStyle = "#ED80E9";
            ctx.fillText(dLabel, line1X, topY);
            line1X += dW + 8;
          }
        }
        const coverPct = g.coverRemainingPct();
        if (coverPct < 30 && line1X < maxRightX) {
          const cLabel = `⚠ COVER ${coverPct}%`;
          const cW = ctx.measureText(cLabel).width;
          if (line1X + cW <= maxRightX) {
            const pulse = 0.6 + 0.4 * Math.sin(g.gameTime * 6);
            ctx.fillStyle = `rgba(255,168,150,${pulse.toFixed(2)})`;
            ctx.fillText(cLabel, line1X, topY);
          }
        }

        const barY = topY + fontSize + 4;
        const hpW = 76;
        const hpH = 7;
        const hpR = Utils.clamp(p.health / p.maxHealth, 0, 1);
        ctx.fillStyle = CONFIG.HUD_COLOR_HP_BG;
        this._roundRect(ctx, leftX, barY, hpW, hpH, 3);
        ctx.fillStyle = (hpR > 0 && hpR <= CONFIG.LOW_HEALTH_THRESHOLD && !g.accessibility.colorblindMode)
          ? ((0.5 + 0.5 * Math.sin(g.gameTime * 8)) > 0.5 ? "#D3D3FF" : g.getColor("HUD_COLOR_HP_FG"))
          : g.getColor("HUD_COLOR_HP_FG");
        if (hpR > 0) this._roundRect(ctx, leftX, barY, hpW * hpR, hpH, 3);

        const tagFont = Math.max(10, fontSize - 1);
        ctx.font = `700 ${tagFont}px ${CONFIG.HUD_FONT}`;
        const hpText = `${Math.ceil(p.health)}`;
        const hpNumX = leftX + hpW + 5;
        ctx.fillStyle = CONFIG.HUD_COLOR_MAIN;
        ctx.fillText(hpText, hpNumX, barY - 2);

        const xpX = hpNumX + ctx.measureText(hpText).width + 8;
        const xpW = 54;
        if (xpX + xpW <= maxRightX) {
          const xpR = Utils.clamp(p.stats.xp / p.stats.xpToNext, 0, 1);
          ctx.fillStyle = CONFIG.HUD_COLOR_XP_BG;
          this._roundRect(ctx, xpX, barY + 1, xpW, 5, 2);
          ctx.fillStyle = CONFIG.HUD_COLOR_XP_FG;
          if (xpR > 0) this._roundRect(ctx, xpX, barY + 1, xpW * xpR, 5, 2);
        }

        let bx = xpX + xpW + 8;
        for (const key in p.buffs) {
          if (p.buffs[key] > 0) {
            const label = `${key.slice(0, 3).toUpperCase()}:${p.buffs[key].toFixed(0)}s`;
            const lw = ctx.measureText(label).width;
            if (bx + lw > maxRightX) break;
            ctx.fillStyle = CONFIG.POWERUP_COLORS[key] || "#D3D3FF";
            ctx.fillText(label, bx, barY - 2);
            bx += lw + 7;
          }
        }

        const synergies = p.getSynergies();
        const synShort = {
          piercingOverload: "OVERLOAD",
          vampiricRage:     "VAMP",
          overchargedBeam:  "BEAM",
        };
        for (const key in synergies) {
          if (synergies[key]) {
            const label = synShort[key];
            const lw = ctx.measureText(label).width;
            if (bx + lw > maxRightX) break;
            ctx.fillStyle = "#ED80E9";
            ctx.fillText(label, bx, barY - 2);
            bx += lw + 7;
          }
        }
      } else {
        const m  = 20 * s;
        const lh = 28 * s;

        ctx.font      = `700 ${Math.max(13, 16 * s)}px ${CONFIG.HUD_FONT}`;
        ctx.fillStyle = CONFIG.HUD_COLOR_MAIN;
        const bossLabel = g.boss ? "  ☠ BOSS WAVE" : "";
        const dailyLabel = g.dailyMode ? "  📅 DAILY" : "";
        ctx.fillStyle = g.boss ? "#9400D3" : CONFIG.HUD_COLOR_MAIN;
        const progressLabel = g.boss
          ? `BOSS HP ${Math.max(0, Math.ceil(g.boss.hp))}/${g.boss.maxHp}`
          : `KILLS ${g.kills}/${g.waveTotalEnemies}   ENEMIES ${g.enemies.length}`;
        ctx.fillText(`WAVE ${g.wave}${bossLabel}${dailyLabel}   ${progressLabel}`, m, m);

        ctx.font      = `600 ${Math.max(12, 14 * s)}px ${CONFIG.HUD_FONT}`;
        ctx.fillStyle = "rgba(211,211,255,0.7)";
        ctx.fillText(`Time: ${g.gameTime.toFixed(1)}s   Level ${p.stats.level}`, m, m + lh);

        const showGhostLine = g.dailyMode && !!g.ghostPlayback;
        if (showGhostLine) {
          ctx.fillStyle = "#ED80E9";
          ctx.fillText(`\u{1F47B} Ghost PB: Wave ${g.ghostPlayback.wave}`, m, m + lh * 2);
        }

        const paceLineY = m + lh * (showGhostLine ? 3 : 2);
        let showPaceLine = g._paceDeltaState !== "none";
        if (showPaceLine) {
          ctx.font = `700 ${Math.max(12, 14 * s)}px ${CONFIG.HUD_FONT}`;
          if (g._paceDeltaState === "new") {
            ctx.fillStyle = g.getColor("PACE_NEW_COLOR");
            ctx.fillText("\u{1F3C1} New pace record!", m, paceLineY);
          } else {
            const ahead = g._paceDeltaState === "ahead";
            ctx.fillStyle = g.getColor(ahead ? "PACE_AHEAD_COLOR" : "PACE_BEHIND_COLOR");
            const arrow = ahead ? "\u25B2" : "\u25BC";
            ctx.fillText(`${arrow} ${g._paceDeltaSeconds.toFixed(1)}s ${ahead ? "ahead of" : "behind"} pace`, m, paceLineY);
          }
        }

        const hbY = m + lh * (showGhostLine ? 3 : 2) + (showPaceLine ? lh + 6 : 6);
        const hbW = 180 * s;
        const hbH = 10  * s;
        const hpR = Utils.clamp(p.health / p.maxHealth, 0, 1);
        ctx.fillStyle = CONFIG.HUD_COLOR_HP_BG;
        this._roundRect(ctx, m, hbY, hbW, hbH, 4);
        if (hpR > 0 && hpR <= CONFIG.LOW_HEALTH_THRESHOLD && !g.accessibility.colorblindMode) {
          const pulse = 0.5 + 0.5 * Math.sin(g.gameTime * 8);
          ctx.fillStyle = pulse > 0.5 ? "#D3D3FF" : g.getColor("HUD_COLOR_HP_FG");
        } else {
          ctx.fillStyle = g.getColor("HUD_COLOR_HP_FG");
        }
        if (hpR > 0) this._roundRect(ctx, m, hbY, hbW * hpR, hbH, 4);
        ctx.font      = `700 ${Math.max(11, 13 * s)}px ${CONFIG.HUD_FONT}`;
        ctx.fillStyle = CONFIG.HUD_COLOR_MAIN;
        ctx.fillText(`HP  ${Math.ceil(p.health)} / ${p.maxHealth}`, m, hbY + hbH + 5);

        const xbY = hbY + hbH + 26 * s;
        const xbW = 140 * s;
        const xbH = 6   * s;
        const xpR = Utils.clamp(p.stats.xp / p.stats.xpToNext, 0, 1);
        ctx.fillStyle = CONFIG.HUD_COLOR_XP_BG;
        this._roundRect(ctx, m, xbY, xbW, xbH, 3);
        ctx.fillStyle = CONFIG.HUD_COLOR_XP_FG;
        if (xpR > 0) this._roundRect(ctx, m, xbY, xbW * xpR, xbH, 3);
        ctx.font      = `600 ${Math.max(10, 12 * s)}px ${CONFIG.HUD_FONT}`;
        ctx.fillStyle = "rgba(237,128,233,0.8)";
        ctx.fillText(`XP  ${p.stats.xp} / ${p.stats.xpToNext}`, m, xbY + xbH + 4);

        let buffY = xbY + xbH + 22 * s;
        for (const key in p.buffs) {
          if (p.buffs[key] > 0) {
            ctx.font      = `700 ${Math.max(11, 13 * s)}px ${CONFIG.HUD_FONT}`;
            ctx.fillStyle = CONFIG.POWERUP_COLORS[key] || "#D3D3FF";
            ctx.fillText(`${key.toUpperCase()}  ${p.buffs[key].toFixed(1)}s`, m, buffY);
            buffY += lh;
          }
        }

        const synergyLabels = {
          piercingOverload: "⚡ PIERCING OVERLOAD",
          vampiricRage:     "🩸 VAMPIRIC RAGE",
          overchargedBeam:  "☢ OVERCHARGED BEAM",
        };
        const synergies = p.getSynergies();
        for (const key in synergies) {
          if (synergies[key]) {
            ctx.font      = `700 ${Math.max(10, 12 * s)}px ${CONFIG.HUD_FONT}`;
            ctx.fillStyle = "#ED80E9";
            ctx.fillText(synergyLabels[key], m, buffY);
            buffY += lh * 0.8;
          }
        }

        const coverPct = g.coverRemainingPct();
        if (coverPct < 30) {
          const pulse = 0.6 + 0.4 * Math.sin(g.gameTime * 6);
          ctx.font      = `700 ${Math.max(11, 13 * s)}px ${CONFIG.HUD_FONT}`;
          ctx.fillStyle = `rgba(255,168,150,${pulse})`;
          ctx.fillText(`\u26A0 COVER ${coverPct}%`, m, buffY);
          buffY += lh * 0.8;
        }
      }
    } // end: state !== GameState.GAME_OVER

    if (state === GameState.PAUSED || state === GameState.LEVEL_UP) {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 0, screenW, screenH);
    }

    if (state === GameState.PAUSED) {
      ctx.textAlign = "center";
      ctx.font      = `900 ${Math.max(18, 28 * s)}px ${CONFIG.HUD_FONT_DISPLAY}`;
      ctx.fillStyle = "rgba(148,0,211,0.9)";
      ctx.fillText("⏸ PAUSED", screenW / 2, screenH / 2 - 28 * s);
      ctx.font      = `600 ${Math.max(13, 17 * s)}px ${CONFIG.HUD_FONT}`;
      ctx.fillStyle = "rgba(211,211,255,0.6)";
      ctx.fillText("ESC or ⏸ to resume", screenW / 2, screenH / 2 + 8 * s);
      ctx.font      = `600 ${Math.max(11, 14 * s)}px ${CONFIG.HUD_FONT}`;
      ctx.fillStyle = "rgba(211,211,255,0.35)";
      ctx.fillText("Q — Quit to Main Menu  |  E / Shift — cycle weapon", screenW / 2, screenH / 2 + 34 * s);

      const ws = g.player?.weaponShots || { default: 0, spread: 0, laser: 0 };
      const statLine = `Wave ${g.wave} · Kills ${g.totalKills} · ${g.gameTime.toFixed(1)}s` +
        ` · GUN:${ws.default} SHOT:${ws.spread} LASER:${ws.laser}`;
      ctx.font      = `600 ${Math.max(10, 12 * s)}px ${CONFIG.HUD_FONT}`;
      ctx.fillStyle = "rgba(211,211,255,0.22)";
      ctx.fillText(statLine, screenW / 2, screenH / 2 + 58 * s);
      ctx.textAlign = "left";
    }

    if (state === GameState.GAME_OVER) {
      ctx.fillStyle = "rgba(0,0,0,0.78)";
      ctx.fillRect(0, 0, screenW, screenH);
      ctx.textAlign = "center";
      ctx.fillStyle = "#CD1C18";
      ctx.font      = `900 ${Math.max(28, 52 * s)}px ${CONFIG.HUD_FONT_DISPLAY}`;
      ctx.fillText("MISSION FAILED", screenW / 2, screenH * 0.22);
      ctx.textAlign = "left";
    }

    ctx.restore();
    this._drawOnboardingHint(ctx);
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
    ctx.fillStyle    = `rgba(211,211,255,${0.85 * fade})`;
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
    this.isCrit = false; this.isBoss = false;
    this.life = 0; this.maxLife = 0; this.vy = 0;
  }

  init(x, y, value, isCrit, isBoss) {
    this.x       = x;
    this.y       = y;
    this.value   = value;
    this.isCrit  = isCrit;
    this.isBoss  = isBoss;
    this.life    = 0.85;
    this.maxLife = 0.85;
    this.vy      = -58;
  }

  static get(x, y, value, isCrit, isBoss) {
    const dn = DamageNumber._pool.pop() || new DamageNumber();
    dn.init(x, y, value, isCrit, isBoss);
    return dn;
  }

  static release(dn) {
    DamageNumber._pool.push(dn);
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

  isBossWave(wave) {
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
    let budget = (wave === 1) ? CONFIG.ONBOARDING_WAVE1_BUDGET : Math.min(60, 8 + wave * 3);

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
      const pos    = _edgePos();
      ctx.enemies.push(ctx.createEnemy(pos.x, pos.y, chosen.type, wf));
      spawned++;
      budget -= chosen.cost;
    }
    ctx.waveTotalEnemies = spawned;
  }

    checkWaveCleared(ctx) {
    const waveCleared = ctx.isBossWave
      ? !ctx.boss
      : (ctx.enemies.length === 0 && ctx.kills >= ctx.waveTotalEnemies);
    if (waveCleared && ctx.fsm.is(GameState.PLAYING)) {
      ctx.kills = 0;
      ctx.waveTransitionTimer = 3.0;
      ctx.bossWarning = this.isBossWave(ctx.wave + 1);
      if (ctx.bossWarning) ctx.playBossTelegraph();
      ctx.fsm.transition(GameState.WAVE_TRANSITION);
    }
  }

    advanceWave(ctx) {
    ctx.wave++;
    ctx.addShake(CONFIG.SHAKE_MAX);
    ctx.recordPace(ctx.wave, ctx.gameTime);
    ctx.isBossWave = this.isBossWave(ctx.wave);
    if (ctx.isBossWave) {
      ctx.boss = ctx.createBoss();
      ctx.bossWarning = false;
    } else {
      this.spawnWave(ctx);
    }
    if (ctx.wave % 3 === 0) ctx.spawnWalls();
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
    this._weaponHitCounts  = { default: 0, spread: 0, laser: 0 };
    this._enemyIndexMap    = new Map();
    this._outerCandidates  = [];
    this._innerCandidates  = [];
  }

  resolveBulletCollisions(ctx) {
    const enemyIndexMap = this._enemyIndexMap;
    enemyIndexMap.clear();
    for (let i = 0; i < ctx.enemies.length; i++) enemyIndexMap.set(ctx.enemies[i], i);
    const weaponHitsThisFrame = this._weaponHitCounts;
    weaponHitsThisFrame.default = 0;
    weaponHitsThisFrame.spread  = 0;
    weaponHitsThisFrame.laser   = 0;

    for (let i = 0; i < ctx.bullets.length; i++) {
      const b = ctx.bullets[i];
      if (!b.active) continue;

      const bx0 = b.x;
      const by0 = b.y;
      b.update(ctx.fixedStep);
      ctx.trailMgr.push(b);

      let hit = false;

      const wall = ctx.checkWallCollision(b.x, b.y, b.size);
      if (wall) {
        if (wall.hp !== undefined) {
          wall.hp -= b.damage;
          if (wall.hp <= 0) {
            wall.dead = true;
          }
        }
        ctx.spawnParticles(b.x, b.y, b.color, 5);
        const mods = ctx.player.mods || {};
        let maxBounces = mods.ricochet ? 1 : 0;
        if (mods.ricochetChain) maxBounces = 2;
        if (mods.ricochetCorrupt && ctx.isInCorruption(b.x, b.y)) maxBounces += 1;

        if (!b.isEnemy && b.weaponType === "default" && (b._ricochetCount || 0) < maxBounces) {
          b._ricochetCount = (b._ricochetCount || 0) + 1;
          if (mods.ricochetMastery) b._ricochetBoosted = true;
          const hitSide = bx0 < wall.x || bx0 > wall.x + wall.w;
          if (hitSide) b.dx = -b.dx; else b.dy = -b.dy;
          b.x = bx0; b.y = by0;
        } else {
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
            if (t >= 0) {
              if (ctx.player.buffs.shield <= 0) {
                ctx.player.health -= b.damage;
                ctx.triggerDamageFlash(1.0);
                ctx.audio.playPlayerHit();
                ctx.addShake(5);
                ctx.vibrate(15);
              }
              hit = true;
              if (ctx.player.health <= 0 && ctx.player.alive) {
                ctx.player.alive = false; ctx.player.health = 0;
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
              e.hp -= dmgDealt;
              e._hitFlash = 0.08;
              ctx.damageNumbers.push(DamageNumber.get(b.x, b.y, Math.ceil(dmgDealt), isCrit, false));

              const feel = CONFIG.WEAPON_FEEL[b.weaponType] || CONFIG.WEAPON_FEEL.default;
              weaponHitsThisFrame[b.weaponType] = (weaponHitsThisFrame[b.weaponType] || 0) + 1;
              const hitStopFrames = isCrit ? feel.critHitStop : feel.hitStop;
              if (hitStopFrames > 0) ctx.triggerHitStop(hitStopFrames);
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
                         ctx.player.mods?.kineticOverload && ctx.rng() < 0.25) {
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
                  ctx.spawnParticles(e.x, e.y, "#FFA896", 4);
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
                  let splashR = 70;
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
                      if (mods.detonatorMastery && mods.detonatorWide) {
                        const ang = Math.atan2(other.y - e.y, other.x - e.x);
                        other.x += Math.cos(ang) * 14;
                        other.y += Math.sin(ang) * 14;
                      }
                    }
                  }
                  ctx.spawnParticles(e.x, e.y, "#FFA896", 10);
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

          if (!hit && ctx.boss?.alive && (!b.piercing || !b._hitTargets.includes(ctx.boss))) {
            const t = Utils.sweepCircle(bx0, by0, b.x, b.y, ctx.boss.x, ctx.boss.y, b.size + ctx.boss.size);
            if (t >= 0) {
              const isCrit = b.isCrit;
              let dmgDealt = b.damage * 0.5;
              if (b._ricochetBoosted) dmgDealt *= 1.5;
              ctx.boss.hp -= dmgDealt;
              ctx.boss._hitFlash = 0.08;
              ctx.damageNumbers.push(DamageNumber.get(b.x, b.y, Math.ceil(dmgDealt), isCrit, true));
              ctx.spawnParticles(b.x, b.y, b.color, 4);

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
                b._hitTargets.push(ctx.boss);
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
    this.ui     = new UIManager(this);

    this.bulletPool   = new ObjectPool(Bullet,   CONFIG.POOL_BULLETS);
    this.particlePool = new ObjectPool(Particle, CONFIG.POOL_PARTICLES);

    this.spatialHash = new SpatialHash(80);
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

    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    this._reducedMotion = reduceMotionQuery.matches;
    const onReducedMotionChange = mq => { this._reducedMotion = mq.matches; };
    reduceMotionQuery.addEventListener
      ? reduceMotionQuery.addEventListener("change", onReducedMotionChange)
      : reduceMotionQuery.addListener(onReducedMotionChange);

    this.dailyMode = false;
    this.rng       = Math.random;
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

    this.corruptionZones = [];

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
      spatialHash: game.spatialHash,
      bulletPool: game.bulletPool,
      trailMgr: game.trailMgr,
      fixedStep: game._FIXED_STEP,
      rng: () => game.rng(),
      checkWallCollision: (x, y, size) => game.checkWallCollision(x, y, size),
      spawnParticles: (x, y, color, count) => game.spawnParticles(x, y, color, count),
      addShake: (amount, big) => game._addShake(amount, big),
      triggerHitStop: (frames) => game.triggerHitStop(frames),
      triggerDamageFlash: (intensity) => game.triggerDamageFlash(intensity),
      vibrate: (ms) => game._vibrate(ms),
      handleEnemyDeath: (enemy, index) => game._handleEnemyDeath(enemy, index),
      triggerCorrosivePulse: (x, y) => game._triggerCorrosivePulse(x, y),
      isInCorruption: (x, y) => game.isInCorruption(x, y),
      recordDeadBullet: () => { game._deadBullets++; },
      setWalls: (arr) => { game.walls = arr; },
      rebuildWallHash: () => game._rebuildWallHash(),
    };

    this.waveTotalEnemies = 0;

    this._waveCtx = {
      get enemies()             { return game.enemies; },
      get width()               { return game.width; },
      get height()              { return game.height; },
      fsm: game.fsm,
      rng: () => game.rng(),
      createEnemy: (x, y, type, wf) => new Enemy(game, x, y, type, wf),
      createBoss: () => new Boss(game),
      spawnWalls: () => game._spawnWalls(),
      scheduleEnvDestruction: () => game.scheduleEnvironmentalDestruction(),
      schedulePeriodicCorruption: () => game._schedulePeriodicCorruption(),
      addShake: (amount) => game._addShake(amount),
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
        enter: () => { this.ui.showScreen(GameState.MENU); },
      })
      .register(GameState.PLAYING, {
        enter: () => { this.ui.showScreen(GameState.PLAYING); },
        exit:  () => {
          this.lastTime = performance.now();
          this.input.resetActiveInputs();
        },
      })
      .register(GameState.PAUSED, {
        enter: () => { this.ui.showScreen(GameState.PAUSED); },
        exit:  () => { this.lastTime = performance.now(); },
      })
      .register(GameState.GAME_OVER, {
        enter: () => {
          this.ui.showScreen(GameState.GAME_OVER);
          this.ui.showGameOver();
          this.audio.stopAmbient();
        },
      })
      .register(GameState.WAVE_TRANSITION, {
        enter: () => { this.ui.showScreen(GameState.WAVE_TRANSITION); },
      })
      .register(GameState.LEVEL_UP, {
      });


    this.ui.showScreen(GameState.MENU);
  }

  _resize() {
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    const dpr  = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr        = dpr;
    this.cssWidth   = cssW;
    this.cssHeight  = cssH;
    this.worldScale = Math.min(1, cssW / 960, cssH / 540);
    this.width      = cssW / this.worldScale;
    this.height     = cssH / this.worldScale;
    this.canvas.width  = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);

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
    GlowCache.clear();
  }

  start(options = {}) {
    cancelAnimationFrame(this._rafId);

    this.ui.clearPendingAscension();

    if (this.bullets) {
      for (const b of this.bullets) { b.active = false; this.bulletPool.release(b); }
    }
    if (this.particles) {
      for (const p of this.particles) { p.active = false; this.particlePool.release(p); }
    }

    this.dailyMode = options.daily !== undefined ? !!options.daily : !!this.dailyMode;
    this.dailySeedDate = Utils.todayUTCString();
    this.rng = this.dailyMode
      ? Utils.createSeededRNG(`kritikshoot-daily-${this.dailySeedDate}`)
      : Math.random;
    this.ghostRecording = this.dailyMode ? { samples: [], tickCounter: 0 } : null;
    this._loadGhost();

    this.meta.initSession();
    this.player    = new Player(this);
    this.enemies   = [];
    this.bullets   = [];
    this.particles = [];
    this.walls     = [];
    this.crates    = [];
    this.powerups  = [];
    this.boss      = null;
    this.corruptionZones  = [];
    this._bossDeathBursts = [];
    this._isBossWave = false;

    this.wave      = 1;
    this.kills     = 0;
    this.totalKills = 0;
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
        }
      }
    }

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
      this.input.keys["e"] || this.input.keys["shift"] || this.input._weaponPressed;
    const key1 = this.input.keys["1"];
    const key2 = this.input.keys["2"];
    const key3 = this.input.keys["3"];
    this.input.keys["e"]      = false;
    this.input.keys["shift"]  = false;
    this.input.keys["1"]      = false;
    this.input.keys["2"]      = false;
    this.input.keys["3"]      = false;
    this.input._weaponPressed = false;
    if (state === GameState.PLAYING) {
      const labels = { default: "GUN", spread: "SHOT", laser: "LASER" };
      if (key1) {
        this.player.weapon = "default";
        this.setWeaponLabel(labels.default, "default");
      } else if (key2) {
        this.player.weapon = "spread";
        this.setWeaponLabel(labels.spread, "spread");
      } else if (key3) {
        this.player.weapon = "laser";
        this.setWeaponLabel(labels.laser, "laser");
      } else if (weaponSwitchRequested) {
        const modes = ["default", "spread", "laser"];
        const idx   = modes.indexOf(this.player.weapon);
        this.player.weapon = modes[(idx + 1) % modes.length];
        this.setWeaponLabel(labels[this.player.weapon] || "GUN", this.player.weapon);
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
      weaponBtnPC.textContent = label;
      weaponBtnPC.dataset.weapon = weapon;
    }
  }

  // ── Fixed-step physics update ──────────────────────────────────────────────

  _update(dt) {
    if (DEBUG) console.assert(dt === this._FIXED_STEP, "_update called with non-fixed dt:", dt);
    this.gameTime += dt;
    BackgroundLayer.update(dt);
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

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.alive) continue;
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
        this._bossDeathBursts.push({ x: this.boss.x, y: this.boss.y, age: 0, life: 0.9, color: this.boss.color });
        if (this.wave >= CONFIG.CORRUPTION_START_WAVE) {
          this.scheduleCorruptionZone(this.boss.x, this.boss.y);
        }
        this.meta.awardCoins(this.wave * 3, 0);
        this.player.addXP(50 + this.wave * 5);
        this.totalKills++;
        this.boss = null;
      }
    }

    if (this._bossDeathBursts.length > 0) {
      for (let i = this._bossDeathBursts.length - 1; i >= 0; i--) {
        const b = this._bossDeathBursts[i];
        b.age += dt;
        if (b.age >= b.life) this._bossDeathBursts.splice(i, 1);
      }
    }

    this.waveSystem.checkWaveCleared(this._waveContext());

    this._processEnvironmentalDestruction();

    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      this.damageNumbers[i].update(dt);
      if (this.damageNumbers[i].life <= 0) {
        DamageNumber.release(this.damageNumbers[i]);
        this.damageNumbers.splice(i, 1);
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
    }
  }

  // ── Batched render pipeline ────────────────────────────────────────────────

  _draw(alpha) {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr * this.worldScale, 0, 0, this.dpr * this.worldScale, 0, 0);

    ctx.fillStyle = "#14040D";
    ctx.fillRect(0, 0, this.width, this.height);

    const waveLevel  = Utils.clamp(this.wave / 15, 0, 1);
    BackgroundLayer.draw(ctx, this.width, this.height, waveLevel, !!this.boss);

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
          ctx.fillStyle   = "#14040D";
          ctx.fillRect(c.x, c.y, c.w, c.h);
          ctx.strokeStyle = "rgba(148,0,211,0.65)";
          ctx.lineWidth   = 2;
          ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
          ctx.fillStyle = "rgba(148,0,211,0.08)";
          ctx.fillRect(c.x + c.w * 0.35, c.y, c.w * 0.3, c.h);
        } else {
          ctx.fillStyle = "#2A0A1C";
          ctx.fillRect(c.x, c.y, c.w, c.h);
          ctx.strokeStyle = "rgba(155,19,19,0.5)";
          ctx.lineWidth   = 1.5;
          ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
          ctx.strokeStyle = "rgba(155,19,19,0.15)";
          ctx.lineWidth   = 1;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + c.w, c.y + c.h);
          ctx.moveTo(c.x + c.w, c.y); ctx.lineTo(c.x, c.y + c.h);
          ctx.stroke();
          ctx.fillStyle = "rgba(155,19,19,0.55)";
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
        ctx.fillStyle = "rgba(20,4,13,0.85)";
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
    ctx.fillStyle = "rgba(211,211,255,0.85)";
    ctx.beginPath();
    for (const b of this.bullets) {
      if (!b.active) continue;
      const rx = Utils.lerp(b.prevX, b.x, alpha);
      const ry = Utils.lerp(b.prevY, b.y, alpha);
      ctx.moveTo(rx + b.size * 0.35, ry);
      ctx.arc(rx, ry, b.size * 0.35, 0, Math.PI * 2);
    }
    ctx.fill();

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
    if (this.dailyMode && this.ghostPlayback && this.ghostPlayback.alive) this._drawGhost(ctx);

    // ── Player & World-Space Aim Reticle ────────────────────────────────────
    this.player.draw(ctx, this.input, alpha);
    this._drawAimReticle(ctx, alpha);

    // ── World-Space Damage Numbers ──────────────────────────────────────────
    if (this.damageNumbers && this.damageNumbers.length > 0) {
      ctx.save();
      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";

      ctx.font = `bold 17px ${CONFIG.HUD_FONT}`;
      ctx.fillStyle = "#9400D3";
      for (const dn of this.damageNumbers) {
        if (dn.life > 0 && dn.isBoss) dn.draw(ctx);
      }

      ctx.fillStyle = "#ED80E9";
      for (const dn of this.damageNumbers) {
        if (dn.life > 0 && !dn.isBoss && dn.isCrit) dn.draw(ctx);
      }

      ctx.font = `bold 14px ${CONFIG.HUD_FONT}`;
      ctx.fillStyle = "#FFA896";
      for (const dn of this.damageNumbers) {
        if (dn.life > 0 && !dn.isBoss && !dn.isCrit) dn.draw(ctx);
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
      ctx.fillStyle = `rgba(205,28,24,${(a * 0.28).toFixed(3)})`;
      ctx.fillRect(0, 0, sw, sh);
      ctx.strokeStyle = `rgba(205,28,24,${(a * 0.65).toFixed(3)})`;
      ctx.lineWidth = edge;
      ctx.strokeRect(edge * 0.5, edge * 0.5, sw - edge, sh - edge);
    }

    this._drawTouchControls(ctx);
    this.ui.drawHUD(ctx);

    if (this.fsm.is(GameState.WAVE_TRANSITION)) {
      const countdown = Math.ceil(this._waveTransitionTimer);
      const cx = this.cssWidth / 2;
      const cy = this.cssHeight / 2;
      ctx.save();
      ctx.textAlign    = "center";
      ctx.textBaseline = "middle";
      ctx.font         = `900 ${Math.round(42 * this.uiScale)}px ${CONFIG.HUD_FONT_DISPLAY}`;
      ctx.fillStyle    = "#9400D3";
      ctx.fillText(`WAVE ${this.wave + 1} INCOMING`, cx, cy - 36);
      ctx.font         = `700 ${Math.round(24 * this.uiScale)}px ${CONFIG.HUD_FONT}`;
      ctx.fillStyle    = "rgba(211,211,255,0.75)";
      ctx.fillText(String(countdown), cx, cy + 18);
      if (this._bossWarning) {
        ctx.font      = `700 ${Math.round(20 * this.uiScale)}px ${CONFIG.HUD_FONT}`;
        ctx.fillStyle = "#ED80E9";
        ctx.fillText("⚠ BOSS INCOMING", cx, cy + 54);
      }
      ctx.restore();
    }

    if (DEBUG && this._debugHudOn) this._drawDebugHud(ctx);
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
    ctx.fillStyle = "rgba(20,4,13,0.72)";
    ctx.fillRect(8, 8, boxW, boxH);
    ctx.fillStyle = "#9400D3";
    ctx.fillText("DEV PERF (`)", 8 + padX, 8 + padY + 10);
    ctx.fillStyle = "#D3D3FF";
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
    this._wallHash = new SpatialHash(120);
    const _insertRect = (r) => {
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const sz = Math.sqrt(r.w * r.w + r.h * r.h) / 2;
      this._wallHash.insert({ x: cx, y: cy, size: sz, _rect: r });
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
        this.spawnParticles(target.x + target.w / 2, target.y + target.h / 2, "#CD1C18", 14);
        this._addShake(6);
        target._envDestroyed = true;
        this._pendingDestruction.splice(i, 1);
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
    ctx.fillStyle = `rgba(205,28,24,${pulse})`;
    ctx.fillRect(obj.x, obj.y, obj.w, obj.h);

    ctx.fillStyle = "rgba(42,10,28,0.5)";
    ctx.fillRect(obj.x, barY, obj.w, 4);
    ctx.fillStyle = "#CD1C18";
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
    if (!rec || !this.player) return;
    rec.tickCounter++;
    if (rec.tickCounter % 3 !== 0) return; // ~20Hz at a 60Hz fixed step
    rec.samples.push(
      Math.round(this.player.x * 10) / 10,
      Math.round(this.player.y * 10) / 10,
      Math.round(aimAngle * 1000) / 1000,
      shooting ? 1 : 0,
    );
  }

  _loadGhost() {
    this.ghostPlayback = null;
    if (!this.dailyMode) return;
    try {
      const raw = localStorage.getItem(`ks_ghost_best_${this.dailySeedDate}`);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.samples) || data.samples.length < 4) return;
      const isV2 = data.version === 2;
      this.ghostPlayback = {
        version: isV2 ? 2 : 1,
        samples: data.samples,
        wave: data.wave || 0,
        idx: 0, tickCounter: 0,
        dx: 0, dy: 0,
        prevX: isV2 ? data.samples[0] : this.width / 2,
        prevY: isV2 ? data.samples[1] : this.height / 2,
        nextX: isV2 ? data.samples[0] : this.width / 2,
        nextY: isV2 ? data.samples[1] : this.height / 2,
        prevAim: isV2 ? data.samples[2] : 0,
        nextAim: isV2 ? data.samples[2] : 0,
        aim: isV2 ? data.samples[2] : 0,
        shoot: false,
        x: isV2 ? data.samples[0] : this.width / 2,
        y: isV2 ? data.samples[1] : this.height / 2,
        alive: true,
      };
    } catch (e) {  }
  }

  _updateGhostPlayback(dt) {
    const g = this.ghostPlayback;
    if (!g || !g.alive) return;
    if (g.version === 2) {
      const stepTick = g.tickCounter % 3;
      if (stepTick === 0) {
        const i = g.idx * 4;
        if (i >= g.samples.length) { g.alive = false; return; }
        g.prevX   = g.x;
        g.prevY   = g.y;
        g.prevAim = g.aim;
        g.nextX   = g.samples[i];
        g.nextY   = g.samples[i + 1];
        g.nextAim = g.samples[i + 2];
        g.shoot   = g.samples[i + 3] === 1;
        g.idx++;
      }
      const t = (stepTick + 1) / 3;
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
        version: 2,
        wave: this.wave,
        gameTime: this.gameTime,
        samples: this.ghostRecording.samples,
      }));
    } catch (e) {  }
  }

  _updateCorruptionZones(dt) {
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

      if (this.player.alive && this.player.buffs.shield <= 0) {
        const dSq = Utils.distSq(this.player.x, this.player.y, z.x, z.y);
        if (dSq < rSq) {
          this.player.health -= CONFIG.CORRUPTION_DPS * dt;
          if (this.player.health <= 0) { this.player.alive = false; this.player.health = 0; }
        }
      }

      for (const e of this.spatialHash.query(z.x, z.y, z.radius)) {
        if (!e.alive) continue;
        const dSq = Utils.distSq(e.x, e.y, z.x, z.y);
        if (dSq < rSq) e.hp -= CONFIG.CORRUPTION_DPS * dt;
      }

      if (z.age >= (z.lifetime ?? CONFIG.CORRUPTION_LIFETIME)) this.corruptionZones.splice(i, 1);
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

      ctx.fillStyle = "rgba(74,0,105,0.28)";
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(148,0,211,0.34)";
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
        ctx.fillStyle = "rgba(237,128,233,0.65)";
        ctx.beginPath();
        ctx.arc(mx, my, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawGhost(ctx) {
    const g = this.ghostPlayback;
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle   = "#ED80E9";
    ctx.strokeStyle = "#ED80E9";
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.arc(g.x, g.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(g.x + Math.cos(g.aim) * 18, g.y + Math.sin(g.aim) * 18);
    ctx.lineTo(g.x + Math.cos(g.aim + 2.5) * 9, g.y + Math.sin(g.aim + 2.5) * 9);
    ctx.lineTo(g.x + Math.cos(g.aim - 2.5) * 9, g.y + Math.sin(g.aim - 2.5) * 9);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.8;
    ctx.font = `700 ${11 * this.uiScale * this.accessibility.textScale}px ${CONFIG.HUD_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("GHOST", g.x, g.y - 22);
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

  _handleEnemyDeath(enemy, index) {
    enemy.alive = false;
    if (this.rng() < 0.2) {
      const type = CONFIG.POWERUP_TYPES[Math.floor(this.rng() * CONFIG.POWERUP_TYPES.length)];
      this.powerups.push({ x: enemy.x, y: enemy.y, type, size: 12, color: CONFIG.POWERUP_COLORS[type] });
    }
    this.kills++;
    this.totalKills = (this.totalKills || 0) + 1;
    this.player.addXP(10 + Math.floor(Math.log2(this.wave + 1)) * 2);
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
      ? "rgba(255, 168, 150, 0.85)"
      : "rgba(211, 211, 255, 0.55)";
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
        ? "rgba(255, 168, 150, 0.5)"
        : "rgba(205, 28, 24, 0.45)";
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
      ctx.strokeStyle = `rgba(205, 28, 24, ${(0.22 * fade).toFixed(3)})`;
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

      ctx.fillStyle = "rgba(205, 28, 24, 0.08)";
      ctx.strokeStyle = "rgba(205, 28, 24, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 168, 150, 0.75)";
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

      ctx.fillStyle = "rgba(148, 0, 211, 0.08)";
      ctx.strokeStyle = "rgba(148, 0, 211, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(237, 128, 233, 0.75)";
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
    "background:rgba(20,4,13,0.94)", "color:#D3D3FF",
    `font-family:${CONFIG.HUD_FONT}`, "font-size:20px",
  ].join(";");
  overlay.innerHTML = `
    <div>Something went wrong — reload to keep playing.</div>
    <button type="button" style="
      font:inherit; font-weight:700; padding:10px 24px; cursor:pointer;
      background:#CD1C18; color:#D3D3FF; border:none; border-radius:6px;
    ">Reload</button>`;
  overlay.querySelector("button").addEventListener("click", () => window.location.reload());
  document.body.appendChild(overlay);
}

window.addEventListener("error", e => {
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
});
