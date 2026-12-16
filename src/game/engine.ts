import { audio } from './audio';
import {
  HERO_MAP,
  PASSIVE_LIST,
  PASSIVES,
  STANDARD_RUN_DURATION_SECONDS,
  WEAPON_LIST,
  WEAPONS,
} from './data';
import { getSpriteAtlas, type SpriteAtlas } from './sprites';
import type {
  ChestRewardData,
  EnemyType,
  EquippedPassiveState,
  EquippedWeaponState,
  GameMode,
  HeroId,
  HudSnapshot,
  PassiveId,
  RunSummary,
  SaveProfile,
  UpgradeChoice,
  WeaponId,
} from './types';

interface Enemy {
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  kbx: number;
  kby: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  radius: number;
  xpValue: number;
  isElite: boolean;
  isBoss: boolean;
  flashTimer: number;
  slowTimer: number;
  animOffset: number;
  facingLeft: boolean;
  bossActionTimer: number;
  bossDashTimer: number;
  bossDashVx: number;
  bossDashVy: number;
  lastGarlicHit: number;
  lastBookHit: number;
  lastWaterHit: number;
}

interface Projectile {
  kind: 'dagger' | 'boss_bolt';
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  pierce: number;
  life: number;
  evolved: boolean;
  hitIds: Set<number>;
  weaponId?: WeaponId;
}

interface WhipSlash {
  x: number;
  y: number;
  width: number;
  height: number;
  dir: 1 | -1;
  life: number;
  maxLife: number;
  evolved: boolean;
}

interface LightningBolt {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  evolved: boolean;
  points: { x: number; y: number }[];
}

interface WaterZone {
  x: number;
  y: number;
  radius: number;
  damage: number;
  life: number;
  maxLife: number;
  evolved: boolean;
}

interface Pickup {
  kind: 'gem' | 'coin' | 'chicken' | 'magnet' | 'chest';
  x: number;
  y: number;
  value: number;
  magnetized: boolean;
  age: number;
}

interface Candelabra {
  x: number;
  y: number;
  hp: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface DamageText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onLevelUp: (choices: UpgradeChoice[]) => void;
  onChestReward: (reward: ChestRewardData) => void;
  onVictoryChoice: () => void;
  onGameOver: (summary: RunSummary) => void;
  onPauseRequest: () => void;
}

const MAX_WEAPONS = 6;
const MAX_PASSIVES = 6;
const CELL_SIZE = 72;

function cellKey(cx: number, cy: number): number {
  return ((cx + 32768) << 16) | ((cy + 32768) & 0xffff);
}

