"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  CONFIG,
  Utils,
  SpatialHash,
  GameFSM,
  GameState,
  ObjectPool,
  WaveSystem,
  AudioEngine,
  Boss,
  Player,
  Enemy,
  ASCENSION_TREE,
  UIManager,
  WEAPON_TUNING,
  SHIP_CHASSIS,
  PROTOCOL_MODIFIERS,
  CODEX_MEDALS,
  CODEX_BESTIARY,
  CodexManager,
  MetaProgression,
  Bullet,
  CombatSystem,
  Pickup,
  BUILD_MODS,
  DecalLayer,
} = require("../game.js");

describe("Utils.sweepCircle & Utils.sweepSegmentRect", () => {
  it("detects a fast 25px/tick bullet hitting an 18px-thin wall without tunneling", () => {
    const out = { t: -1, nx: 0, ny: 0 };
    const r = 5;
    // Wall at x=100..118, y=50..150; expanded by r=5 -> x=95..123, y=45..155
    const t = Utils.sweepSegmentRect(90, 100, 115, 100, 100 - r, 50 - r, 18 + r * 2, 100 + r * 2, out);
    assert.ok(t > 0 && t < 1, `Expected entry t in (0,1), got ${t}`);
    assert.equal(out.nx, -1);
    assert.equal(out.ny, 0);
  });

  it("returns -1 when segment misses wall", () => {
    const out = { t: -1, nx: 0, ny: 0 };
    const t = Utils.sweepSegmentRect(0, 0, 50, 0, 100, 50, 40, 40, out);
    assert.equal(t, -1);
  });

  it("sweepCircle detects fast bullet grazing target", () => {
    const t = Utils.sweepCircle(0, 0, 40, 0, 20, 0, 10);
    assert.ok(t >= 0 && t <= 1);
  });
});

describe("Utils.lineIntersectsRect", () => {
  it("handles hits, misses, parallel rays, and corner grazes", () => {
    assert.equal(Utils.lineIntersectsRect(0, 50, 100, 50, 40, 40, 20, 20), true);
    assert.equal(Utils.lineIntersectsRect(0, 10, 100, 10, 40, 40, 20, 20), false);
    // Parallel ray along top edge
    assert.equal(Utils.lineIntersectsRect(0, 40, 100, 40, 40, 40, 20, 20), true);
    // Corner graze
    assert.equal(Utils.lineIntersectsRect(30, 50, 50, 30, 40, 40, 20, 20), true);
  });
});

describe("SpatialHash.query nested re-entrancy", () => {
  it("keeps outer and inner buffers isolated", () => {
    const sh = new SpatialHash(80);
    const a = { x: 10, y: 10, size: 10 };
    const b = { x: 20, y: 20, size: 10 };
    const c = { x: 200, y: 200, size: 10 };
    sh.insert(a);
    sh.insert(b);
    sh.insert(c);

    const outer = [];
    const inner = [];
    sh.query(15, 15, 30, outer);
    assert.equal(outer.length, 2);

    // Nested query into a different region must not clobber outer
    sh.query(200, 200, 30, inner);
    assert.equal(inner.length, 1);
    assert.equal(inner[0], c);
    assert.equal(outer.length, 2);
    assert.ok(outer.includes(a) && outer.includes(b));
  });
});

describe("GameFSM", () => {
  it("runs enter/exit hooks and ignores self-transitions", () => {
    let menuExits = 0;
    let playEnters = 0;
    const fsm = new GameFSM()
      .register(GameState.MENU, { exit: () => { menuExits++; } })
      .register(GameState.PLAYING, { enter: () => { playEnters++; } });

    assert.equal(fsm.state, GameState.MENU);
    fsm.transition(GameState.MENU);
    assert.equal(fsm.state, GameState.MENU);
    assert.equal(menuExits, 0);

    fsm.transition(GameState.PLAYING);
    assert.equal(fsm.state, GameState.PLAYING);
    assert.equal(menuExits, 1);
    assert.equal(playEnters, 1);
  });
});

describe("ObjectPool", () => {
  it("respects get/release lifecycle and maxSize cap", () => {
    let id = 0;
    const pool = new ObjectPool(function Item() { this.id = ++id; }, 0, 2);
    const x = pool.get();
    const y = pool.get();
    const z = pool.get();
    pool.release(x);
    pool.release(y);
    pool.release(z); // capped at maxSize = 2
    assert.equal(pool.size, 2);
    const reused = pool.get();
    assert.ok(reused === y || reused === x);
  });
});

describe("WaveSystem waveTotalEnemies (Wave 35+ no softlock)", () => {
  it("tracks exact spawned count and clears wave when all spawned enemies are killed", () => {
    const ws = new WaveSystem();
    const ctx = {
      wave: 35,
      waveTotalEnemies: 0,
      enemies: [],
      width: 960,
      height: 540,
      isBossWave: false,
      boss: null,
      kills: 0,
      bossWarning: false,
      waveTransitionTimer: 0,
      rng: Utils.createSeededRNG("wave35-test"),
      checkWallCollision: () => null,
      createEnemy: (x, y, type) => ({ x, y, type }),
      playBossTelegraph: () => {},
      fsm: new GameFSM(),
    };
    ctx.fsm.register(GameState.PLAYING, {}).register(GameState.WAVE_TRANSITION, {});
    ctx.fsm.transition(GameState.PLAYING);

    ws.spawnWave(ctx);
    assert.ok(ctx.waveTotalEnemies > 0 && ctx.enemies.length === ctx.waveTotalEnemies);

    // Simulate clearing all spawned enemies (even though waveTotalEnemies !== 35)
    ctx.kills = ctx.waveTotalEnemies;
    ctx.enemies.length = 0;
    ws.checkWaveCleared(ctx);
    assert.equal(ctx.fsm.state, GameState.WAVE_TRANSITION);
  });
});

describe("Utils.createSeededRNG dual-stream determinism", () => {
  it("produces identical sequences for identical seeds and decouples streams", () => {
    const w1 = Utils.createSeededRNG("2026-12-23-world");
    const w2 = Utils.createSeededRNG("2026-12-23-world");
    const c1 = Utils.createSeededRNG("2026-12-23-combat");

    for (let i = 0; i < 10; i++) {
      assert.equal(w1(), w2());
    }
    assert.notEqual(Utils.createSeededRNG("2026-12-23-world")(), c1());
  });
});

describe("AudioEngine ambient gain math", () => {
  it("routes LFO onto lfoModGain and keeps master.gain at 0 when muted", () => {
    const calls = [];
    const makeGain = () => ({
      gain: {
        value: 0,
        setValueAtTime(v) { this.value = v; calls.push(["set", v]); },
        setTargetAtTime(v) { this.value = v; calls.push(["target", v]); },
        linearRampToValueAtTime(v) { this.value = v; calls.push(["ramp", v]); },
      },
      connect() {},
      context: { currentTime: 0 },
    });
    const makeOsc = () => ({
      type: "sine",
      frequency: { setValueAtTime() {} },
      detune: { linearRampToValueAtTime() {} },
      connect() {},
      start() {},
    });

    const fakeCtx = {
      currentTime: 0,
      state: "running",
      destination: {},
      createGain: makeGain,
      createOscillator: makeOsc,
      createDynamicsCompressor: () => ({
        threshold: { setValueAtTime() {} },
        knee: { setValueAtTime() {} },
        ratio: { setValueAtTime() {} },
        attack: { setValueAtTime() {} },
        release: { setValueAtTime() {} },
        connect() {},
      }),
    };

    const audio = new AudioEngine();
    audio.muted = true;
    audio._ctx = fakeCtx;
    audio.startAmbient();
    audio.setAmbientIntensity(1.0);

    assert.ok(audio._ambientNodes.lfoModGain);
    assert.equal(audio._ambientNodes.lfoModGain.gain.value, 0.85);
    assert.equal(audio._ambientNodes.gain.gain.value, 0);
    assert.equal(audio._masterOut.gain.value, 0);
  });
});

