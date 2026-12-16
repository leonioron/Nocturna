export type GameScreen =
  | 'TITLE_MENU'
  | 'CHARACTER_SELECT'
  | 'SHOP'
  | 'ACHIEVEMENTS'
  | 'PLAYING'
  | 'LEVEL_UP'
  | 'PAUSED'
  | 'CHEST_REWARD'
  | 'VICTORY_CHOICE'
  | 'GAME_OVER';

export type GameMode = 'STANDARD' | 'ENDLESS';

export type HeroId = 'aldric' | 'selene' | 'kael' | 'veronica';

export type WeaponId =
  | 'whip'
  | 'daggers'
  | 'grimoire'
  | 'garlic'
  | 'lightning'
  | 'holy_water';

export type PassiveId =
  | 'boots'
  | 'iron_heart'
  | 'whetstone'
  | 'hourglass'
  | 'soul_magnet'
  | 'crystal_lens';

export type MetaUpgradeId =
  | 'might'
  | 'vitality'
  | 'agility'
  | 'wisdom'
  | 'attraction'
  | 'greed'
  | 'revival';

export type EnemyType =
  | 'bat'
  | 'skeleton'
  | 'zombie'
  | 'ghost'
  | 'gargoyle'
  | 'vampire_knight'
  | 'nosferatu';

export type AchievementCategory =
  | 'exterminio'
  | 'ouro'
  | 'nivel'
  | 'sobrevivencia'
  | 'maestria';

export interface LiveRunProgress {
  kills: number;
  goldEarned: number;
  level: number;
  elapsedSeconds: number;
  evolutions: number;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  target: number;
  rewardGold: number;
  unit?: string;
  getValue: (profile: SaveProfile, live?: LiveRunProgress) => number;
}

export interface HeroDefinition {
  id: HeroId;
  name: string;
  title: string;
  description: string;
  portraitUrl: string;
  startingWeapon: WeaponId;
  cost: number;
  baseHp: number;
  baseSpeed: number;
  bonusText: string;
  bonuses: {
    damageMult?: number;
    areaMult?: number;
    speedMult?: number;
    hpRegen?: number;
    cooldownMult?: number;
  };
  accentColor: string;
}

export interface WeaponDefinition {
  id: WeaponId;
  name: string;
  evolvedName: string;
  evolvedDescription: string;
  evolutionPassive: PassiveId;
  description: string;
  maxLevel: number;
  accentColor: string;
  levelDescriptions: string[];
}

export interface PassiveDefinition {
  id: PassiveId;
  name: string;
  description: string;
  maxLevel: number;
  accentColor: string;
  perLevelLabel: string;
}

export interface MetaUpgradeDefinition {
  id: MetaUpgradeId;
  name: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
  bonusPerLevelLabel: string;
}

export interface SaveProfile {
  version: number;
  gold: number;
  unlockedCharacters: HeroId[];
  selectedHero: HeroId;
  preferredMode: GameMode;
  upgrades: Record<MetaUpgradeId, number>;
  records: {
    bestTimeSeconds: number;
    bestKills: number;
    totalRuns: number;
    bossDefeats: number;
    totalKills: number;
    totalGoldEarned: number;
    bestLevel: number;
    bestRunGold: number;
    totalEvolutions: number;
  };
  unlockedAchievements: string[];
  muted: boolean;
}

export interface EquippedWeaponState {
  id: WeaponId;
  level: number;
  evolved: boolean;
  totalDamage: number;
}

export interface EquippedPassiveState {
  id: PassiveId;
  level: number;
}

export interface UpgradeChoice {
  kind: 'weapon' | 'passive' | 'evolution' | 'gold_heal';
  id: string;
  title: string;
  subtitle: string;
  description: string;
  currentLevel: number;
  nextLevel: number;
  accentColor: string;
  iconKey: string;
  isNew: boolean;
  isEvolution: boolean;
}

export interface ChestRewardData {
  goldEarned: number;
  upgrades: {
    title: string;
    subtitle: string;
    iconKey: string;
    isEvolution: boolean;
  }[];
}

export interface BossHudState {
  name: string;
  hp: number;
  maxHp: number;
}

export interface HudSnapshot {
  elapsedSeconds: number;
  targetSeconds: number;
  mode: GameMode;
  endlessActive: boolean;
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number;
  kills: number;
  goldEarned: number;
  activeEnemies: number;
  revivalsLeft: number;
  weapons: EquippedWeaponState[];
  passives: EquippedPassiveState[];
  boss: BossHudState | null;
  bannerMessage: string | null;
}

export interface RunSummary {
  victory: boolean;
  heroId: HeroId;
  mode: GameMode;
  elapsedSeconds: number;
  levelReached: number;
  kills: number;
  goldEarned: number;
  victoryBonusGold: number;
  weapons: EquippedWeaponState[];
  isNewBestTime: boolean;
  isNewBestKills: boolean;
}