function hash2D(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private atlas: SpriteAtlas;
  private tileCanvas: HTMLCanvasElement;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastFrameTs = 0;
  private paused = false;
  private destroyed = false;
  private running = false;

  // Profile & run settings
  private profile!: SaveProfile;
  private heroId: HeroId = 'aldric';
  private mode: GameMode = 'STANDARD';
  private endlessActive = false;

  // Player state
  private px = 0;
  private py = 0;
  private facingX = 1;
  private facingY = 0;
  private facingLeft = false;
  private walkAnimTime = 0;
  private isMoving = false;
  private hp = 100;
  private maxHp = 100;
  private invulnTimer = 0;
  private level = 1;
  private xp = 0;
  private xpToNext = 12;
  private kills = 0;
  private goldEarned = 0;
  private revivalsLeft = 0;
  private weapons: EquippedWeaponState[] = [];
  private passives: EquippedPassiveState[] = [];
  private weaponCooldowns: Partial<Record<WeaponId, number>> = {};

  // Orbitals & timers
  private grimoireAngle = 0;
  private grimoireCycleTimer = 0;
  private garlicPulseTimer = 0;
  private garlicVisualPulse = 0;
  private magnetVacuumTimer = 0;

  // World & entities
  private elapsedSeconds = 0;
  private nextEnemyId = 1;
  private enemies: Enemy[] = [];
  private spatialGrid = new Map<number, Enemy[]>();
  private projectiles: Projectile[] = [];
  private whipSlashes: WhipSlash[] = [];
  private lightningBolts: LightningBolt[] = [];
  private waterZones: WaterZone[] = [];
  private pickups: Pickup[] = [];
  private candelabras: Candelabra[] = [];
  private particles: Particle[] = [];
  private damageTexts: DamageText[] = [];

  // Director state
  private spawnTimer = 0;
  private swarmTimer = 28;
  private eliteTimer = 68;
  private candelabraTimer = 4;
  private bossSpawnedCount = 0;
  private nextBossTime = STANDARD_RUN_DURATION_SECONDS;
  private hudSyncTimer = 0;

  // Camera & juice
  private camX = 0;
  private camY = 0;
  private viewScale = 1;
  private viewW = 1280;
  private viewH = 720;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private bannerMessage: string | null = null;
  private bannerTimer = 0;
  private screenFlashAlpha = 0;
  private screenFlashColor = '#ffffff';

  // Input state
  private keys = new Set<string>();
  private pointerActive = false;
  private activePointerId: number | null = null;
  private pointerOriginX = 0;
  private pointerOriginY = 0;
  private pointerCurrX = 0;
  private pointerCurrY = 0;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.atlas = getSpriteAtlas();
    this.tileCanvas = this.createGroundTile();
    this.callbacks = callbacks;

    this.bindEvents();
    this.resize();
  }

  private createGroundTile(): HTMLCanvasElement {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;

    // 60% calm dark slate cemetery stone floor so monsters pop cleanly
    g.fillStyle = '#131622';
    g.fillRect(0, 0, size, size);

    // Subtle pixel stone blocks (32x32)
    const block = 32;
    for (let by = 0; by < 4; by++) {
      for (let bx = 0; bx < 4; bx++) {
        const offset = (by % 2) * 16;
        const x = (bx * block + offset) % size;
        const y = by * block;
        const shade = (bx + by) % 2 === 0 ? '#161a28' : '#141824';
        g.fillStyle = shade;
        g.fillRect(x + 2, y + 2, block - 4, block - 4);

        // Subtle stone highlight & shadow
        g.fillStyle = '#1c2132';
        g.fillRect(x + 2, y + 2, block - 4, 2);
        g.fillStyle = '#0f121b';
        g.fillRect(x + 2, y + block - 4, block - 4, 2);
      }
    }

    // Tiny subtle dark moss / pebbles
    const speckles = [
      [12, 18, '#1b2624'],
      [14, 18, '#1b2624'],
      [74, 46, '#1f2536'],
      [104, 88, '#1b2624'],
      [42, 110, '#1e2436'],
      [88, 12, '#1a2030'],
    ] as const;
    for (const [sx, sy, col] of speckles) {
      g.fillStyle = col;
      g.fillRect(sx, sy, 3, 3);
    }

    return c;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (
      [
        'w',
        'a',
        's',
        'd',
        'arrowup',
        'arrowdown',
        'arrowleft',
        'arrowright',
      ].includes(k)
    ) {
      this.keys.add(k);
    }
    if ((k === 'escape' || k === 'p') && this.running && !this.paused) {
      this.callbacks.onPauseRequest();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());
  };

  private onBlur = () => {
    this.keys.clear();
    this.pointerActive = false;
    this.activePointerId = null;
  };

  private onPointerDown = (e: PointerEvent) => {
    if (!this.running || this.paused) return;
    if (this.pointerActive && this.activePointerId !== null) return;
    audio.unlock();
    this.pointerActive = true;
    this.activePointerId = e.pointerId;
    this.pointerOriginX = e.clientX;
    this.pointerOriginY = e.clientY;
    this.pointerCurrX = e.clientX;
    this.pointerCurrY = e.clientY;
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.pointerActive || e.pointerId !== this.activePointerId) return;
    this.pointerCurrX = e.clientX;
    this.pointerCurrY = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    if (e.pointerId !== this.activePointerId) return;
    this.pointerActive = false;
    this.activePointerId = null;
  };

  private onResize = () => {
    this.resize();
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('resize', this.onResize);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  public destroy() {
    this.destroyed = true;
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('resize', this.onResize);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }

  public resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    const minSide = Math.min(w, h);
    this.viewScale = minSide < 520 ? Math.max(0.75, minSide / 520) : 1;
    this.viewW = w / this.viewScale;
    this.viewH = h / this.viewScale;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(
      dpr * this.viewScale,
      0,
      0,
      dpr * this.viewScale,
      0,
      0
    );
    this.ctx.imageSmoothingEnabled = false;
  }

  public startRun(profile: SaveProfile, heroId: HeroId, mode: GameMode) {
    this.profile = profile;
    this.heroId = heroId;
    this.mode = mode;
    this.endlessActive = mode === 'ENDLESS';

    const hero = HERO_MAP[heroId];
    this.px = 0;
    this.py = 0;
    this.camX = 0;
    this.camY = 0;
    this.facingX = 1;
    this.facingY = 0;
    this.facingLeft = false;
    this.walkAnimTime = 0;

    this.maxHp = hero.baseHp + (profile.upgrades.vitality || 0) * 20;
    this.hp = this.maxHp;
    this.invulnTimer = 0;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 12;
    this.kills = 0;
    this.goldEarned = 0;
    this.revivalsLeft = profile.upgrades.revival || 0;

    this.weapons = [
      {
        id: hero.startingWeapon,
        level: 1,
        evolved: false,
        totalDamage: 0,
      },
    ];
    this.passives = [];
    this.weaponCooldowns = { [hero.startingWeapon]: 0.15 };

    this.grimoireAngle = 0;
    this.grimoireCycleTimer = 0;
    this.garlicPulseTimer = 0;
    this.garlicVisualPulse = 0;
    this.magnetVacuumTimer = 0;

    this.elapsedSeconds = 0;
    this.nextEnemyId = 1;
    this.enemies = [];
    this.projectiles = [];
    this.whipSlashes = [];
    this.lightningBolts = [];
    this.waterZones = [];
    this.pickups = [];
    this.candelabras = [];
    this.particles = [];
    this.damageTexts = [];

    this.spawnTimer = 0;
    this.swarmTimer = 26;
    this.eliteTimer = 65;
    this.candelabraTimer = 3;
    this.bossSpawnedCount = 0;
    this.nextBossTime = STANDARD_RUN_DURATION_SECONDS;
    this.hudSyncTimer = 0;

    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.screenFlashAlpha = 0;
    this.bannerMessage =
      mode === 'ENDLESS'
        ? 'MODO INFINITO — SOBREVIVA À NOITE ETERNA'
        : 'SOBREVIVA POR 5 MINUTOS ATÉ O LORDE NOSFERATU';
    this.bannerTimer = 3.2;

    this.keys.clear();
    this.pointerActive = false;

    // Immediate opening monsters + nearby candelabras so action starts instantly!
    for (let i = 0; i < 22; i++) {
      this.spawnEnemyOnPerimeter(i % 3 === 0 ? 'skeleton' : 'bat');
    }
    for (let i = 0; i < 4; i++) {
      this.spawnCandelabraAroundPlayer();
    }

    this.running = true;
    this.paused = false;
    this.lastFrameTs = performance.now();
    this.emitHud();

    if (this.rafId === null) {
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    if (!paused) {
      this.keys.clear();
      this.pointerActive = false;
      this.lastFrameTs = performance.now();
    }
  }

  public continueEndless() {
    this.endlessActive = true;
    this.nextBossTime = this.elapsedSeconds + 120;
    this.showBanner('MODO INFINITO ATIVADO — A HORDA SE INTENSIFICA', 3.4);
    this.setPaused(false);
    this.emitHud();
  }

  public finishWithVictory(): RunSummary {
    this.running = false;
    this.paused = true;
    return this.buildSummary(true);
  }

  public abandonRun(): RunSummary {
    this.running = false;
    this.paused = true;
    return this.buildSummary(false);
  }

  public applyUpgradeChoice(choice: UpgradeChoice) {
    audio.playUiClick();
    if (choice.kind === 'evolution') {
      const w = this.weapons.find((item) => item.id === choice.id);
      if (w) {
        w.evolved = true;
        this.showBanner(`ARMA EVOLUÍDA: ${WEAPONS[w.id].evolvedName.toUpperCase()}`, 2.6);
        this.triggerScreenFlash('#eab308', 0.28);
      }
    } else if (choice.kind === 'weapon') {
      const id = choice.id as WeaponId;
      const existing = this.weapons.find((w) => w.id === id);
      if (existing) {
        existing.level = Math.min(WEAPONS[id].maxLevel, existing.level + 1);
      } else if (this.weapons.length < MAX_WEAPONS) {
        this.weapons.push({ id, level: 1, evolved: false, totalDamage: 0 });
        this.weaponCooldowns[id] = 0.2;
      }
    } else if (choice.kind === 'passive') {
      const id = choice.id as PassiveId;
      const existing = this.passives.find((p) => p.id === id);
      if (existing) {
        existing.level = Math.min(PASSIVES[id].maxLevel, existing.level + 1);
      } else if (this.passives.length < MAX_PASSIVES) {
        this.passives.push({ id, level: 1 });
      }
      if (id === 'iron_heart') {
        this.maxHp += 25;
        this.hp = Math.min(this.maxHp, this.hp + 25);
      }
    } else if (choice.kind === 'gold_heal') {
      this.goldEarned += Math.round(50 * this.getGoldMult());
      this.hp = Math.min(this.maxHp, this.hp + 35);
      audio.playGold();
    }

    this.setPaused(false);
    this.emitHud();
  }

  // ==========================================================================
  // DERIVED STATS
  // ==========================================================================

  private getPassiveLevel(id: PassiveId): number {
    return this.passives.find((p) => p.id === id)?.level || 0;
  }

  private getDamageMult(): number {
    const hero = HERO_MAP[this.heroId];
    return (
      (hero.bonuses.damageMult || 1) *
      (1 + (this.profile.upgrades.might || 0) * 0.08) *
      (1 + this.getPassiveLevel('whetstone') * 0.12)
    );
  }

  private getAreaMult(): number {
    const hero = HERO_MAP[this.heroId];
    return (
      (hero.bonuses.areaMult || 1) *
      (1 + this.getPassiveLevel('crystal_lens') * 0.14)
    );
  }

  private getCooldownMult(): number {
    const hero = HERO_MAP[this.heroId];
    const mult =
      (hero.bonuses.cooldownMult || 1) *
      Math.pow(0.92, this.getPassiveLevel('hourglass'));
    return Math.max(0.38, mult);
  }

  private getMoveSpeed(): number {
    const hero = HERO_MAP[this.heroId];
    return (
      hero.baseSpeed *
      (hero.bonuses.speedMult || 1) *
      (1 + (this.profile.upgrades.agility || 0) * 0.06) *
      (1 + this.getPassiveLevel('boots') * 0.1)
    );
  }

  private getPickupRadius(): number {
    return (
      78 *
      (1 + (this.profile.upgrades.attraction || 0) * 0.22) *
      (1 + this.getPassiveLevel('soul_magnet') * 0.3)
    );
  }

  private getXpMult(): number {
    return 1 + (this.profile.upgrades.wisdom || 0) * 0.1;
  }

  private getGoldMult(): number {
    return 1.15 * (1 + (this.profile.upgrades.greed || 0) * 0.15);
  }

  // ==========================================================================
  // MAIN LOOP
  // ==========================================================================

  private loop = (ts: number) => {
    if (this.destroyed) return;
    const rawDt = (ts - this.lastFrameTs) / 1000;
    this.lastFrameTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (this.running && !this.paused) {
      this.update(dt);
    }
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.elapsedSeconds += dt;

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.bannerMessage = null;
    }
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.screenFlashAlpha > 0) {
      this.screenFlashAlpha = Math.max(0, this.screenFlashAlpha - dt * 1.4);
    }
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.magnetVacuumTimer > 0) this.magnetVacuumTimer -= dt;

    // Hero passive regen
    const regen = HERO_MAP[this.heroId].bonuses.hpRegen || 0;
    if (regen > 0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + regen * dt);
    }

    this.updatePlayerMovement(dt);
    this.updateDirector(dt);
    this.rebuildSpatialGrid();
    this.updateWeapons(dt);
    this.updateProjectiles(dt);
    this.updateWaterZones(dt);
    this.updateEnemies(dt);
    this.updatePickups(dt);
    this.updateVisualEffects(dt);

    // Smooth camera follow
    this.camX += (this.px - this.camX) * Math.min(1, dt * 10);
    this.camY += (this.py - this.camY) * Math.min(1, dt * 10);

    // Throttled HUD sync (~10x/sec)
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.1) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private updatePlayerMovement(dt: number) {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

    if (dx === 0 && dy === 0 && this.pointerActive) {
      const pdx = this.pointerCurrX - this.pointerOriginX;
      const pdy = this.pointerCurrY - this.pointerOriginY;
      const dist = Math.hypot(pdx, pdy);
      if (dist > 10) {
        dx = pdx / dist;
        dy = pdy / dist;
      }
    }

    const len = Math.hypot(dx, dy);
    if (len > 0.01) {
      dx /= len;
      dy /= len;
      const speed = this.getMoveSpeed();
      this.px += dx * speed * dt;
      this.py += dy * speed * dt;
      this.facingX = dx;
      this.facingY = dy;
      if (Math.abs(dx) > 0.15) {
        this.facingLeft = dx < 0;
      }
      this.walkAnimTime += dt * 7;
      this.isMoving = true;
    } else {
      this.isMoving = false;
    }
  }

  // ==========================================================================
  // HORDE DIRECTOR (HIGH DENSITY MONSTERS!)
  // ==========================================================================

  private updateDirector(dt: number) {
    const t = this.elapsedSeconds;

    // Target simultaneous enemies scales aggressively so screen is packed!
    let targetCount = 48;
    if (t < 45) {
      targetCount = 48 + Math.floor((t / 45) * 45); // 48 -> 93
    } else if (t < 110) {
      targetCount = 93 + Math.floor(((t - 45) / 65) * 85); // 93 -> 178
    } else if (t < 180) {
      targetCount = 178 + Math.floor(((t - 110) / 70) * 100); // 178 -> 278
    } else if (t < 260) {
      targetCount = 278 + Math.floor(((t - 180) / 80) * 95); // 278 -> 373
    } else {
      const extraMin = Math.max(0, (t - 260) / 60);
      targetCount = Math.min(450, 373 + Math.floor(extraMin * 25));
    }

    // Continuous spawning
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const deficit = targetCount - this.enemies.length;
      if (deficit > 0) {
        const batch = Math.min(deficit, t < 60 ? 5 : t < 180 ? 9 : 14);
        for (let i = 0; i < batch; i++) {
          this.spawnEnemyOnPerimeter(this.pickEnemyTypeForTime(t));
        }
      }
      this.spawnTimer = t < 90 ? 0.45 : t < 200 ? 0.34 : 0.25;
    }

    // Periodic dramatic bat/skeleton swarm bursts!
    this.swarmTimer -= dt;
    if (this.swarmTimer <= 0) {
      this.swarmTimer = t > 240 ? 22 : 30;
      const swarmType: EnemyType =
        t < 90 ? 'bat' : t < 180 ? 'skeleton' : Math.random() < 0.55 ? 'bat' : 'ghost';
      const count = t < 100 ? 26 : 40;
      const angleBase = Math.random() * Math.PI * 2;
      for (let i = 0; i < count; i++) {
        if (this.enemies.length >= 460) break;
        const spread = (Math.random() - 0.5) * 0.9;
        this.spawnEnemyAtAngle(swarmType, angleBase + spread);
      }
      if (t > 20) {
        this.showBanner(
          swarmType === 'bat'
            ? 'ENXAME DE MORCEGOS SE APROXIMA!'
            : swarmType === 'ghost'
            ? 'ESPÍRITOS DA CRIPTA DESPERTARAM!'
            : 'LEGIÃO DE ESQUELETOS EM MARCHA!',
          2.1
        );
      }
    }

    // Elite Vampire Knight spawns (drops Treasure Chest!)
    this.eliteTimer -= dt;
    if (this.eliteTimer <= 0) {
      this.eliteTimer = t > 240 ? 45 : 62;
      this.spawnEnemyOnPerimeter('vampire_knight', true, false);
      this.showBanner('ELITE: CAVALEIRO VAMPIRO SURGIU!', 2.4);
    }

    // Final Boss at 5:00 (and recurring empowered bosses in Endless)
    if (t >= this.nextBossTime) {
      const hasActiveBoss = this.enemies.some((e) => e.isBoss);
      if (!hasActiveBoss) {
        this.bossSpawnedCount++;
        this.nextBossTime = t + 120;
        this.spawnEnemyOnPerimeter('nosferatu', false, true);
        audio.playBossSpawn();
        this.triggerShake(0.45, 7);
        this.triggerScreenFlash('#dc2626', 0.25);
        this.showBanner(
          this.bossSpawnedCount === 1
            ? 'CHEFE FINAL: LORDE NOSFERATU DESPERTOU!'
            : `LORDE NOSFERATU (FORMA ${this.bossSpawnedCount}) RETORNOU!`,
          3.8
        );
      }
    }

    // Candelabras for gold/chicken/magnet drops
    this.candelabraTimer -= dt;
    if (this.candelabraTimer <= 0) {
      this.candelabraTimer = 5.5;
      if (this.candelabras.length < 14) {
        this.spawnCandelabraAroundPlayer();
      }
    }
  }

  private pickEnemyTypeForTime(t: number): EnemyType {
    const r = Math.random();
    if (t < 45) {
      return r < 0.58 ? 'bat' : 'skeleton';
    }
    if (t < 110) {
      if (r < 0.34) return 'bat';
      if (r < 0.72) return 'skeleton';
      return 'zombie';
    }
    if (t < 185) {
      if (r < 0.26) return 'bat';
      if (r < 0.52) return 'skeleton';
      if (r < 0.78) return 'zombie';
      return 'ghost';
    }
    if (t < 260) {
      if (r < 0.22) return 'bat';
      if (r < 0.44) return 'skeleton';
      if (r < 0.64) return 'zombie';
      if (r < 0.84) return 'ghost';
      return 'gargoyle';
    }
    if (r < 0.2) return 'bat';
    if (r < 0.38) return 'skeleton';
    if (r < 0.56) return 'zombie';
    if (r < 0.76) return 'ghost';
    if (r < 0.94) return 'gargoyle';
    return 'vampire_knight';
  }

  private spawnEnemyOnPerimeter(
    type: EnemyType,
    isElite = false,
    isBoss = false
  ) {
    const angle = Math.random() * Math.PI * 2;
    this.spawnEnemyAtAngle(type, angle, isElite, isBoss);
  }

  private spawnEnemyAtAngle(
    type: EnemyType,
    angle: number,
    isElite = false,
    isBoss = false
  ) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dist = Math.hypot(vw * 0.5, vh * 0.5) + 65 + Math.random() * 90;
    const x = this.px + Math.cos(angle) * dist;
    const y = this.py + Math.sin(angle) * dist;

    const mins = this.elapsedSeconds / 60;
    const endlessScale =
      this.elapsedSeconds > 300
        ? Math.pow(1.32, (this.elapsedSeconds - 300) / 60)
        : 1;
    const hpScale = (1 + mins * 0.34) * endlessScale;
    const dmgScale = (1 + mins * 0.14) * Math.sqrt(endlessScale);

    const stats: Record<
      EnemyType,
      { hp: number; speed: number; damage: number; radius: number; xp: number }
    > = {
      bat: { hp: 14, speed: 96, damage: 7, radius: 10, xp: 2 },
      skeleton: { hp: 28, speed: 68, damage: 10, radius: 12, xp: 3 },
      zombie: { hp: 56, speed: 50, damage: 13, radius: 13, xp: 5 },
      ghost: { hp: 42, speed: 82, damage: 14, radius: 12, xp: 6 },
      gargoyle: { hp: 125, speed: 58, damage: 19, radius: 18, xp: 12 },
      vampire_knight: { hp: 190, speed: 78, damage: 22, radius: 18, xp: 20 },
      nosferatu: { hp: 2600, speed: 84, damage: 30, radius: 30, xp: 150 },
    };

    const base = stats[type];
    let hp = Math.round(base.hp * hpScale);
    let damage = Math.round(base.damage * dmgScale);
    let radius = base.radius;
    let speed = base.speed + (Math.random() - 0.5) * 10;

    if (isElite) {
      hp = Math.round(hp * 2.8);
      damage = Math.round(damage * 1.3);
      radius += 4;
      speed *= 1.06;
    }
    if (isBoss) {
      const bossMult = Math.pow(1.6, Math.max(0, this.bossSpawnedCount - 1));
      hp = Math.round(base.hp * bossMult);
      damage = Math.round(base.damage * (1 + (this.bossSpawnedCount - 1) * 0.25));
    }

    this.enemies.push({
      id: this.nextEnemyId++,
      type,
      x,
      y,
      vx: 0,
      vy: 0,
      kbx: 0,
      kby: 0,
      hp,
      maxHp: hp,
      speed,
      damage,
      radius,
      xpValue: isElite ? 30 : base.xp,
      isElite,
      isBoss,
      flashTimer: 0,
      slowTimer: 0,
      animOffset: Math.random() * 10,
      facingLeft: x > this.px,
      bossActionTimer: 2.8,
      bossDashTimer: 0,
      bossDashVx: 0,
      bossDashVy: 0,
      lastGarlicHit: 0,
      lastBookHit: 0,
      lastWaterHit: 0,
    });
  }

  private spawnCandelabraAroundPlayer() {
    const angle = Math.random() * Math.PI * 2;
    const dist = 320 + Math.random() * 340;
    this.candelabras.push({
      x: this.px + Math.cos(angle) * dist,
      y: this.py + Math.sin(angle) * dist,
      hp: 1,
    });
  }

  // ==========================================================================
  // SPATIAL HASH GRID
  // ==========================================================================

  private rebuildSpatialGrid() {
    this.spatialGrid.clear();
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      const cx = Math.floor(e.x / CELL_SIZE);
      const cy = Math.floor(e.y / CELL_SIZE);
      const key = cellKey(cx, cy);
      let bucket = this.spatialGrid.get(key);
      if (!bucket) {
        bucket = [];
        this.spatialGrid.set(key, bucket);
      }
      bucket.push(e);
    }
  }

  private queryEnemiesInCircle(x: number, y: number, radius: number): Enemy[] {
    const minCx = Math.floor((x - radius) / CELL_SIZE);
    const maxCx = Math.floor((x + radius) / CELL_SIZE);
    const minCy = Math.floor((y - radius) / CELL_SIZE);
    const maxCy = Math.floor((y + radius) / CELL_SIZE);
    const out: Enemy[] = [];

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = this.spatialGrid.get(cellKey(cx, cy));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const e = bucket[i];
          if (e.hp <= 0) continue;
          const dx = e.x - x;
          const dy = e.y - y;
          const rr = radius + e.radius;
          if (dx * dx + dy * dy <= rr * rr) {
            out.push(e);
          }
        }
      }
    }
    return out;
  }

  private queryEnemiesInBox(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number
  ): Enemy[] {
    const minCx = Math.floor(minX / CELL_SIZE);
    const maxCx = Math.floor(maxX / CELL_SIZE);
    const minCy = Math.floor(minY / CELL_SIZE);
    const maxCy = Math.floor(maxY / CELL_SIZE);
    const out: Enemy[] = [];

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = this.spatialGrid.get(cellKey(cx, cy));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const e = bucket[i];
          if (e.hp <= 0) continue;
          if (
            e.x + e.radius >= minX &&
            e.x - e.radius <= maxX &&
            e.y + e.radius >= minY &&
            e.y - e.radius <= maxY
          ) {
            out.push(e);
          }
        }
      }
    }
    return out;
  }

  // ==========================================================================
  // WEAPON SYSTEMS
  // ==========================================================================

  private updateWeapons(dt: number) {
    const dmgMult = this.getDamageMult();
    const areaMult = this.getAreaMult();
    const cdMult = this.getCooldownMult();

    for (const w of this.weapons) {
      if (w.id === 'grimoire') {
        this.updateGrimoire(w, dt, dmgMult, areaMult, cdMult);
        continue;
      }
      if (w.id === 'garlic') {
        this.updateGarlic(w, dt, dmgMult, areaMult);
        continue;
      }

      const prev = this.weaponCooldowns[w.id] ?? 0;
      const next = prev - dt;
      if (next > 0) {
        this.weaponCooldowns[w.id] = next;
        continue;
      }

      if (w.id === 'whip') {
        this.fireWhip(w, dmgMult, areaMult);
        const baseCd = w.evolved
          ? 0.85
          : w.level >= 4
          ? 1.05
          : 1.25;
        this.weaponCooldowns.whip = baseCd * cdMult;
      } else if (w.id === 'daggers') {
        this.fireDaggers(w, dmgMult);
        const baseCd = w.evolved
          ? 0.24
          : w.level >= 5
          ? 0.58
          : w.level >= 2
          ? 0.72
          : 0.82;
        this.weaponCooldowns.daggers = baseCd * cdMult;
      } else if (w.id === 'lightning') {
        this.fireLightning(w, dmgMult, areaMult);
        const baseCd = w.evolved
          ? 1.05
          : w.level >= 4
          ? 1.5
          : 1.85;
        this.weaponCooldowns.lightning = baseCd * cdMult;
      } else if (w.id === 'holy_water') {
        this.fireHolyWater(w, dmgMult, areaMult);
        const baseCd = w.evolved ? 2.2 : 2.9;
        this.weaponCooldowns.holy_water = baseCd * cdMult;
      }
    }
  }

  private fireWhip(
    w: EquippedWeaponState,
    dmgMult: number,
    areaMult: number
  ) {
    audio.playWhip();
    const baseDmg = (w.evolved ? 54 : 19 + w.level * 8) * dmgMult;
    const width = (w.evolved ? 175 : 118 + w.level * 11) * areaMult;
    const height = (w.evolved ? 48 : 34 + w.level * 3) * areaMult;
    const primaryDir: 1 | -1 = this.facingLeft ? -1 : 1;

    const dirs: (1 | -1)[] = w.evolved
      ? [primaryDir, -primaryDir as 1 | -1]
      : w.level >= 2
      ? [primaryDir, -primaryDir as 1 | -1]
      : [primaryDir];

    if (w.level >= 4 || w.evolved) {
      dirs.push(primaryDir);
    }

    let healedThisCast = false;

    dirs.forEach((dir, idx) => {
      const yOff = idx === 2 ? -24 : idx === 1 ? -4 : 0;
      const centerX = this.px + dir * (width * 0.52);
      const centerY = this.py + yOff;

      this.whipSlashes.push({
        x: centerX,
        y: centerY,
        width,
        height,
        dir,
        life: 0.18,
        maxLife: 0.18,
        evolved: w.evolved,
      });

      const minX = centerX - width * 0.5;
      const maxX = centerX + width * 0.5;
      const minY = centerY - height * 0.5;
      const maxY = centerY + height * 0.5;

      const hits = this.queryEnemiesInBox(minX, minY, maxX, maxY);
      for (const e of hits) {
        const isCrit = w.evolved || Math.random() < 0.14;
        const finalDmg = Math.round(baseDmg * (isCrit ? 1.55 : 1));
        this.damageEnemy(e, finalDmg, w, dir * 165, 0, isCrit);
        if (w.evolved && !healedThisCast) {
          this.hp = Math.min(this.maxHp, this.hp + 2);
          healedThisCast = true;
        }
      }
      this.hitCandelabrasInCircle(centerX, centerY, width * 0.45);
    });
  }

  private fireDaggers(w: EquippedWeaponState, dmgMult: number) {
    const count = w.evolved
      ? 3
      : w.level >= 6
      ? 6
      : w.level >= 4
      ? 5
      : w.level >= 2
      ? 3
      : 2;
    const baseDmg = (w.evolved ? 34 : 15 + w.level * 5) * dmgMult;
    const pierce = w.evolved ? 4 : w.level >= 5 ? 3 : w.level >= 3 ? 2 : 1;
    const speed = w.evolved ? 640 : 520;
    const baseAngle = Math.atan2(this.facingY, this.facingX);

    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * (w.evolved ? 0.08 : 0.11);
      const a = baseAngle + offset;
      this.projectiles.push({
        kind: 'dagger',
        x: this.px + Math.cos(a) * 14,
        y: this.py + Math.sin(a) * 14,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        damage: Math.round(baseDmg),
        radius: w.evolved ? 11 : 8,
        pierce,
        life: 1.1,
        evolved: w.evolved,
        hitIds: new Set(),
        weaponId: 'daggers',
      });
    }
  }

  private updateGrimoire(
    w: EquippedWeaponState,
    dt: number,
    dmgMult: number,
    areaMult: number,
    cdMult: number
  ) {
    const speed = w.evolved ? 4.8 : 2.9 + w.level * 0.25;
    this.grimoireAngle += dt * speed;

    // Non-evolved grimoire alternates active & cooldown; evolved is permanent!
    let active = true;
    if (!w.evolved) {
      const activeDur = 3.2 + w.level * 0.45;
      const offDur = Math.max(0.7, 2.0 * cdMult);
      const cycle = activeDur + offDur;
      this.grimoireCycleTimer = (this.grimoireCycleTimer + dt) % cycle;
      active = this.grimoireCycleTimer <= activeDur;
    }

    if (!active) return;

    const count = w.evolved
      ? 6
      : w.level >= 6
      ? 5
      : w.level >= 4
      ? 4
      : w.level >= 2
      ? 3
      : 2;
    const orbitR = (w.evolved ? 104 : 76 + w.level * 6) * areaMult;
    const bookR = (w.evolved ? 18 : 14) * areaMult;
    const dmg = Math.round((w.evolved ? 38 : 14 + w.level * 6) * dmgMult);

    for (let i = 0; i < count; i++) {
      const a = this.grimoireAngle + (i * Math.PI * 2) / count;
      const bx = this.px + Math.cos(a) * orbitR;
      const by = this.py + Math.sin(a) * orbitR;
      const hits = this.queryEnemiesInCircle(bx, by, bookR);
      for (const e of hits) {
        if (this.elapsedSeconds - e.lastBookHit >= 0.25) {
          e.lastBookHit = this.elapsedSeconds;
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          const d = Math.hypot(dx, dy) || 1;
          this.damageEnemy(
            e,
            dmg,
            w,
            (dx / d) * 180,
            (dy / d) * 180,
            false
          );
        }
      }
      this.hitCandelabrasInCircle(bx, by, bookR);
    }
  }

  private updateGarlic(
    w: EquippedWeaponState,
    dt: number,
    dmgMult: number,
    areaMult: number
  ) {
    this.garlicPulseTimer -= dt;
    this.garlicVisualPulse = Math.max(0, this.garlicVisualPulse - dt * 3);
    const interval = w.evolved ? 0.28 : w.level >= 6 ? 0.36 : w.level >= 3 ? 0.44 : 0.52;
    if (this.garlicPulseTimer > 0) return;

    this.garlicPulseTimer = interval;
    this.garlicVisualPulse = 1;
    const radius = (w.evolved ? 132 : 70 + w.level * 11) * areaMult;
    const dmg = Math.round((w.evolved ? 26 : 8 + w.level * 4) * dmgMult);
    const hits = this.queryEnemiesInCircle(this.px, this.py, radius);

    let drained = 0;
    for (const e of hits) {
      const dx = e.x - this.px;
      const dy = e.y - this.py;
      const d = Math.hypot(dx, dy) || 1;
      const kb = w.level >= 3 || w.evolved ? 95 : 55;
      if (w.level >= 5 || w.evolved) {
        e.slowTimer = 1.0;
      }
      this.damageEnemy(e, dmg, w, (dx / d) * kb, (dy / d) * kb, false);
      if (w.evolved && drained < 2) {
        this.hp = Math.min(this.maxHp, this.hp + 0.5);
        drained++;
      }
    }
    this.hitCandelabrasInCircle(this.px, this.py, radius);
  }

  private fireLightning(
    w: EquippedWeaponState,
    dmgMult: number,
    areaMult: number
  ) {
    const candidates = this.queryEnemiesInCircle(this.px, this.py, 460);
    if (candidates.length === 0) return;

    audio.playLightning();
    const strikes = w.evolved
      ? 7
      : w.level >= 6
      ? 6
      : w.level >= 4
      ? 5
      : w.level >= 2
      ? 3
      : 2;
    const radius = (w.evolved ? 76 : 44 + w.level * 6) * areaMult;
    const dmg = Math.round((w.evolved ? 72 : 24 + w.level * 11) * dmgMult);

    for (let s = 0; s < strikes; s++) {
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      if (!target) break;

      const pts: { x: number; y: number }[] = [];
      const topY = target.y - 260;
      for (let i = 0; i <= 5; i++) {
        const frac = i / 5;
        pts.push({
          x:
            target.x +
            (i === 5 ? 0 : (Math.random() - 0.5) * 28),
          y: topY + (target.y - topY) * frac,
        });
      }

      this.lightningBolts.push({
        x: target.x,
        y: target.y,
        radius,
        life: 0.24,
        maxLife: 0.24,
        evolved: w.evolved,
        points: pts,
      });

      const areaHits = this.queryEnemiesInCircle(target.x, target.y, radius);
      for (const e of areaHits) {
        const isCrit = w.evolved && Math.random() < 0.35;
        this.damageEnemy(
          e,
          Math.round(dmg * (isCrit ? 1.5 : 1)),
          w,
          0,
          0,
          isCrit
        );
      }
      this.hitCandelabrasInCircle(target.x, target.y, radius);
    }
  }

  private fireHolyWater(
    w: EquippedWeaponState,
    dmgMult: number,
    areaMult: number
  ) {
    const count = w.evolved
      ? 4
      : w.level >= 6
      ? 4
      : w.level >= 4
      ? 3
      : w.level >= 2
      ? 2
      : 1;
    const radius = (w.evolved ? 82 : 46 + w.level * 6) * areaMult;
    const dmg = Math.round((w.evolved ? 34 : 11 + w.level * 5) * dmgMult);
    const dur = w.evolved ? 4.8 : w.level >= 4 ? 4.2 : 3.5;

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 75 + Math.random() * 145;
      const tx = this.px + Math.cos(a) * dist;
      const ty = this.py + Math.sin(a) * dist;
      this.waterZones.push({
        x: tx,
        y: ty,
        radius,
        damage: dmg,
        life: dur,
        maxLife: dur,
        evolved: w.evolved,
      });
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.kind === 'dagger') {
        const hits = this.queryEnemiesInCircle(p.x, p.y, p.radius);
        const w = this.weapons.find((item) => item.id === p.weaponId);
        let removed = false;
        for (const e of hits) {
          if (p.hitIds.has(e.id)) continue;
          p.hitIds.add(e.id);
          const isCrit = p.evolved && Math.random() < 0.25;
          const speed = Math.hypot(p.vx, p.vy) || 1;
          this.damageEnemy(
            e,
            Math.round(p.damage * (isCrit ? 1.5 : 1)),
            w,
            (p.vx / speed) * 85,
            (p.vy / speed) * 85,
            isCrit
          );
          p.pierce--;
          if (p.pierce <= 0) {
            this.projectiles.splice(i, 1);
            removed = true;
            break;
          }
        }
        if (!removed) {
          this.hitCandelabrasInCircle(p.x, p.y, p.radius + 4);
        }
      } else if (p.kind === 'boss_bolt') {
        const dx = p.x - this.px;
        const dy = p.y - this.py;
        if (dx * dx + dy * dy <= (p.radius + 14) * (p.radius + 14)) {
          this.damagePlayer(p.damage);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private updateWaterZones(dt: number) {
    const w = this.weapons.find((item) => item.id === 'holy_water');
    for (let i = this.waterZones.length - 1; i >= 0; i--) {
      const z = this.waterZones[i];
      z.life -= dt;
      if (z.life <= 0) {
        this.waterZones.splice(i, 1);
        continue;
      }
      if (z.evolved) {
        // Evolved Purgatory Fire drifts slowly toward the player
        const dx = this.px - z.x;
        const dy = this.py - z.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > 24) {
          z.x += (dx / d) * 34 * dt;
          z.y += (dy / d) * 34 * dt;
        }
      }
      const hits = this.queryEnemiesInCircle(z.x, z.y, z.radius);
      for (const e of hits) {
        if (this.elapsedSeconds - e.lastWaterHit >= 0.34) {
          e.lastWaterHit = this.elapsedSeconds;
          this.damageEnemy(e, z.damage, w, 0, 0, false);
        }
      }
      this.hitCandelabrasInCircle(z.x, z.y, z.radius * 0.7);
    }
  }

  // ==========================================================================
  // ENEMIES, DAMAGE & BOSS AI
  // ==========================================================================

  private updateEnemies(dt: number) {
    const wrapLimit = Math.max(window.innerWidth, window.innerHeight) * 0.85 + 260;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.enemies.splice(i, 1);
        continue;
      }

      if (e.flashTimer > 0) e.flashTimer -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;

      const dx = this.px - e.x;
      const dy = this.py - e.y;
      const dist = Math.hypot(dx, dy) || 1;

      // Wrap far offscreen normal monsters back ahead of player so screen stays packed!
      if (!e.isBoss && !e.isElite && dist > wrapLimit) {
        const moveAngle = this.isMoving
          ? Math.atan2(this.facingY, this.facingX) + (Math.random() - 0.5) * 1.4
          : Math.random() * Math.PI * 2;
        const respawnDist = Math.hypot(window.innerWidth * 0.5, window.innerHeight * 0.5) + 55;
        e.x = this.px + Math.cos(moveAngle) * respawnDist;
        e.y = this.py + Math.sin(moveAngle) * respawnDist;
        continue;
      }

      // Boss special attacks (blood bolt ring + bat summons + crimson dash)
      if (e.isBoss) {
        this.updateBossBehavior(e, dx, dy, dist, dt);
      }

      const slowFactor = e.slowTimer > 0 ? 0.58 : 1;
      let moveVx = (dx / dist) * e.speed * slowFactor;
      let moveVy = (dy / dist) * e.speed * slowFactor;

      if (e.isBoss && e.bossDashTimer > 0) {
        e.bossDashTimer -= dt;
        moveVx = e.bossDashVx;
        moveVy = e.bossDashVy;
      }

      // Soft separation using spatial hash grid (fast O(1) bounded checks)
      let sepX = 0;
      let sepY = 0;
      if (!e.isBoss && e.type !== 'ghost') {
        const cx = Math.floor(e.x / CELL_SIZE);
        const cy = Math.floor(e.y / CELL_SIZE);
        let checks = 0;
        for (let oy = -1; oy <= 1 && checks < 6; oy++) {
          for (let ox = -1; ox <= 1 && checks < 6; ox++) {
            const bucket = this.spatialGrid.get(cellKey(cx + ox, cy + oy));
            if (!bucket) continue;
            for (let k = 0; k < bucket.length && checks < 6; k++) {
              const other = bucket[k];
              if (other === e || other.hp <= 0) continue;
              const sdx = e.x - other.x;
              const sdy = e.y - other.y;
              const minSep = e.radius + other.radius;
              const d2 = sdx * sdx + sdy * sdy;
              if (d2 > 0.01 && d2 < minSep * minSep) {
                const d = Math.sqrt(d2);
                const push = (minSep - d) / minSep;
                sepX += (sdx / d) * push * 95;
                sepY += (sdy / d) * push * 95;
                checks++;
              }
            }
          }
        }
      }

      e.x += (moveVx + sepX + e.kbx) * dt;
      e.y += (moveVy + sepY + e.kby) * dt;

      // Decay knockback smoothly
      const kbDecay = Math.pow(0.015, dt);
      e.kbx *= kbDecay;
      e.kby *= kbDecay;
      if (Math.abs(dx) > 4) e.facingLeft = dx < 0;

      // Player contact damage
      const hitDist = e.radius + 14;
      if (dx * dx + dy * dy <= hitDist * hitDist) {
        this.damagePlayer(e.damage);
      }
    }
  }

  private updateBossBehavior(
    e: Enemy,
    dx: number,
    dy: number,
    dist: number,
    dt: number
  ) {
    e.bossActionTimer -= dt;
    if (e.bossActionTimer > 0) return;

    e.bossActionTimer = 3.4;
    const roll = Math.random();
    if (roll < 0.45) {
      // Ring of 10 crimson blood bolts
      const bolts = 10;
      const baseA = Math.atan2(dy, dx);
      for (let i = 0; i < bolts; i++) {
        const a = baseA + (i * Math.PI * 2) / bolts;
        this.projectiles.push({
          kind: 'boss_bolt',
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * 210,
          vy: Math.sin(a) * 210,
          damage: Math.round(e.damage * 0.8),
          radius: 9,
          pierce: 1,
          life: 3.4,
          evolved: false,
          hitIds: new Set(),
        });
      }
    } else if (roll < 0.78) {
      // Telegraphed lunge toward player
      e.bossDashTimer = 0.65;
      e.bossDashVx = (dx / dist) * 290;
      e.bossDashVy = (dy / dist) * 290;
      this.spawnBurst(e.x, e.y, '#dc2626', 10);
    } else {
      // Summon loyal bat ring
      for (let i = 0; i < 8; i++) {
        if (this.enemies.length >= 460) break;
        const a = (i * Math.PI * 2) / 8;
        this.spawnEnemyAtAngle('bat', a);
      }
    }
  }

  private damageEnemy(
    e: Enemy,
    amount: number,
    weapon: EquippedWeaponState | undefined,
    kbx: number,
    kby: number,
    isCrit: boolean
  ) {
    if (e.hp <= 0) return;
    const dmg = Math.max(1, amount);
    e.hp -= dmg;
    e.flashTimer = 0.09;

    const kbResist = e.isBoss ? 0.05 : e.isElite ? 0.35 : 1;
    e.kbx += kbx * kbResist;
    e.kby += kby * kbResist;

    if (weapon) {
      weapon.totalDamage += dmg;
    }

    audio.playHit(isCrit);

    if (this.damageTexts.length < 70) {
      this.damageTexts.push({
        x: e.x + (Math.random() - 0.5) * 14,
        y: e.y - e.radius,
        vy: -42,
        text: String(dmg),
        color: isCrit ? '#facc15' : '#f1ede6',
        life: 0.48,
        maxLife: 0.48,
        scale: isCrit ? 1.25 : 1,
      });
    }

    if (e.hp <= 0) {
      this.onEnemyKilled(e);
    }
  }

  private onEnemyKilled(e: Enemy) {
    this.kills++;
    const burstColor = e.isBoss
      ? '#ef4444'
      : e.type === 'ghost'
      ? '#7dd3fc'
      : e.type === 'zombie'
      ? '#6b8e5a'
      : e.type === 'bat'
      ? '#6b4c9a'
      : '#cbd5e1';
    this.spawnBurst(e.x, e.y, burstColor, e.isBoss ? 28 : e.isElite ? 14 : 5);

    if (e.isBoss) {
      this.triggerShake(0.5, 9);
      this.triggerScreenFlash('#eab308', 0.35);
      audio.playVictory();
      this.pickups.push({
        kind: 'chest',
        x: e.x,
        y: e.y,
        value: 120,
        magnetized: false,
        age: 0,
      });

      if (this.mode === 'STANDARD' && !this.endlessActive) {
        this.setPaused(true);
        this.emitHud();
        this.callbacks.onVictoryChoice();
      } else {
        this.goldEarned += Math.round(140 * this.getGoldMult());
        this.showBanner('LORDE NOSFERATU DERROTADO! +140 OURO', 3.2);
      }
      return;
    }

    if (e.isElite) {
      this.pickups.push({
        kind: 'chest',
        x: e.x,
        y: e.y,
        value: 55,
        magnetized: false,
        age: 0,
      });
      this.triggerShake(0.22, 4);
      return;
    }

    // Drop XP gem (with automatic clustering if floor has many gems)
    this.dropXpGem(e.x, e.y, e.xpValue);

    // Small chance for coin drop directly from enemies
    if (Math.random() < 0.045) {
      this.pickups.push({
        kind: 'coin',
        x: e.x + 6,
        y: e.y,
        value: Math.round((3 + Math.floor(Math.random() * 4)) * this.getGoldMult()),
        magnetized: false,
        age: 0,
      });
    }
  }

  private dropXpGem(x: number, y: number, value: number) {
    // Merge into nearby gem if there are already many gems on the map
    if (this.pickups.length > 150) {
      for (let i = this.pickups.length - 1; i >= Math.max(0, this.pickups.length - 35); i--) {
        const p = this.pickups[i];
        if (p.kind === 'gem' && !p.magnetized) {
          const dx = p.x - x;
          const dy = p.y - y;
          if (dx * dx + dy * dy < 56 * 56) {
            p.value += value;
            return;
          }
        }
      }
    }
    this.pickups.push({
      kind: 'gem',
      x,
      y,
      value,
      magnetized: false,
      age: 0,
    });
  }

  private hitCandelabrasInCircle(x: number, y: number, radius: number) {
    for (let i = this.candelabras.length - 1; i >= 0; i--) {
      const c = this.candelabras[i];
      const dx = c.x - x;
      const dy = c.y - y;
      const rr = radius + 16;
      if (dx * dx + dy * dy <= rr * rr) {
        this.spawnBurst(c.x, c.y, '#f59e0b', 8);
        const r = Math.random();
        if (r < 0.56) {
          this.pickups.push({
            kind: 'coin',
            x: c.x,
            y: c.y,
            value: Math.round((12 + Math.floor(Math.random() * 10)) * this.getGoldMult()),
            magnetized: false,
            age: 0,
          });
        } else if (r < 0.84) {
          this.pickups.push({
            kind: 'chicken',
            x: c.x,
            y: c.y,
            value: 35,
            magnetized: false,
            age: 0,
          });
        } else {
          this.pickups.push({
            kind: 'magnet',
            x: c.x,
            y: c.y,
            value: 1,
            magnetized: false,
            age: 0,
          });
        }
        this.candelabras.splice(i, 1);
      }
    }
  }

  private damagePlayer(amount: number) {
    if (this.invulnTimer > 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 0.42;
    this.triggerShake(0.18, 5);
    this.triggerScreenFlash('#dc2626', 0.22);
    audio.playPlayerHurt();

    if (this.hp <= 0) {
      if (this.revivalsLeft > 0) {
        this.revivalsLeft--;
        this.hp = Math.round(this.maxHp * 0.65);
        this.invulnTimer = 2.2;
        this.triggerShake(0.45, 9);
        this.triggerScreenFlash('#eab308', 0.4);
        audio.playLevelUp();
        this.showBanner('SEGUNDA CHANCE ATIVADA!', 2.6);

        // Push & damage all nearby enemies on revival
        const near = this.queryEnemiesInCircle(this.px, this.py, 260);
        for (const e of near) {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          const d = Math.hypot(dx, dy) || 1;
          this.damageEnemy(e, 140, undefined, (dx / d) * 320, (dy / d) * 320, true);
        }
        this.emitHud();
      } else {
        this.running = false;
        this.paused = true;
        audio.playGameOver();
        this.emitHud();
        this.callbacks.onGameOver(this.buildSummary(false));
      }
    }
  }

  // ==========================================================================
  // PICKUPS, LEVEL-UP & CHESTS
  // ==========================================================================

  private updatePickups(dt: number) {
    const magnetRadius = this.getPickupRadius();
    const vacuumAll = this.magnetVacuumTimer > 0;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.age += dt;
      const dx = this.px - p.x;
      const dy = this.py - p.y;
      const d2 = dx * dx + dy * dy;

      if (p.kind !== 'chest') {
        if (vacuumAll && p.kind === 'gem') {
          p.magnetized = true;
        } else if (!p.magnetized && d2 <= magnetRadius * magnetRadius) {
          p.magnetized = true;
        }
      }

      if (p.magnetized) {
        const d = Math.sqrt(d2) || 1;
        const pullSpeed = vacuumAll ? 680 : 460;
        p.x += (dx / d) * pullSpeed * dt;
        p.y += (dy / d) * pullSpeed * dt;
      }

      const collectR = p.kind === 'chest' ? 28 : 20;
      if (d2 <= collectR * collectR) {
        this.pickups.splice(i, 1);
        if (p.kind === 'gem') {
          audio.playGem();
          this.xp += p.value * this.getXpMult();
          if (this.xp >= this.xpToNext) {
            this.triggerLevelUp();
            return;
          }
        } else if (p.kind === 'coin') {
          audio.playGold();
          this.goldEarned += p.value;
          this.damageTexts.push({
            x: this.px,
            y: this.py - 28,
            vy: -36,
            text: `+${p.value} Ouro`,
            color: '#facc15',
            life: 0.7,
            maxLife: 0.7,
            scale: 1,
          });
        } else if (p.kind === 'chicken') {
          audio.playHeal();
          this.hp = Math.min(this.maxHp, this.hp + p.value);
          this.damageTexts.push({
            x: this.px,
            y: this.py - 28,
            vy: -36,
            text: `+${p.value} HP`,
            color: '#4ade80',
            life: 0.7,
            maxLife: 0.7,
            scale: 1,
          });
        } else if (p.kind === 'magnet') {
          audio.playLevelUp();
          this.magnetVacuumTimer = 1.8;
          this.showBanner('ÍMÃ DE ALMAS — TODAS AS GEMAS ATRAÍDAS!', 2.0);
        } else if (p.kind === 'chest') {
          this.openChest(p.value);
          return;
        }
      }
    }
  }

  private triggerLevelUp() {
    this.xp -= this.xpToNext;
    this.level++;
    this.xpToNext = Math.round(12 + this.level * 9 + Math.pow(this.level, 1.38) * 2.4);
    audio.playLevelUp();
    this.triggerScreenFlash('#38bdf8', 0.22);
    this.setPaused(true);
    this.emitHud();
    this.callbacks.onLevelUp(this.generateUpgradeChoices());
  }

  private generateUpgradeChoices(): UpgradeChoice[] {
    const pool: UpgradeChoice[] = [];

    // 1. Check eligible weapon evolutions first!
    for (const w of this.weapons) {
      const def = WEAPONS[w.id];
      if (
        !w.evolved &&
        w.level >= def.maxLevel &&
        this.getPassiveLevel(def.evolutionPassive) > 0
      ) {
        pool.push({
          kind: 'evolution',
          id: w.id,
          title: def.evolvedName,
          subtitle: `Evolução de ${def.name}`,
          description: def.evolvedDescription,
          currentLevel: w.level,
          nextLevel: w.level + 1,
          accentColor: '#eab308',
          iconKey: w.id,
          isNew: false,
          isEvolution: true,
        });
      }
    }

    // 2. Existing weapons below max level
    for (const w of this.weapons) {
      const def = WEAPONS[w.id];
      if (w.level < def.maxLevel) {
        pool.push({
          kind: 'weapon',
          id: w.id,
          title: def.name,
          subtitle: `Arma · Nível ${w.level} → ${w.level + 1}`,
          description: def.levelDescriptions[w.level] || def.description,
          currentLevel: w.level,
          nextLevel: w.level + 1,
          accentColor: def.accentColor,
          iconKey: w.id,
          isNew: false,
          isEvolution: false,
        });
      }
    }

    // 3. New weapons if slots available
    if (this.weapons.length < MAX_WEAPONS) {
      for (const def of WEAPON_LIST) {
        if (!this.weapons.some((w) => w.id === def.id)) {
          pool.push({
            kind: 'weapon',
            id: def.id,
            title: def.name,
            subtitle: 'Nova Arma · Nível 1',
            description: def.levelDescriptions[0],
            currentLevel: 0,
            nextLevel: 1,
            accentColor: def.accentColor,
            iconKey: def.id,
            isNew: true,
            isEvolution: false,
          });
        }
      }
    }

    // 4. Existing passives below max level
    for (const p of this.passives) {
      const def = PASSIVES[p.id];
      if (p.level < def.maxLevel) {
        pool.push({
          kind: 'passive',
          id: p.id,
          title: def.name,
          subtitle: `Passiva · Nível ${p.level} → ${p.level + 1}`,
          description: `${def.perLevelLabel}. ${def.description}`,
          currentLevel: p.level,
          nextLevel: p.level + 1,
          accentColor: def.accentColor,
          iconKey: p.id,
          isNew: false,
          isEvolution: false,
        });
      }
    }

    // 5. New passives if slots available
    if (this.passives.length < MAX_PASSIVES) {
      for (const def of PASSIVE_LIST) {
        if (!this.passives.some((p) => p.id === def.id)) {
          pool.push({
            kind: 'passive',
            id: def.id,
            title: def.name,
            subtitle: 'Nova Passiva · Nível 1',
            description: `${def.perLevelLabel}. ${def.description}`,
            currentLevel: 0,
            nextLevel: 1,
            accentColor: def.accentColor,
            iconKey: def.id,
            isNew: true,
            isEvolution: false,
          });
        }
      }
    }

    // Guarantee evolution appears first if present, shuffle rest
    const evos = pool.filter((c) => c.isEvolution);
    const others = pool.filter((c) => !c.isEvolution);
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }

    const picked = [...evos, ...others].slice(0, 3);
    if (picked.length === 0) {
      picked.push({
        kind: 'gold_heal',
        id: 'gold_heal',
        title: 'Saque da Cripta',
        subtitle: 'Arsenal no Máximo',
        description: 'Receba +50 Ouro imediato e recupere +35 de Vida.',
        currentLevel: 1,
        nextLevel: 1,
        accentColor: '#eab308',
        iconKey: 'gold_heal',
        isNew: false,
        isEvolution: false,
      });
    }
    return picked;
  }

  private openChest(baseGold: number) {
    audio.playChest();
    const goldEarned = Math.round(baseGold * this.getGoldMult());
    this.goldEarned += goldEarned;

    const granted: ChestRewardData['upgrades'] = [];

    // First check evolution!
    for (const w of this.weapons) {
      const def = WEAPONS[w.id];
      if (
        !w.evolved &&
        w.level >= def.maxLevel &&
        this.getPassiveLevel(def.evolutionPassive) > 0
      ) {
        w.evolved = true;
        granted.push({
          title: def.evolvedName,
          subtitle: `Evolução de ${def.name}`,
          iconKey: w.id,
          isEvolution: true,
        });
        break;
      }
    }

    // Upgrade 1-2 owned weapons/passives
    const rollCount = Math.random() < 0.35 ? 3 : granted.length > 0 ? 1 : 2;
    for (let r = 0; r < rollCount; r++) {
      const upgradableWeapons = this.weapons.filter(
        (w) => w.level < WEAPONS[w.id].maxLevel
      );
      const upgradablePassives = this.passives.filter(
        (p) => p.level < PASSIVES[p.id].maxLevel
      );
      if (upgradableWeapons.length > 0) {
        const w =
          upgradableWeapons[Math.floor(Math.random() * upgradableWeapons.length)];
        w.level++;
        granted.push({
          title: WEAPONS[w.id].name,
          subtitle: `Subiu para Nível ${w.level}`,
          iconKey: w.id,
          isEvolution: false,
        });
      } else if (upgradablePassives.length > 0) {
        const p =
          upgradablePassives[Math.floor(Math.random() * upgradablePassives.length)];
        p.level++;
        if (p.id === 'iron_heart') {
          this.maxHp += 25;
          this.hp = Math.min(this.maxHp, this.hp + 25);
        }
        granted.push({
          title: PASSIVES[p.id].name,
          subtitle: `Subiu para Nível ${p.level}`,
          iconKey: p.id,
          isEvolution: false,
        });
      }
    }

    this.setPaused(true);
    this.emitHud();
    this.callbacks.onChestReward({
      goldEarned,
      upgrades: granted,
    });
  }

  private updateVisualEffects(dt: number) {
    for (let i = this.whipSlashes.length - 1; i >= 0; i--) {
      this.whipSlashes[i].life -= dt;
      if (this.whipSlashes[i].life <= 0) this.whipSlashes.splice(i, 1);
    }
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      this.lightningBolts[i].life -= dt;
      if (this.lightningBolts[i].life <= 0) this.lightningBolts.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.damageTexts.length - 1; i >= 0; i--) {
      const t = this.damageTexts[i];
      t.y += t.vy * dt;
      t.vy *= 0.92;
      t.life -= dt;
      if (t.life <= 0) this.damageTexts.splice(i, 1);
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 220) break;
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: Math.random() < 0.5 ? 3 : 4,
        color,
        life: 0.24 + Math.random() * 0.2,
        maxLife: 0.44,
      });
    }
  }

  private triggerShake(duration: number, intensity: number) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private triggerScreenFlash(color: string, alpha: number) {
    this.screenFlashColor = color;
    this.screenFlashAlpha = Math.max(this.screenFlashAlpha, alpha);
  }

  private showBanner(msg: string, duration: number) {
    this.bannerMessage = msg;
    this.bannerTimer = duration;
    this.emitHud();
  }

  private buildSummary(victory: boolean): RunSummary {
    const victoryBonusGold = victory
      ? Math.round(180 * this.getGoldMult())
      : 0;
    const totalGold = this.goldEarned + victoryBonusGold;
    return {
      victory,
      heroId: this.heroId,
      mode: this.endlessActive ? 'ENDLESS' : this.mode,
      elapsedSeconds: this.elapsedSeconds,
      levelReached: this.level,
      kills: this.kills,
      goldEarned: totalGold,
      victoryBonusGold,
      weapons: this.weapons.map((w) => ({ ...w })),
      isNewBestTime: this.elapsedSeconds > this.profile.records.bestTimeSeconds,
      isNewBestKills: this.kills > this.profile.records.bestKills,
    };
  }

  private emitHud() {
    const boss = this.enemies.find((e) => e.isBoss && e.hp > 0) || null;
    this.callbacks.onHudUpdate({
      elapsedSeconds: this.elapsedSeconds,
      targetSeconds: STANDARD_RUN_DURATION_SECONDS,
      mode: this.mode,
      endlessActive: this.endlessActive,
      level: this.level,
      xp: this.xp,
      xpToNext: this.xpToNext,
      hp: Math.ceil(this.hp),
      maxHp: this.maxHp,
      kills: this.kills,
      goldEarned: this.goldEarned,
      activeEnemies: this.enemies.length,
      revivalsLeft: this.revivalsLeft,
      weapons: this.weapons.map((w) => ({ ...w })),
      passives: this.passives.map((p) => ({ ...p })),
      boss: boss
        ? {
            name: 'Lorde Nosferatu',
            hp: Math.max(0, Math.ceil(boss.hp)),
            maxHp: boss.maxHp,
          }
        : null,
      bannerMessage: this.bannerMessage,
    });
  }

  // ==========================================================================
  // PIXEL-ART CANVAS RENDERING
  // ==========================================================================

  private render() {
    const ctx = this.ctx;
    const vw = this.viewW;
    const vh = this.viewH;
    ctx.imageSmoothingEnabled = false;

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity * 2;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity * 2;
    }

    const viewLeft = Math.floor(this.camX - vw * 0.5 + shakeX);
    const viewTop = Math.floor(this.camY - vh * 0.5 + shakeY);

    // 1. Seamless tiled gothic cemetery stone floor
    const tile = 128;
    const startX = Math.floor(viewLeft / tile) * tile;
    const startY = Math.floor(viewTop / tile) * tile;
    for (let y = startY; y < viewTop + vh + tile; y += tile) {
      for (let x = startX; x < viewLeft + vw + tile; x += tile) {
        ctx.drawImage(this.tileCanvas, x - viewLeft, y - viewTop);
      }
    }

    // 2. Deterministic gothic cemetery gravestones & stone crosses
    const chunk = 220;
    const cMinX = Math.floor((viewLeft - 64) / chunk);
    const cMaxX = Math.floor((viewLeft + vw + 64) / chunk);
    const cMinY = Math.floor((viewTop - 64) / chunk);
    const cMaxY = Math.floor((viewTop + vh + 64) / chunk);
    for (let cy = cMinY; cy <= cMaxY; cy++) {
      for (let cx = cMinX; cx <= cMaxX; cx++) {
        const h = hash2D(cx, cy);
        if (h < 0.36) {
          const px = cx * chunk + Math.floor(hash2D(cx + 17, cy) * (chunk - 48));
          const py = cy * chunk + Math.floor(hash2D(cx, cy + 31) * (chunk - 48));
          const sx = Math.floor(px - viewLeft);
          const sy = Math.floor(py - viewTop);
          const sprite =
            h < 0.14
              ? this.atlas.props.gravestone0
              : h < 0.27
              ? this.atlas.props.gravestone1
              : this.atlas.props.cross;
          ctx.drawImage(sprite, sx, sy);
        }
      }
    }

    // 3. Holy Water ground zones
    for (const z of this.waterZones) {
      const sx = Math.floor(z.x - viewLeft);
      const sy = Math.floor(z.y - viewTop);
      if (sx + z.radius < 0 || sx - z.radius > vw || sy + z.radius < 0 || sy - z.radius > vh) {
        continue;
      }
      const alpha = Math.min(1, z.life / 0.6) * 0.42;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = z.evolved ? '#3b82f6' : '#2563eb';
      ctx.beginPath();
      ctx.arc(sx, sy, z.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha * 1.6;
      ctx.strokeStyle = z.evolved ? '#93c5fd' : '#60a5fa';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Pixelated rising flame sparks inside zone
      const flicker = Math.floor(this.elapsedSeconds * 10);
      ctx.fillStyle = '#bae6fd';
      for (let k = 0; k < 5; k++) {
        const a = k * 1.25 + flicker * 0.4;
        const r = z.radius * (0.3 + ((k * 37) % 50) / 100);
        ctx.fillRect(
          Math.floor(sx + Math.cos(a) * r),
          Math.floor(sy + Math.sin(a) * r - ((flicker + k * 3) % 8)),
          4,
          6
        );
      }
      ctx.restore();
    }

    // 4. Consecrated Garlic Aura (behind player & monsters)
    const garlic = this.weapons.find((w) => w.id === 'garlic');
    if (garlic) {
      const r =
        (garlic.evolved ? 132 : 70 + garlic.level * 11) * this.getAreaMult();
      const psx = Math.floor(this.px - viewLeft);
      const psy = Math.floor(this.py - viewTop);
      ctx.save();
      ctx.globalAlpha = 0.14 + this.garlicVisualPulse * 0.14;
      ctx.fillStyle = garlic.evolved ? '#991b1b' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(psx, psy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.36 + this.garlicVisualPulse * 0.3;
      ctx.strokeStyle = garlic.evolved ? '#facc15' : '#fde68a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // 5. Pickups (gems, coins, chicken, magnet, chests)
    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      const sx = Math.floor(p.x - viewLeft);
      const sy = Math.floor(p.y - viewTop);
      if (sx < -32 || sx > vw + 32 || sy < -32 || sy > vh + 32) continue;

      let img: HTMLCanvasElement;
      if (p.kind === 'gem') {
        img =
          p.value >= 30
            ? this.atlas.pickups.gemGold
            : p.value >= 12
            ? this.atlas.pickups.gemRed
            : p.value >= 5
            ? this.atlas.pickups.gemGreen
            : this.atlas.pickups.gemBlue;
      } else if (p.kind === 'coin') {
        img = this.atlas.pickups.coin;
      } else if (p.kind === 'chicken') {
        img = this.atlas.pickups.chicken;
      } else if (p.kind === 'magnet') {
        img = this.atlas.pickups.magnet;
      } else {
        img = this.atlas.pickups.chest;
        // Golden glow beneath chest
        ctx.save();
        ctx.globalAlpha = 0.3 + Math.sin(this.elapsedSeconds * 6) * 0.14;
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(sx, sy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const bob = p.kind === 'chest' ? Math.round(Math.sin(this.elapsedSeconds * 5) * 2) : 0;
      ctx.drawImage(
        img,
        Math.floor(sx - img.width * 0.5),
        Math.floor(sy - img.height * 0.5 + bob)
      );
    }

    // 6. Candelabras
    const candleFrame = Math.floor(this.elapsedSeconds * 6) % 2;
    const candleImg =
      candleFrame === 0
        ? this.atlas.props.candelabra0
        : this.atlas.props.candelabra1;
    for (const c of this.candelabras) {
      const sx = Math.floor(c.x - viewLeft);
      const sy = Math.floor(c.y - viewTop);
      if (sx < -40 || sx > vw + 40 || sy < -40 || sy > vh + 40) continue;
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(sx, sy - 6, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.drawImage(
        candleImg,
        Math.floor(sx - candleImg.width * 0.5),
        Math.floor(sy - candleImg.height * 0.5)
      );
    }

    // 7. Monsters (with crisp 2-frame animation, shadow & white hit-flash)
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      const sx = Math.floor(e.x - viewLeft);
      const sy = Math.floor(e.y - viewTop);
      if (sx < -80 || sx > vw + 80 || sy < -80 || sy > vh + 80) continue;

      const frameIdx =
        Math.floor(this.elapsedSeconds * (e.type === 'bat' ? 9 : 5) + e.animOffset) % 2;
      const variant = this.atlas.enemies[e.type][frameIdx];

      // Subtle ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.fillRect(
        Math.floor(sx - e.radius * 0.7),
        Math.floor(sy + variant.height * 0.34),
        Math.floor(e.radius * 1.4),
        5
      );

      // Elite golden aura ring
      if (e.isElite || e.isBoss) {
        ctx.save();
        ctx.strokeStyle = e.isBoss ? '#dc2626' : '#eab308';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(sx, sy + 6, e.radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const sprite =
        e.flashTimer > 0
          ? e.facingLeft
            ? variant.flashFlipped
            : variant.flash
          : e.facingLeft
          ? variant.flipped
          : variant.normal;

      ctx.drawImage(
        sprite,
        Math.floor(sx - variant.width * 0.5),
        Math.floor(sy - variant.height * 0.5)
      );
    }

    // 8. Hero Sprite + Compact World Health Bar
    const psx = Math.floor(this.px - viewLeft);
    const psy = Math.floor(this.py - viewTop);
    const heroFrame = this.isMoving ? Math.floor(this.walkAnimTime) % 2 : 0;
    const heroVar = this.atlas.heroes[this.heroId][heroFrame];

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(psx - 12, psy + 14, 24, 6);

    const flashPlayer =
      this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0;
    const heroSprite = flashPlayer
      ? this.facingLeft
        ? heroVar.flashFlipped
        : heroVar.flash
      : this.facingLeft
      ? heroVar.flipped
      : heroVar.normal;
    ctx.drawImage(
      heroSprite,
      Math.floor(psx - heroVar.width * 0.5),
      Math.floor(psy - heroVar.height * 0.5)
    );

    // Compact world HP bar beneath hero
    const hpW = 38;
    const hpRatio = Math.max(0, Math.min(1, this.hp / this.maxHp));
    ctx.fillStyle = '#090b12';
    ctx.fillRect(psx - hpW / 2 - 1, psy + 22, hpW + 2, 7);
    ctx.fillStyle = '#3f151b';
    ctx.fillRect(psx - hpW / 2, psy + 23, hpW, 5);
    ctx.fillStyle = hpRatio > 0.35 ? '#dc2626' : '#f97316';
    ctx.fillRect(psx - hpW / 2, psy + 23, Math.ceil(hpW * hpRatio), 5);

    // 9. Orbital Grimoires
    const grim = this.weapons.find((w) => w.id === 'grimoire');
    if (grim) {
      const cdMult = this.getCooldownMult();
      const activeDur = 3.2 + grim.level * 0.45;
      const offDur = Math.max(0.7, 2.0 * cdMult);
      const isActive =
        grim.evolved || this.grimoireCycleTimer <= activeDur;
      if (isActive) {
        const count = grim.evolved
          ? 6
          : grim.level >= 6
          ? 5
          : grim.level >= 4
          ? 4
          : grim.level >= 2
          ? 3
          : 2;
        const orbitR =
          (grim.evolved ? 104 : 76 + grim.level * 6) * this.getAreaMult();
        for (let i = 0; i < count; i++) {
          const a = this.grimoireAngle + (i * Math.PI * 2) / count;
          const bx = Math.floor(this.px + Math.cos(a) * orbitR - viewLeft);
          const by = Math.floor(this.py + Math.sin(a) * orbitR - viewTop);
          ctx.fillStyle = grim.evolved ? '#eab308' : '#38bdf8';
          ctx.fillRect(bx - 9, by - 11, 18, 22);
          ctx.fillStyle = grim.evolved ? '#450a0a' : '#172554';
          ctx.fillRect(bx - 7, by - 9, 14, 18);
          ctx.fillStyle = grim.evolved ? '#f87171' : '#bae6fd';
          ctx.fillRect(bx - 3, by - 4, 6, 8);
        }
      }
      void offDur;
    }

    // 10. Whip Slashes
    for (const s of this.whipSlashes) {
      const alpha = s.life / s.maxLife;
      const sx = Math.floor(s.x - viewLeft);
      const sy = Math.floor(s.y - viewTop);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.evolved ? '#dc2626' : '#f8fafc';
      ctx.fillRect(
        Math.floor(sx - s.width * 0.5),
        Math.floor(sy - s.height * 0.24),
        Math.floor(s.width),
        Math.floor(s.height * 0.48)
      );
      ctx.fillStyle = s.evolved ? '#fde047' : '#ef4444';
      ctx.fillRect(
        Math.floor(sx - s.width * 0.46),
        Math.floor(sy - s.height * 0.1),
        Math.floor(s.width * 0.92),
        Math.floor(s.height * 0.2)
      );
      ctx.restore();
    }

    // 11. Projectiles (Daggers & Boss Bolts)
    for (const p of this.projectiles) {
      const sx = Math.floor(p.x - viewLeft);
      const sy = Math.floor(p.y - viewTop);
      if (sx < -24 || sx > vw + 24 || sy < -24 || sy > vh + 24) continue;
      if (p.kind === 'dagger') {
        const a = Math.atan2(p.vy, p.vx);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(a);
        ctx.fillStyle = p.evolved ? '#38bdf8' : '#f1f5f9';
        ctx.fillRect(-10, -3, 20, 6);
        ctx.fillStyle = p.evolved ? '#bae6fd' : '#eab308';
        ctx.fillRect(-10, -4, 5, 8);
        ctx.restore();
      } else {
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(sx, sy, p.radius + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(sx, sy, p.radius - 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 12. Lightning Bolts
    for (const b of this.lightningBolts) {
      const alpha = b.life / b.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.evolved ? '#fde047' : '#f43f5e';
      ctx.lineWidth = b.evolved ? 5 : 3;
      ctx.beginPath();
      b.points.forEach((pt, idx) => {
        const px = pt.x - viewLeft;
        const py = pt.y - viewTop;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      ctx.fillStyle = b.evolved ? 'rgba(250, 204, 21, 0.3)' : 'rgba(244, 63, 94, 0.28)';
      ctx.beginPath();
      ctx.arc(b.x - viewLeft, b.y - viewTop, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 13. Pixel Particles
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(
        Math.floor(pt.x - viewLeft),
        Math.floor(pt.y - viewTop),
        pt.size,
        pt.size
      );
    }
    ctx.globalAlpha = 1;

    // 14. Crisp Floating Damage Numbers
    ctx.textAlign = 'center';
    for (const dtObj of this.damageTexts) {
      const alpha = Math.min(1, (dtObj.life / dtObj.maxLife) * 1.6);
      const sx = Math.floor(dtObj.x - viewLeft);
      const sy = Math.floor(dtObj.y - viewTop);
      ctx.globalAlpha = alpha;
      ctx.font = `400 ${Math.round(16 * dtObj.scale)}px "Cloister Black", serif`;
      ctx.fillStyle = '#090b12';
      ctx.fillText(dtObj.text, sx + 1, sy + 1);
      ctx.fillStyle = dtObj.color;
      ctx.fillText(dtObj.text, sx, sy);
    }
    ctx.globalAlpha = 1;

    // 15. Subtle Gothic Vignette around viewport edges
    const grad = ctx.createRadialGradient(
      vw * 0.5,
      vh * 0.5,
      Math.min(vw, vh) * 0.34,
      vw * 0.5,
      vh * 0.5,
      Math.max(vw, vh) * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(7, 9, 15, 0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, vw, vh);

    // 16. Virtual Joystick indicator when dragging with pointer/touch
    if (this.pointerActive && !this.paused) {
      const ox = this.pointerOriginX / this.viewScale;
      const oy = this.pointerOriginY / this.viewScale;
      const cx = this.pointerCurrX / this.viewScale;
      const cy = this.pointerCurrY / this.viewScale;
      const dx = cx - ox;
      const dy = cy - oy;
      const dist = Math.hypot(dx, dy);
      const maxRadius = 46 / this.viewScale;
      const clamped = Math.min(maxRadius, dist);
      const kx = ox + (dist > 0 ? (dx / dist) * clamped : 0);
      const ky = oy + (dist > 0 ? (dy / dist) * clamped : 0);
      ctx.save();
      ctx.strokeStyle = 'rgba(241, 237, 230, 0.34)';
      ctx.lineWidth = 2 / this.viewScale;
      ctx.beginPath();
      ctx.arc(ox, oy, maxRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.68)';
      ctx.beginPath();
      ctx.arc(kx, ky, 16 / this.viewScale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 17. Screen Flash Feedback
    if (this.screenFlashAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.screenFlashAlpha;
      ctx.fillStyle = this.screenFlashColor;
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
    }
  }
}