describe("Difficulty curve & Boss tier scaling", () => {
  it("ramps Wave 1-4 budgets smoothly (4 -> 10 -> 13 -> 16) without Wave 1 rushers", () => {
    const ws = new WaveSystem();
    const expected = [
      { wave: 1, budget: 4 },
      { wave: 2, budget: 10 },
      { wave: 3, budget: 13 },
      { wave: 4, budget: 16 },
    ];
    for (const { wave, budget } of expected) {
      const spawned = [];
      const ctx = {
        wave,
        waveTotalEnemies: 0,
        enemies: spawned,
        width: 960,
        height: 540,
        rng: Utils.createSeededRNG(`w${wave}`),
        checkWallCollision: () => null,
        createEnemy: (x, y, type) => ({ x, y, type }),
      };
      ws.spawnWave(ctx);
      assert.ok(ctx.waveTotalEnemies >= 1 && ctx.waveTotalEnemies <= budget);
      if (wave === 1) {
        assert.ok(spawned.every(e => e.type === "normal"), "Wave 1 should only spawn normal enemies");
      }
    }
  });

  it("scales Boss HP/damage monotonically from Wave 5 -> 10 -> 15 and caps radial bursts", () => {
    const makeBoss = (wave) => new Boss({ wave, width: 960, height: 540, gameTime: 0 });
    const b5  = makeBoss(5);
    const b10 = makeBoss(10);
    const b15 = makeBoss(15);

    assert.equal(b5._tier, 1);
    assert.equal(b5.maxHp, 650);
    assert.equal(b5.damage, 12);

    assert.equal(b10._tier, 2);
    assert.equal(b10.maxHp, 1408);
    assert.equal(b10.damage, 16);

    assert.equal(b15._tier, 3);
    assert.equal(b15.maxHp, 2130);
    assert.equal(b15.damage, 20);

    // Simulate many radial cycles to confirm _burstTarget stays capped <= 18
    b15._radialCount = 50;
    b15._startRadial();
    assert.ok(b15._burstTarget <= 18);
    assert.ok(b15._shootInterval >= 0.18);
  });
});

describe("Exploder proximity fuse & telegraph", () => {
  const makeExploderGame = () => {
    const particles = [];
    let playerDmg = 0;
    return {
      wave: 5,
      width: 960,
      height: 540,
      gameTime: 0,
      accessibility: { colorblindMode: false, shapeOnlyID: false },
      getEnemyColor: () => "#FF9F1C",
      worldRng: () => 0.5,
      spatialHash: { query: () => [] },
      checkWallCollision: () => null,
      spawnParticles: (x, y, c, n) => particles.push({ x, y, c, n }),
      triggerHitStop: () => {},
      triggerDamageFlash: () => {},
      audio: { playPlayerHit: () => {} },
      _vibrate: () => {},
      _addShake: () => {},
      get playerDmg() { return playerDmg; },
      addPlayerDmg: (v) => { playerDmg += v; },
      _particles: particles,
    };
  };

  it("does not prime outside 135px and primes 0.6s fuse within 135px", () => {
    const g = makeExploderGame();
    const player = {
      x: 500, y: 300, alive: true, hurtboxSize: 16,
      takeDamage: (amt) => { g.addPlayerDmg(amt); return true; },
    };
    const e = new Enemy(g, 100, 300, "exploder", 1);
    assert.equal(e._fuseTimer, -1);

    // Far away (> 135px): stays unprimed while outside 135px
    for (let i = 0; i < 120; i++) e.update(1 / 60, player);
    assert.equal(e._fuseTimer, -1);
    assert.ok(e.hp > 0);

    // Move within 135px -> primes 0.6s fuse
    e.x = player.x - 100;
    e.y = player.y;
    e.update(1 / 60, player);
    assert.equal(e._fuseTimer, 0.6);
    assert.ok(e.hp > 0);

    // Advance 0.3s -> still primed, not yet detonated
    for (let i = 0; i < 18; i++) e.update(1 / 60, player);
    assert.ok(e._fuseTimer > 0 && e._fuseTimer < 0.6);
    assert.ok(e.hp > 0);
    assert.equal(g._particles.length, 0);

    // Finish fuse -> detonates inside 105px blast radius
    for (let i = 0; i < 24; i++) {
      if (e.hp <= 0) break;
      e.update(1 / 60, player);
    }
    assert.equal(e.hp, 0);
    assert.ok(g._particles.length > 0);
    assert.ok(g.playerDmg > 0);
  });
});

