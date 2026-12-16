import { ACHIEVEMENTS } from './achievements';
import {
  getMetaUpgradeCost,
  getTotalInvestedInUpgrades,
  HERO_MAP,
  META_UPGRADES,
} from './data';
import type { GameMode, HeroId, MetaUpgradeId, SaveProfile } from './types';

const STORAGE_KEY = 'nocturna_crypt_survivors_v1';
const VALID_ACHIEVEMENT_IDS = new Set(ACHIEVEMENTS.map((a) => a.id));

export function createDefaultProfile(): SaveProfile {
  return {
    version: 2,
    gold: 0,
    unlockedCharacters: ['aldric'],
    selectedHero: 'aldric',
    preferredMode: 'STANDARD',
    upgrades: {
      might: 0,
      vitality: 0,
      agility: 0,
      wisdom: 0,
      attraction: 0,
      greed: 0,
      revival: 0,
    },
    records: {
      bestTimeSeconds: 0,
      bestKills: 0,
      totalRuns: 0,
      bossDefeats: 0,
      totalKills: 0,
      totalGoldEarned: 0,
      bestLevel: 0,
      bestRunGold: 0,
      totalEvolutions: 0,
    },
    unlockedAchievements: [],
    muted: false,
  };
}

export function loadProfile(): SaveProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = JSON.parse(raw) as Partial<SaveProfile>;
    const defaults = createDefaultProfile();

    const unlocked: HeroId[] = Array.isArray(parsed.unlockedCharacters)
      ? (parsed.unlockedCharacters.filter((id) => id in HERO_MAP) as HeroId[])
      : ['aldric'];
    if (!unlocked.includes('aldric')) unlocked.unshift('aldric');

    const selectedHero: HeroId =
      parsed.selectedHero && unlocked.includes(parsed.selectedHero)
        ? parsed.selectedHero
        : 'aldric';

    const preferredMode: GameMode =
      parsed.preferredMode === 'ENDLESS' ? 'ENDLESS' : 'STANDARD';

    const upgrades = { ...defaults.upgrades };
    if (parsed.upgrades && typeof parsed.upgrades === 'object') {
      for (const def of META_UPGRADES) {
        const val = Number((parsed.upgrades as Record<string, unknown>)[def.id]);
        if (Number.isFinite(val)) {
          upgrades[def.id] = Math.max(0, Math.min(def.maxLevel, Math.floor(val)));
        }
      }
    }

    const gold = Math.max(0, Math.floor(Number(parsed.gold) || 0));
    const bestKills = Math.max(0, Math.floor(Number(parsed.records?.bestKills) || 0));
    const invested = getTotalInvestedInUpgrades(upgrades);

    const unlockedAchievements = Array.isArray(parsed.unlockedAchievements)
      ? parsed.unlockedAchievements.filter(
          (id): id is string =>
            typeof id === 'string' && VALID_ACHIEVEMENT_IDS.has(id)
        )
      : [];

    return {
      version: 2,
      gold,
      unlockedCharacters: unlocked,
      selectedHero,
      preferredMode,
      upgrades,
      records: {
        bestTimeSeconds: Math.max(
          0,
          Number(parsed.records?.bestTimeSeconds) || 0
        ),
        bestKills,
        totalRuns: Math.max(0, Math.floor(Number(parsed.records?.totalRuns) || 0)),
        bossDefeats: Math.max(
          0,
          Math.floor(Number(parsed.records?.bossDefeats) || 0)
        ),
        totalKills: Math.max(
          bestKills,
          Math.floor(Number(parsed.records?.totalKills) || 0)
        ),
        totalGoldEarned: Math.max(
          gold + invested,
          Math.floor(Number(parsed.records?.totalGoldEarned) || 0)
        ),
        bestLevel: Math.max(0, Math.floor(Number(parsed.records?.bestLevel) || 0)),
        bestRunGold: Math.max(
          0,
          Math.floor(Number(parsed.records?.bestRunGold) || 0)
        ),
        totalEvolutions: Math.max(
          0,
          Math.floor(Number(parsed.records?.totalEvolutions) || 0)
        ),
      },
      unlockedAchievements,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: SaveProfile): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota or storage restriction gracefully
  }
}

export function buyMetaUpgrade(
  profile: SaveProfile,
  id: MetaUpgradeId
): SaveProfile {
  const def = META_UPGRADES.find((u) => u.id === id);
  if (!def) return profile;
  const currentLevel = profile.upgrades[id] || 0;
  if (currentLevel >= def.maxLevel) return profile;
  const cost = getMetaUpgradeCost(def, currentLevel);
  if (profile.gold < cost) return profile;

  const updated: SaveProfile = {
    ...profile,
    gold: profile.gold - cost,
    upgrades: {
      ...profile.upgrades,
      [id]: currentLevel + 1,
    },
  };
  saveProfile(updated);
  return updated;
}

export function refundAllMetaUpgrades(profile: SaveProfile): SaveProfile {
  const refund = getTotalInvestedInUpgrades(profile.upgrades);
  if (refund <= 0) return profile;
  const updated: SaveProfile = {
    ...profile,
    gold: profile.gold + refund,
    upgrades: {
      might: 0,
      vitality: 0,
      agility: 0,
      wisdom: 0,
      attraction: 0,
      greed: 0,
      revival: 0,
    },
  };
  saveProfile(updated);
  return updated;
}

export function unlockHero(profile: SaveProfile, heroId: HeroId): SaveProfile {
  const hero = HERO_MAP[heroId];
  if (!hero) return profile;
  if (profile.unlockedCharacters.includes(heroId)) {
    const updated = { ...profile, selectedHero: heroId };
    saveProfile(updated);
    return updated;
  }
  if (profile.gold < hero.cost) return profile;
  const updated: SaveProfile = {
    ...profile,
    gold: profile.gold - hero.cost,
    unlockedCharacters: [...profile.unlockedCharacters, heroId],
    selectedHero: heroId,
  };
  saveProfile(updated);
  return updated;
}