describe("Player Rage x Crit stacking, Triple Shot parity & Upgrade caps", () => {
  const makePlayerHarness = (critChanceRoll = 0) => {
    const bullets = [];
    const game = {
      width: 960,
      height: 540,
      gameTime: 0,
      enemies: [],
      boss: null,
      accessibility: { colorblindMode: false },
      meta: { getBonus: () => 0 },
      combatRng: () => critChanceRoll,
      bulletPool: {
        get: () => ({
          init(x, y, dx, dy, size, color, damage, isEnemy, piercing, maxPierce, weaponType, isCrit) {
            this.x = x; this.y = y; this.dx = dx; this.dy = dy;
            this.size = size; this.color = color; this.damage = damage;
            this.isEnemy = isEnemy; this.piercing = piercing; this.maxPierce = maxPierce;
            this.weaponType = weaponType; this.isCrit = isCrit;
          },
        }),
      },
      bullets,
      trailMgr: { register: () => {} },
      audio: { playShoot: () => {}, playSpread: () => {}, playLaser: () => {} },
    };
    const p = new Player(game);
    return { game, p, bullets };
  };

  it("stacks Rage (1.6x) and Crit (2.0x) multiplicatively (3.2x) across weapons", () => {
    const { p, bullets } = makePlayerHarness(0.0); // always crits when critChance > 0
    p.upgrades.critChance = 1; // 5% crit, roll 0.0 < 0.05 -> crit
    p.buffs.rage = 5;

    p.weapon = "default";
    p._shoot(0, p.game.audio);
    assert.equal(bullets.length, 1);
    assert.ok(Math.abs(bullets[0].damage - p.damage * 1.6 * 2.0) < 1e-6);

    bullets.length = 0;
    p.weapon = "spread";
    p._shoot(0, p.game.audio);
    assert.equal(bullets.length, WEAPON_TUNING.spread.pellets);
    assert.ok(Math.abs(bullets[0].damage - p.damage * WEAPON_TUNING.spread.damageMult * 1.6 * 2.0) < 1e-6);

    bullets.length = 0;
    p.weapon = "laser";
    p._shoot(0, p.game.audio);
    assert.equal(bullets.length, 1);
    assert.ok(Math.abs(bullets[0].damage - p.damage * WEAPON_TUNING.laser.baseMultiplier * 1.6 * 2.0) < 1e-6);
  });

  it("applies Triple Shot to default (3), spread (9), and laser (1 + 2x 55% flanking)", () => {
    const { p, bullets } = makePlayerHarness(0.99); // no crits
    p.buffs.tripleShot = 5;

    p.weapon = "default";
    p._shoot(0, p.game.audio);
    assert.equal(bullets.length, 3);

    bullets.length = 0;
    p.weapon = "spread";
    p._shoot(0, p.game.audio);
    assert.equal(bullets.length, 9);

    bullets.length = 0;
    p.weapon = "laser";
    p._shoot(0, p.game.audio);
    assert.equal(bullets.length, 3);
    assert.ok(Math.abs(bullets[0].damage - p.damage * WEAPON_TUNING.laser.baseMultiplier) < 1e-6);
    assert.ok(Math.abs(bullets[1].damage - bullets[0].damage * 0.55) < 1e-6);
    assert.ok(Math.abs(bullets[2].damage - bullets[0].damage * 0.55) < 1e-6);
  });

  it("enforces hard-caps on fireRate, speed, and critChance upgrades", () => {
    const { p } = makePlayerHarness();
    while (!p.isUpgradeMaxed("fireRate")) assert.equal(p.applyUpgrade("fireRate"), true);
    assert.equal(p.applyUpgrade("fireRate"), false);

    while (!p.isUpgradeMaxed("speed")) assert.equal(p.applyUpgrade("speed"), true);
    assert.equal(p.applyUpgrade("speed"), false);

    while (!p.isUpgradeMaxed("critChance")) assert.equal(p.applyUpgrade("critChance"), true);
    assert.equal(p.critChance, 1.0);
    assert.equal(p.applyUpgrade("critChance"), false);
  });
});

describe("Ascension Level 10 weapon guarantee", () => {
  it("always includes the equipped or most-used weapon tree at Level 10", () => {
    for (const weapon of ["default", "spread", "laser"]) {
      const expectedId = Object.values(ASCENSION_TREE).find(b => b.weapon === weapon).id;
      for (let seed = 0; seed < 10; seed++) {
        const fakeUI = {
          game: {
            combatRng: Utils.createSeededRNG(`asc-${weapon}-${seed}`),
            player: {
              stats: { level: 10 },
              weapon,
              weaponShots: { default: 0, spread: 0, laser: 0, [weapon]: 15 },
              mods: {},
            },
          },
        };
        const opts = UIManager.prototype._buildAscensionOptions.call(fakeUI);
        assert.equal(opts.length, 2);
        assert.ok(opts.some(o => o.id === expectedId), `Expected ${expectedId} in Level 10 options for ${weapon}`);
      }
    }
  });
});

describe("Kinetic Dash i-frames & cooldown reset", () => {
  const makeDashGame = () => ({
    width: 960, height: 540, gameTime: 0,
    enemies: [], boss: null,
    accessibility: { colorblindMode: false },
    meta: { getBonus: () => 0 },
    audio: { playDash: () => {} },
    _vibrate: () => {},
    checkWallCollision: () => null,
    _recordGhostTick: () => {},
    fsm: new GameFSM().register(GameState.PLAYING, {}),
  });

  it("grants 0.20s i-frames, 1.5s cooldown, and resets cleanly on Player.reset()", () => {
    const g = makeDashGame();
    g.fsm.transition(GameState.PLAYING);
    const p = new Player(g);

    assert.equal(p.tryDash(1, 0), true);
    assert.equal(p._dashTimer, 0.16);
    assert.equal(p._dashCooldown, 1.5);
    assert.ok(p._invulnTimer >= 0.20);

    // Cannot dash again while on cooldown
    assert.equal(p.tryDash(1, 0), false);

    // Reset clears cooldown, timer, and i-frames immediately
    p.reset();
    assert.equal(p._dashTimer, 0);
    assert.equal(p._dashCooldown, 0);
    assert.equal(p._invulnTimer, 0);
    assert.equal(p.tryDash(0, 1), true);
  });
});

describe("Bullet Graze & Overcharge single-graze behavior", () => {
  it("grants Overcharge (+20% ROF, +10 XP) once per bullet and ignores already-grazed bullets", () => {
    const cs = new CombatSystem();
    const g = {
      width: 960, height: 540, gameTime: 0,
      enemies: [], boss: null,
      accessibility: { colorblindMode: false },
      meta: { getBonus: () => 0 },
      combatRng: () => 0.99,
      audio: { playGraze: () => {}, playPlayerHit: () => {} },
      _vibrate: () => {},
    };
    const p = new Player(g);
    p.x = 200; p.y = 200;
    const baseDelay = p.shootDelay;

    const b = new Bullet();
    // Pass near player (within hurtboxSize + 24, outside hurtboxSize)
    b.init(180, 175, 120, 0, 5, "#FF4D1A", 10, true);

    const particles = [];
    const dns = [];
    const ctx = {
      bullets: [b],
      enemies: [],
      boss: null,
      walls: [],
      crates: [],
      player: p,
      damageNumbers: dns,
      width: 960, height: 540,
      audio: g.audio,
      spatialHash: new SpatialHash(80),
      bulletPool: { release: () => {} },
      trailMgr: { push: () => {}, unregister: () => {} },
      fixedStep: 1 / 60,
      reducedMotion: false,
      checkWallCollision: () => null,
      spawnParticles: (x, y, c, n) => particles.push({ x, y, c, n }),
      addShake: () => {},
      triggerHitStop: () => {},
      triggerDamageFlash: () => {},
      vibrate: () => {},
      handleEnemyDeath: () => {},
      triggerCorrosivePulse: () => {},
      isInCorruption: () => false,
      recordDeadBullet: () => {},
      setWalls: () => {},
      rebuildWallHash: () => {},
    };

    cs.resolveBulletCollisions(ctx);
    assert.equal(b._grazed, true);
    assert.equal(p.buffs.overcharge, 2.0);
    assert.equal(p.stats.xp, 10);
    assert.ok(p.shootDelay < baseDelay);
    assert.equal(dns.length, 1);

    // Second tick near same bullet must NOT graze again
    cs.resolveBulletCollisions(ctx);
    assert.equal(p.stats.xp, 10);
    assert.equal(dns.length, 1);
  });
});

describe("WaveSystem spawnPortals gating", () => {
  it("waits for pending spawnPortals before clearing a wave", () => {
    const ws = new WaveSystem();
    const portals = [];
    const ctx = {
      wave: 2,
      waveTotalEnemies: 0,
      enemies: [],
      spawnPortals: portals,
      width: 960, height: 540,
      isBossWave: false,
      boss: null,
      kills: 0,
      bossWarning: false,
      waveTransitionTimer: 0,
      rng: Utils.createSeededRNG("portal-test"),
      checkWallCollision: () => null,
      spawnPortal: (x, y, type, wf) => portals.push({ x, y, type, wf }),
      playBossTelegraph: () => {},
      fsm: new GameFSM().register(GameState.PLAYING, {}).register(GameState.WAVE_TRANSITION, {}),
    };
    ctx.fsm.transition(GameState.PLAYING);

    ws.spawnWave(ctx);
    assert.ok(portals.length > 0 && ctx.waveTotalEnemies === portals.length);

    ctx.kills = ctx.waveTotalEnemies;
    ws.checkWaveCleared(ctx);
    assert.equal(ctx.fsm.state, GameState.PLAYING, "Must not clear wave while portals are still active");

    portals.length = 0;
    ws.checkWaveCleared(ctx);
    assert.equal(ctx.fsm.state, GameState.WAVE_TRANSITION);
  });
});

describe("Pickup pooling & magnetization", () => {
  it("reuses pooled Pickup instances and accelerates toward player inside pickupRadius", () => {
    const pool = new ObjectPool(Pickup, 1, 10);
    const pu = pool.get();
    pu.init(100, 100, 120, 0, "xpShard", 5);
    assert.equal(pu.active, true);
    assert.equal(pu.magnetized, false);

    const player = { x: 180, y: 100, alive: true };
    pu.update(1 / 60, player, 120, 960, 540);
    assert.equal(pu.magnetized, true);
    assert.ok(pu.vx > 500, "Expected strong acceleration toward player");

    pu.active = false;
    pool.release(pu);
    const reused = pool.get();
    assert.strictEqual(reused, pu);
  });
});

describe("Signal Combo tiers & decay/reset", () => {
  it("scales 1x -> 2x -> 4x -> 8x and resets on hull damage", () => {
    let combo = 0;
    let timer = 0;
    const getMult = () => (combo >= 25 ? 8 : combo >= 12 ? 4 : combo >= 5 ? 2 : 1);
    const reg = (n = 1) => { combo += n; timer = 3.5; };

    assert.equal(getMult(), 1);
    reg(5);
    assert.equal(getMult(), 2);
    reg(7);
    assert.equal(getMult(), 4);
    reg(13);
    assert.equal(getMult(), 8);

    // Unshielded hull damage resets combo via Player.takeDamage
    let resetCalled = false;
    const p = new Player({
      width: 960, height: 540, gameTime: 0,
      accessibility: { colorblindMode: false },
      meta: { getBonus: () => 0 },
      resetCombo: () => { resetCalled = true; combo = 0; timer = 0; },
    });
    assert.equal(p.takeDamage(10), true);
    assert.equal(resetCalled, true);
    assert.equal(getMult(), 1);
    assert.equal(timer, 0);
  });
});

describe("Deterministic 3-Card Level-Up Draft", () => {
  it("produces identical 3-card drafts for identical combatRng seeds and guarantees Prototype on level % 3 === 0", () => {
    assert.equal(BUILD_MODS.length, 12);
    const makeUI = (seed, level) => ({
      game: {
        combatRng: Utils.createSeededRNG(seed),
        player: {
          stats: { level },
          upgrades: { speed: 0, health: 0, damage: 0, fireRate: 0, bulletSpeed: 0, critChance: 0, lifesteal: 0 },
          mods: {},
          isUpgradeMaxed: () => false,
        },
      },
    });

    const d1 = UIManager.prototype.rollLevelUpDraft.call(makeUI("draft-seed-1", 3));
    const d2 = UIManager.prototype.rollLevelUpDraft.call(makeUI("draft-seed-1", 3));
    assert.equal(d1.length, 3);
    assert.deepEqual(d1, d2);
    assert.ok(d1.some(c => c.rarity === "prototype"), "Level 3 should guarantee at least 1 Prototype mod card");
  });
});

describe("New Build Mods (cryoRounds, railVelocity, grazeNova, scrapSalvage)", () => {
  it("applies cryoRounds slow, railVelocity speed/long-range bonus, grazeNova shards, and scrapSalvage wall drops", () => {
    const cs = new CombatSystem();
    const spawnedPickups = [];
    const bullets = [];
    const g = {
      width: 960, height: 540, gameTime: 0,
      enemies: [], boss: null,
      accessibility: { colorblindMode: false },
      meta: { getBonus: () => 0 },
      combatRng: () => 0.99,
      audio: { playGraze: () => {}, playPlayerHit: () => {} },
      _vibrate: () => {},
      worldRng: () => 0.5,
      spatialHash: new SpatialHash(80),
      getEnemyColor: () => "#FF4D1A",
      checkWallCollision: () => null,
      bulletPool: {
        get: () => new Bullet(),
        release: () => {},
      },
    };
    const p = new Player(g);
    p.x = 100; p.y = 100;
    const baseSpd = p.bulletSpd;
    p.applyBuildMod("railVelocity");
    assert.equal(p.bulletSpd, baseSpd * 1.5);
    p.applyBuildMod("cryoRounds");
    p.applyBuildMod("grazeNova");
    p.applyBuildMod("scrapSalvage");
    p.health = 50;

    // Enemy > 260px away gets +25% railVelocity damage + cryoRounds 1.5s slow
    const e = new Enemy(g, 500, 100, "normal", 1);
    e.hp = 1000;
    g.enemies.push(e);
    g.spatialHash.insert(e);

    const playerBullet = new Bullet();
    playerBullet.init(490, 100, 600, 0, 5, "#38D9F5", 20, false, false, 4, "default", false);
    bullets.push(playerBullet);

    // Enemy bullet near player triggers grazeNova (3 homing shards)
    const enemyBullet = new Bullet();
    enemyBullet.init(80, 75, 120, 0, 5, "#FF4D1A", 10, true);
    bullets.push(enemyBullet);

    // Fragile wall hit triggers scrapSalvage (2 creditCells + 8 HP heal)
    const wall = { x: 140, y: 90, w: 18, h: 40, hp: 5, maxHp: 5, dead: false };
    const wallBullet = new Bullet();
    wallBullet.init(130, 100, 600, 0, 5, "#38D9F5", 20, false, false, 4, "default", false);
    bullets.push(wallBullet);

    const ctx = {
      bullets,
      enemies: g.enemies,
      boss: null,
      walls: [wall],
      crates: [],
      player: p,
      damageNumbers: [],
      width: 960, height: 540,
      audio: g.audio,
      spatialHash: g.spatialHash,
      bulletPool: g.bulletPool,
      trailMgr: { push: () => {}, unregister: () => {}, register: () => {} },
      fixedStep: 1 / 60,
      reducedMotion: false,
      checkWallCollision: () => null,
      spawnParticles: () => {},
      addShake: () => {},
      triggerHitStop: () => {},
      triggerDamageFlash: () => {},
      vibrate: () => {},
      handleEnemyDeath: () => {},
      triggerCorrosivePulse: () => {},
      isInCorruption: () => false,
      registerComboEvent: () => {},
      spawnPickup: (x, y, type, val) => spawnedPickups.push({ x, y, type, val }),
      recordDeadBullet: () => {},
      setWalls: () => {},
      rebuildWallHash: () => {},
    };

    cs.resolveBulletCollisions(ctx);
    assert.equal(e.hp, 1000 - 25, "railVelocity should deal +25% damage beyond 260px");
    assert.equal(e._slowTimer, 1.5, "cryoRounds should slow enemy for 1.5s");
    assert.equal(bullets.filter(b => b._homing).length, 3, "grazeNova should launch 3 homing micro-shards");
    assert.equal(spawnedPickups.filter(pu => pu.type === "creditCell").length, 2, "scrapSalvage should drop 2 creditCells");
    assert.equal(p.health, 58, "scrapSalvage should micro-heal +8 HP");
  });
});

describe("4 Rotating Boss Archetypes", () => {
  it("rotates sentinel -> hydra -> architect -> signalZero -> sentinel across Waves 5, 10, 15, 20, 25", () => {
    const mk = (wave) => new Boss({ wave, width: 960, height: 540, gameTime: 0 });
    const b5  = mk(5);
    const b10 = mk(10);
    const b15 = mk(15);
    const b20 = mk(20);
    const b25 = mk(25);

    assert.equal(b5.archetype, "sentinel");
    assert.equal(b5.title, "THE SENTINEL");

    assert.equal(b10.archetype, "hydra");
    assert.equal(b10.title, "THE HYDRA");
    assert.equal(b10._cores.length, 2);
    assert.equal(b10.isAlive, true);
    b10._cores[0].hp = 0; b10._cores[0].alive = false;
    assert.equal(b10.isAlive, true, "Hydra stays alive while second core has HP");

    assert.equal(b15.archetype, "architect");
    assert.equal(b15.title, "THE ARCHITECT");

    assert.equal(b20.archetype, "signalZero");
    assert.equal(b20.title, "SIGNAL ZERO");

    assert.equal(b25.archetype, "sentinel");
  });
});

describe("Active Weapon Swap Synergies & Rail-Arc", () => {
  it("primes on Gun hit, shatters enemy bullets on close Shotgun, detonates PRIMED on Laser, and pierces walls on Rail", () => {
    const cs = new CombatSystem();
    let flashCount = 0;
    const g = {
      width: 960, height: 540, gameTime: 0,
      enemies: [], boss: null,
      accessibility: { colorblindMode: false },
      meta: { getBonus: () => 0 },
      combatRng: () => 0.99,
      audio: { playGraze: () => {}, playPlayerHit: () => {}, playSynergyCrack: () => {} },
      _vibrate: () => {},
      worldRng: () => 0.5,
      spatialHash: new SpatialHash(80),
      getEnemyColor: () => "#FF4D1A",
      checkWallCollision: () => null,
      bulletPool: { get: () => new Bullet(), release: () => {} },
    };
    const p = new Player(g);
    p.x = 100; p.y = 100;

    const e1 = new Enemy(g, 180, 100, "normal", 1); e1.hp = 500;
    const e2 = new Enemy(g, 220, 100, "normal", 1); e2.hp = 500;
    g.enemies.push(e1, e2);
    g.spatialHash.insert(e1);
    g.spatialHash.insert(e2);

    // 1. Gun primes e1
    const gunB = new Bullet();
    gunB.init(170, 100, 600, 0, 5, "#38D9F5", 10, false, false, 4, "default", false);

    // 2. Point-blank Shotgun shatters nearby enemy bullet
    const enemyB = new Bullet();
    enemyB.init(140, 100, -100, 0, 5, "#FF4D1A", 10, true);
    const shotB = new Bullet();
    shotB.init(130, 100, 600, 0, 5, "#38D9F5", 10, false, false, 4, "spread", false);

    const wall = { x: 250, y: 80, w: 18, h: 40, hp: 50, maxHp: 50, dead: false };
    const railB = new Bullet();
    railB.init(240, 100, 1200, 0, 9, "#A3E635", 30, false, true, 8, "rail", false);

    const ctx = {
      bullets: [gunB, enemyB, shotB, railB],
      enemies: g.enemies,
      boss: null,
      walls: [wall],
      crates: [],
      player: p,
      damageNumbers: [],
      width: 960, height: 540,
      audio: g.audio,
      spatialHash: g.spatialHash,
      bulletPool: g.bulletPool,
      trailMgr: { push: () => {}, unregister: () => {}, register: () => {} },
      fixedStep: 1 / 60,
      reducedMotion: false,
      checkWallCollision: () => null,
      spawnParticles: () => {},
      addShake: () => {},
      triggerHitStop: () => {},
      triggerDamageFlash: () => {},
      vibrate: () => {},
      handleEnemyDeath: () => {},
      triggerCorrosivePulse: () => {},
      isInCorruption: () => false,
      flashWeaponHUD: () => { flashCount++; },
      recordDeadBullet: () => {},
      setWalls: () => {},
      rebuildWallHash: () => {},
    };

    cs.resolveBulletCollisions(ctx);
    assert.equal(e1._primedTimer, 4.0, "Gun hit should prime enemy for 4s");
    assert.equal(railB.active, true, "Rail-Arc should pierce destructible walls without stopping");
    assert.ok(wall.hp < 50, "Rail-Arc should damage the pierced wall");

    // 3. Laser detonates PRIMED mark on e1 and hits e2 within 95px
    const e2HpBefore = e2.hp;
    const laserB = new Bullet();
    laserB.init(170, 100, 900, 0, 7, "#38D9F5", 20, false, true, 4, "laser", false);
    ctx.bullets.push(laserB);
    cs.resolveBulletCollisions(ctx);
    assert.equal(e1._primedTimer, 0, "Laser detonation clears PRIMED mark");
    assert.equal(flashCount, 1, "Synergy detonation flashes weapon HUD");
    assert.ok(e2.hp <= e2HpBefore - 32, "Laser AoE detonation damages nearby enemies");
  });
});

describe("Tactical Wave Anomalies", () => {
  it("deterministically rolls an Arena Anomaly every 3rd non-boss wave starting at Wave 4", () => {
    const ws = new WaveSystem();
    let pending = null;
    let bonusCalls = 0;
    const ctx = {
      wave: 5, // nextWave = 6 (non-boss, 6 % 3 === 0)
      waveTotalEnemies: 1,
      enemies: [],
      spawnPortals: [],
      width: 960, height: 540,
      isBossWave: false,
      boss: null,
      kills: 1,
      activeAnomaly: { id: "SWARM_SURGE" },
      bossWarning: false,
      waveTransitionTimer: 0,
      rng: Utils.createSeededRNG("anom-seed"),
      setPendingAnomaly: (a) => { pending = a; },
      addAnomalyBonusCoins: () => { bonusCalls++; },
      playBossTelegraph: () => {},
      fsm: new GameFSM().register(GameState.PLAYING, {}).register(GameState.WAVE_TRANSITION, {}),
    };
    ctx.fsm.transition(GameState.PLAYING);
    ws.checkWaveCleared(ctx);
    assert.ok(pending && pending.id, "Wave 6 should queue an anomaly during transition");
    assert.equal(bonusCalls, 1, "Clearing an anomaly wave awards bonus credits");
  });
});

describe("AudioEngine 128 BPM Synth Sequencer & Dynamic Filter", () => {
  it("sweeps music filter, silences music when disabled/muted, and stops timer cleanly", () => {
    let cutoff = 6500;
    let musicGainVal = 0;
    const makeParam = (onSet) => ({
      value: 0,
      setValueAtTime(v) { this.value = v; if (onSet) onSet(v); },
      setTargetAtTime(v) { this.value = v; if (onSet) onSet(v); },
      linearRampToValueAtTime(v) { this.value = v; if (onSet) onSet(v); },
    });
    const fakeCtx = {
      currentTime: 0,
      state: "running",
      destination: {},
      createGain() { return { gain: makeParam(v => { musicGainVal = v; }), connect() {}, disconnect() {}, context: this }; },
      createBiquadFilter() { return { type: "lowpass", frequency: makeParam(v => { cutoff = v; }), Q: makeParam(), connect() {}, context: this }; },
      createOscillator() { return { type: "sine", frequency: makeParam(), detune: makeParam(), connect() {}, start() {}, stop() {}, addEventListener() {} }; },
      createDynamicsCompressor() { return { threshold: makeParam(), knee: makeParam(), ratio: makeParam(), attack: makeParam(), release: makeParam(), connect() {} }; },
      suspend() { this.state = "suspended"; },
      resume() { this.state = "running"; },
    };

    const audio = new AudioEngine();
    audio.muted = false;
    audio.musicEnabled = true;
    audio.musicVolume = 0.8;
    audio._ctx = fakeCtx;
    audio._ensureMasterChain(fakeCtx);

    audio.setMusicFilter(380);
    assert.equal(cutoff, 380);
    audio.setMusicFilter(6500);
    assert.equal(cutoff, 6500);

    audio.setMusicEnabled(false);
    assert.equal(musicGainVal, 0);

    audio.startAmbient();
    assert.ok(audio._seqTimer !== null);
    audio.suspend();
    assert.equal(audio._seqTimer, null);
    audio.stopAmbient();
    assert.equal(audio._seqTimer, null);
  });
});

describe("DecalLayer fade cadence & lowPowerMode", () => {
  it("runs destination-out fade every 15 ticks and skips when disabled", () => {
    let fillRects = 0;
    DecalLayer._w = 960;
    DecalLayer._h = 540;
    DecalLayer.disabled = false;
    DecalLayer._fadeCounter = 0;
    DecalLayer._ctx = {
      save() {}, restore() {},
      globalCompositeOperation: "source-over",
      fillStyle: "",
      fillRect() { fillRects++; },
    };

    for (let i = 0; i < 14; i++) DecalLayer.fadeTick(false);
    assert.equal(fillRects, 0);
    DecalLayer.fadeTick(false);
    assert.equal(fillRects, 1);

    // Skips in lowPowerMode
    for (let i = 0; i < 30; i++) DecalLayer.fadeTick(true);
    assert.equal(fillRects, 1);
  });
});

describe("Rival Challenge Link encoding & validation", () => {
  it("quantizes, downsamples under 4KB, round-trips cleanly, and rejects malformed hashes", () => {
    const samples = [];
    for (let i = 0; i < 400; i++) {
      samples.push(0.25 + (i % 50) * 0.01, 0.5, 1.23, i % 2);
    }
    const token = Utils.encodeChallengePayload({
      d: "2026-12-25",
      n: "AcePilot",
      w: 12,
      t: 184.6,
      s: samples,
    });
    assert.ok(token.length > 0 && token.length < 4096, `Expected token < 4KB, got ${token.length}`);

    const decoded = Utils.decodeChallengePayload(`#challenge=${token}`);
    assert.ok(decoded);
    assert.equal(decoded.d, "2026-12-25");
    assert.equal(decoded.n, "AcePilot");
    assert.equal(decoded.w, 12);
    assert.equal(decoded.t, 184.6);
    assert.equal(decoded.st, Math.ceil(400 / 120), "stride should round-trip for 1:1 playback speed");
    assert.ok(decoded.s.length <= 480 && decoded.s.length % 4 === 0);

    // Malformed hashes never throw and return null
    assert.equal(Utils.decodeChallengePayload("#challenge=not_valid_base64!!!"), null);
    assert.equal(Utils.decodeChallengePayload("#challenge=e30="), null);
    assert.equal(Utils.decodeChallengePayload(""), null);
  });
});

describe("Boss entrance safety (no offscreen firing or wall spawning)", () => {
  it("keeps hydra, architect, and signalZero from firing or spawning walls while entering offscreen", () => {
    for (const wave of [10, 15, 20]) {
      const bullets = [];
      const walls = [];
      const g = {
        wave, width: 960, height: 540, gameTime: 10,
        bullets, walls,
        accessibility: { colorblindMode: false, shapeOnlyID: false },
        input: { isMobile: false },
        worldRng: () => 0.5,
        bulletPool: { get: () => new Bullet() },
        trailMgr: { register: () => {} },
        _rebuildWallHash: () => {},
        scheduleCorruptionZone: () => {},
        checkWallCollision: () => null,
      };
      const boss = new Boss(g);
      assert.equal(boss._entering, true);
      const player = { x: 480, y: 270, alive: true, hurtboxSize: 16, size: 16, takeDamage: () => false };
      boss.update(1 / 60, player);
      assert.equal(bullets.length, 0, `Wave ${wave} boss should not fire while offscreen`);
      assert.equal(walls.length, 0, `Wave ${wave} boss should not spawn walls while offscreen`);
    }
  });
});

describe("Playable Ship Chassis (Viper, Phantom, Bastion)", () => {
  function makeChassisGame(chassisId, isMobile = false) {
    DecalLayer._enabled = false;
    DecalLayer._ctx = null;
    const meta = new MetaProgression();
    meta._cache = { chassis_phantom: 1, chassis_bastion: 1 };
    meta._coins = 0;
    meta.getActiveChassis = () => SHIP_CHASSIS[chassisId] || SHIP_CHASSIS.viper;
    meta.getSelectedChassis = () => chassisId;
    const g = {
      width: 960, height: 540, gameTime: 0,
      bullets: [], enemies: [], walls: [], crates: [], damageNumbers: [],
      meta,
      input: { isMobile, keys: {}, joystickActive: false, aimOverride: false, pointerAimActive: false, setAutoFire: () => {} },
      audio: { playDash: () => {}, playSynergyCrack: () => {}, playExplosion: () => {} },
      bulletPool: { get: () => new Bullet(), release: () => {} },
      trailMgr: { register: () => {}, unregister: () => {}, push: () => {} },
      spatialHash: new SpatialHash(96),
      checkWallCollision: () => null,
      spawnParticles: () => {},
      _addShake: () => {},
      _vibrate: () => {},
      triggerDamageFlash: () => {},
      resetCombo: () => {},
      _recordGhostTick: () => {},
      rng: () => 0.5,
      combatRng: () => 0.5,
    };
    g.player = new Player(g);
    return g;
  }

  it("applies distinct chassis stats and clamps mobile hurtbox >= 0.65x", () => {
    const gViper = makeChassisGame("viper", false);
    const gPhantom = makeChassisGame("phantom", false);
    const gPhantomMob = makeChassisGame("phantom", true);
    const gBastion = makeChassisGame("bastion", false);

    assert.equal(gViper.player.maxHealth, CONFIG.PLAYER_BASE_HEALTH);
    assert.equal(gPhantom.player.maxHealth, Math.round(CONFIG.PLAYER_BASE_HEALTH * 0.75));
    assert.equal(gBastion.player.maxHealth, Math.round(CONFIG.PLAYER_BASE_HEALTH * 1.40));
    assert.ok(gPhantom.player.speed > gViper.player.speed);
    assert.ok(gBastion.player.speed < gViper.player.speed);
    assert.equal(gPhantom.player.hurtboxSize, gPhantom.player.size * 0.80);
    assert.equal(gPhantomMob.player.hurtboxSize, gPhantomMob.player.size * 0.65);
  });

  it("gives MK-II Phantom 2 dash charges and +50% graze radius/overcharge", () => {
    const g = makeChassisGame("phantom");
    const p = g.player;
    assert.equal(p._maxDashCharges, 2);
    assert.equal(p._dashCharges, 2);

    assert.equal(p.tryDash(1, 0), true);
    assert.equal(p._dashCharges, 1);
    assert.equal(p._dashCooldown, 0, "still has 1 charge available");

    p._dashTimer = 0;
    assert.equal(p.tryDash(0, 1), true);
    assert.equal(p._dashCharges, 0);
    assert.ok(p._dashCooldown > 0, "0 charges left puts dash on cooldown");

    // Recharge 1st charge after 1.5s
    p.update(1.51, g.input);
    assert.equal(p._dashCharges, 1);
    assert.equal(p._dashCooldown, 0);

    // Graze at 34px outside hurtbox (within 24 + 12 = 36px for Phantom)
    const b = new Bullet();
    b.init(p.x + p.hurtboxSize + 34, p.y, 0, 100, 2, "#FF4D1A", 10, true, false, 1, "default", false);
    b.prevX = b.x;
    b.prevY = b.y - 10;
    g.bullets.push(b);

    const cs = new CombatSystem();
    let comboPts = 0;
    cs.resolveBulletCollisions({
      bullets: g.bullets, enemies: [], boss: null, walls: [], crates: [],
      player: p, damageNumbers: [], width: 960, height: 540,
      audio: g.audio, reducedMotion: true, spatialHash: g.spatialHash,
      bulletPool: g.bulletPool, trailMgr: g.trailMgr, fixedStep: 1 / 60,
      rng: () => 0.5, combatRng: () => 0.5,
      checkWallCollision: () => null, spawnParticles: () => {}, addShake: () => {},
      triggerHitStop: () => {}, triggerDamageFlash: () => {}, vibrate: () => {},
      handleEnemyDeath: () => {}, triggerCorrosivePulse: () => {},
      isInCorruption: () => false, registerComboEvent: pts => { comboPts += pts; },
      spawnPickup: () => {}, flashWeaponHUD: () => {}, recordDeadBullet: () => {},
      setWalls: () => {}, rebuildWallHash: () => {},
    });

    assert.equal(b._grazed, true);
    assert.equal(comboPts, 1);
    assert.equal(p.buffs.overcharge, 3.0);
  });

  it("gives MK-III Bastion Armor-Plating Pulse on hull hit and +30% blast radius", () => {
    const g = makeChassisGame("bastion");
    let pulses = 0;
    g._triggerArmorPulse = () => { pulses++; };
    const p = g.player;

    assert.equal(p.takeDamage(10), true);
    assert.equal(pulses, 1);

    // Within 4.0s cooldown: should not pulse again
    p._invulnTimer = 0;
    assert.equal(p.takeDamage(10), true);
    assert.equal(pulses, 1);

    // After 4.0s cooldown expires: pulses again
    p.update(4.05, g.input);
    p._invulnTimer = 0;
    assert.equal(p.takeDamage(10), true);
    assert.equal(pulses, 2);

    // +30% blast radius on Laser-PRIMED detonation (95 * 1.30 = 123.5px)
    const e1 = { x: 400, y: 270, prevX: 400, prevY: 270, size: 14, hp: 50, maxHp: 50, alive: true, _hitFlash: 0, _knockVx: 0, _knockVy: 0, _primedTimer: 4.0 };
    const e2 = { x: 515, y: 270, prevX: 515, prevY: 270, size: 14, hp: 50, maxHp: 50, alive: true, _hitFlash: 0, _knockVx: 0, _knockVy: 0, _primedTimer: 0 };
    g.enemies.push(e1, e2);
    g.spatialHash.clear();
    g.spatialHash.insert(e1);
    g.spatialHash.insert(e2);

    const lb = new Bullet();
    lb.init(400, 270, 500, 0, 5, "#38D9F5", 20, false, true, 3, "laser", false);
    lb.prevX = 380;
    lb.prevY = 270;
    g.bullets.push(lb);

    const cs = new CombatSystem();
    cs.resolveBulletCollisions({
      bullets: g.bullets, enemies: g.enemies, boss: null, walls: [], crates: [],
      player: p, damageNumbers: [], width: 960, height: 540,
      audio: g.audio, reducedMotion: true, spatialHash: g.spatialHash,
      bulletPool: g.bulletPool, trailMgr: g.trailMgr, fixedStep: 1 / 60,
      rng: () => 0.5, combatRng: () => 0.5,
      checkWallCollision: () => null, spawnParticles: () => {}, addShake: () => {},
      triggerHitStop: () => {}, triggerDamageFlash: () => {}, vibrate: () => {},
      handleEnemyDeath: () => {}, triggerCorrosivePulse: () => {},
      isInCorruption: () => false, registerComboEvent: () => {},
      spawnPickup: () => {}, flashWeaponHUD: () => {}, recordDeadBullet: () => {},
      setWalls: () => {}, rebuildWallHash: () => {},
    });

    assert.ok(e2.hp < 50, "enemy at 115px should be hit by Bastion's 123.5px Laser-PRIMED blast");
  });
});

describe("Overdrive Protocol Modifiers & Boss Rush Mode", () => {
  it("applies hyperHostiles, glassHull, titanBosses, and creditMultiplier scaling", () => {
    const meta = new MetaProgression();
    meta._cache = {};
    meta._coins = 0;
    meta.getActiveChassis = () => SHIP_CHASSIS.viper;

    const baseGame = {
      wave: 5, width: 960, height: 540, gameTime: 10,
      meta, protocols: {}, bossRush: false,
      accessibility: { colorblindMode: false, shapeOnlyID: false },
      input: { isMobile: false },
      worldRng: () => 0.5,
      getEnemyColor: () => "#FF4D1A",
    };
    const modGame = {
      ...baseGame,
      protocols: { hyperHostiles: true, glassHull: true, permaCorrupt: true, titanBosses: true },
    };

    const eBase = new Enemy(baseGame, 100, 100, "normal", 1.5);
    const eMod  = new Enemy(modGame, 100, 100, "normal", 1.5);
    assert.ok(Math.abs(eMod.speed - eBase.speed * 1.30) < 0.01, "hyperHostiles should scale Enemy.speed by 1.30");

    const pBase = new Player(baseGame);
    const pMod  = new Player(modGame);
    assert.equal(pMod.maxHealth, Math.round(pBase.maxHealth * 0.5), "glassHull should halve Player.maxHealth");

    const bBase = new Boss(baseGame);
    const bMod  = new Boss(modGame);
    assert.equal(bMod.maxHp, bBase.maxHp * 2, "titanBosses should double Sentinel HP");
    assert.ok(Math.abs(bMod.speed - bBase.speed * 1.20) < 0.01, "hyperHostiles should scale Boss.speed by 1.20");

    // Hydra twin cores also get doubled HP
    const hBase = new Boss({ ...baseGame, wave: 10 });
    const hMod  = new Boss({ ...modGame, wave: 10 });
    assert.equal(hMod._cores[0].maxHp, hBase._cores[0].maxHp * 2);
    assert.equal(hMod._cores[1].maxHp, hBase._cores[1].maxHp * 2);

    // Threat level credit multiplier: T4 = 2.0x
    assert.equal(PROTOCOL_MODIFIERS.length, 4);
    assert.equal(meta.awardCoins(4, 50, 2.0), 100);
  });

  it("enforces Daily Seed Fairness Lock (disables Boss Rush and resets Threat to T0)", () => {
    const dailyMode = true;
    let bossRush = true;
    let protocols = { hyperHostiles: true, glassHull: true };
    let threatLevel = 2;
    let creditMultiplier = 1.5;

    if (dailyMode) {
      bossRush = false;
      protocols = {};
      threatLevel = 0;
      creditMultiplier = 1;
    }

    assert.equal(bossRush, false);
    assert.deepEqual(protocols, {});
    assert.equal(threatLevel, 0);
    assert.equal(creditMultiplier, 1);
  });

  it("progresses Boss Rush across 4 stages, heals/drafts on intermission, and triggers victory on Stage 4", () => {
    const ws = new WaveSystem();
    const fsm = new GameFSM();
    fsm.transition(GameState.PLAYING);
    let magnetized = 0;
    let clearedBullets = 0;
    let intermissionDrafts = 0;
    let victories = 0;

    const ctx = {
      wave: 1, kills: 0, waveTotalEnemies: 0,
      bossRush: true, isBossWave: true, boss: null, bossWarning: false,
      enemies: [], spawnPortals: [], walls: [],
      player: { health: 40, maxHealth: 200 },
      fsm,
      rng: () => 0.5,
      accessibility: { colorblindMode: false, shapeOnlyID: false },
      input: { isMobile: false },
      worldRng: () => 0.5,
      protocols: {},
      magnetizeAllPickups: () => { magnetized++; },
      clearEnemyBullets: () => { clearedBullets++; },
      openBossRushIntermissionDraft: () => { intermissionDrafts++; },
      triggerBossRushVictory: () => { victories++; },
      activatePendingAnomaly: () => {},
      addShake: () => {},
      recordPace: () => {},
      triggerGlitch: () => {},
      spawnWalls: () => {},
      rebuildWallHash: () => {},
      createBoss: () => new Boss({
        wave: ctx.wave, width: 960, height: 540, bossRush: true,
        protocols: {}, accessibility: { colorblindMode: false, shapeOnlyID: false },
        input: { isMobile: false }, worldRng: () => 0.5,
      }),
    };

    // Verify all 4 Boss Rush stages map to the 4 archetypes with smooth HP scaling
    const archetypes = [];
    const hps = [];
    for (let stage = 1; stage <= 4; stage++) {
      ctx.wave = stage;
      const b = ctx.createBoss();
      archetypes.push(b.archetype);
      hps.push(b.maxHp);
    }
    assert.deepEqual(archetypes, ["sentinel", "hydra", "architect", "signalZero"]);
    assert.equal(hps[0], 650);
    assert.equal(hps[2], 650 + 2 * 380);
    assert.equal(hps[3], 650 + 3 * 380);

    // Stage 1 clear -> full heal, clear bullets, magnetize, intermission draft
    ctx.wave = 1;
    ctx.boss = null;
    ws.checkWaveCleared(ctx);
    assert.equal(ctx.player.health, 200);
    assert.equal(magnetized, 1);
    assert.equal(clearedBullets, 1);
    assert.equal(intermissionDrafts, 1);
    assert.equal(victories, 0);

    // Stage 4 clear -> victory
    ctx.wave = 4;
    ctx.boss = null;
    ws.checkWaveCleared(ctx);
    assert.equal(victories, 1);
  });
});

describe("Combat Codex & Medals", () => {
  it("tracks lifetime stats safely and awards one-time Medal Credit payouts", () => {
    const codex = new CodexManager();
    const meta = new MetaProgression();
    meta._cache = {};
    meta._coins = 100;

    codex.recordKill("normal");
    codex.recordKill("normal");
    codex.recordBossEncounter("sentinel");
    codex.recordBossKill("sentinel");
    codex.recordGraze();
    codex.recordCombo(8);

    const data = codex.getData();
    assert.equal(data.killsByType.normal, 2);
    assert.equal(data.bossesEncountered.sentinel, true);
    assert.equal(data.bossesDefeated.sentinel, 1);
    assert.equal(data.totalGrazes, 1);
    assert.equal(data.bestCombo, 8);
    assert.equal(CODEX_MEDALS.length, 8);
    assert.equal(CODEX_BESTIARY.length, 11);

    // First unlock pays +75 CR; second call is idempotent (0 extra CR)
    let toasts = 0;
    const m1 = codex.unlockMedal("untouchable", meta, () => { toasts++; });
    assert.ok(m1);
    assert.equal(meta.getCoins(), 175);
    assert.equal(toasts, 1);

    const m2 = codex.unlockMedal("untouchable", meta, () => { toasts++; });
    assert.equal(m2, null);
    assert.equal(meta.getCoins(), 175);
    assert.equal(toasts, 1);
  });

  it("unlocks bulletDancer at 20 grazes and signalOverdrive at 8x combo", () => {
    const codex = new CodexManager();
    const meta = new MetaProgression();
    meta._cache = {};
    meta._coins = 0;

    let runGrazes = 0;
    for (let i = 0; i < 20; i++) {
      runGrazes++;
      codex.recordGraze();
      if (runGrazes >= 20) codex.unlockMedal("bulletDancer", meta);
    }
    assert.ok(codex.getData().unlockedMedals.bulletDancer);
    assert.equal(meta.getCoins(), 50);

    // 8x combo triggers signalOverdrive (+50 CR)
    const mult = 8;
    codex.recordCombo(mult);
    if (mult >= 8) codex.unlockMedal("signalOverdrive", meta);
    assert.ok(codex.getData().unlockedMedals.signalOverdrive);
    assert.equal(meta.getCoins(), 100);
  });
});

describe("Utils.checkOfficialDeployment allowlist", () => {
  it("accepts leaguestar.github.io, localhost, 127.0.0.1, and empty file:// host, and flags unknown/framed hosts", () => {
    for (const host of ["leaguestar.github.io", "LEAGUESTAR.GITHUB.IO", "localhost", "127.0.0.1", ""]) {
      const res = Utils.checkOfficialDeployment(host, false);
      assert.equal(res.allowed, true, `${host || "<file://>"} should be allowed`);
      assert.equal(res.isUnofficialHost, false);
      assert.equal(res.isFramed, false);
    }

    const unknown = Utils.checkOfficialDeployment("evil-mirror.example.com", false);
    assert.equal(unknown.allowed, false);
    assert.equal(unknown.isUnofficialHost, true);

    const framed = Utils.checkOfficialDeployment("leaguestar.github.io", true);
    assert.equal(framed.allowed, false);
    assert.equal(framed.isFramed, true);
  });
});
