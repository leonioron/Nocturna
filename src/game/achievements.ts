import type {
  AchievementCategory,
  AchievementDefinition,
  LiveRunProgress,
  SaveProfile,
} from './types';

export const ACHIEVEMENT_CATEGORIES: {
  id: 'todas' | AchievementCategory;
  label: string;
}[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'exterminio', label: 'Extermínio' },
  { id: 'ouro', label: 'Ouro' },
  { id: 'nivel', label: 'Níveis' },
  { id: 'sobrevivencia', label: 'Sobrevivência' },
  { id: 'maestria', label: 'Maestria' },
];

const totalKills = (p: SaveProfile, live?: LiveRunProgress) =>
  p.records.totalKills + (live?.kills ?? 0);

const singleRunKills = (p: SaveProfile, live?: LiveRunProgress) =>
  Math.max(p.records.bestKills, live?.kills ?? 0);

const totalGold = (p: SaveProfile, live?: LiveRunProgress) =>
  p.records.totalGoldEarned + (live?.goldEarned ?? 0);

const singleRunGold = (p: SaveProfile, live?: LiveRunProgress) =>
  Math.max(p.records.bestRunGold, live?.goldEarned ?? 0);

const maxLevel = (p: SaveProfile, live?: LiveRunProgress) =>
  Math.max(p.records.bestLevel, live?.level ?? 0);

const maxTime = (p: SaveProfile, live?: LiveRunProgress) =>
  Math.floor(Math.max(p.records.bestTimeSeconds, live?.elapsedSeconds ?? 0));

const totalEvolutions = (p: SaveProfile, live?: LiveRunProgress) =>
  p.records.totalEvolutions + (live?.evolutions ?? 0);

const totalUpgrades = (p: SaveProfile) =>
  Object.values(p.upgrades).reduce((sum, n) => sum + n, 0);

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // ==========================================================================
  // 1. EXTERMÍNIO — Monstros Mortos (12 conquistas)
  // ==========================================================================
  {
    id: 'kills_total_25',
    title: 'Primeiro Sangue',
    description: 'Derrote 25 criaturas da noite no total.',
    category: 'exterminio',
    target: 25,
    rewardGold: 20,
    getValue: totalKills,
  },
  {
    id: 'kills_total_100',
    title: 'Vigia do Cemitério',
    description: 'Derrote 100 monstros acumulados em suas caçadas.',
    category: 'exterminio',
    target: 100,
    rewardGold: 30,
    getValue: totalKills,
  },
  {
    id: 'kills_total_300',
    title: 'Ceifador da Cripta',
    description: 'Derrote 300 monstros acumulados.',
    category: 'exterminio',
    target: 300,
    rewardGold: 45,
    getValue: totalKills,
  },
  {
    id: 'kills_total_750',
    title: 'Flagelo dos Mortos',
    description: 'Derrote 750 monstros acumulados.',
    category: 'exterminio',
    target: 750,
    rewardGold: 65,
    getValue: totalKills,
  },
  {
    id: 'kills_total_1500',
    title: 'Exterminador Noturno',
    description: 'Derrote 1.500 monstros acumulados.',
    category: 'exterminio',
    target: 1500,
    rewardGold: 90,
    getValue: totalKills,
  },
  {
    id: 'kills_total_3000',
    title: 'Terror das Catacumbas',
    description: 'Derrote 3.000 monstros acumulados.',
    category: 'exterminio',
    target: 3000,
    rewardGold: 120,
    getValue: totalKills,
  },
  {
    id: 'kills_total_6000',
    title: 'Legião Silenciada',
    description: 'Derrote 6.000 monstros acumulados.',
    category: 'exterminio',
    target: 6000,
    rewardGold: 160,
    getValue: totalKills,
  },
  {
    id: 'kills_total_12000',
    title: 'Anjo do Expurgo',
    description: 'Derrote 12.000 monstros acumulados.',
    category: 'exterminio',
    target: 12000,
    rewardGold: 220,
    getValue: totalKills,
  },
  {
    id: 'kills_total_25000',
    title: 'Lenda de Nocturna',
    description: 'Derrote 25.000 monstros acumulados.',
    category: 'exterminio',
    target: 25000,
    rewardGold: 320,
    getValue: totalKills,
  },
  {
    id: 'kills_run_150',
    title: 'Banho de Sangue',
    description: 'Abata 150 monstros em uma única partida.',
    category: 'exterminio',
    target: 150,
    rewardGold: 40,
    getValue: singleRunKills,
  },
  {
    id: 'kills_run_500',
    title: 'Tempestade Carmesim',
    description: 'Abata 500 monstros em uma única partida.',
    category: 'exterminio',
    target: 500,
    rewardGold: 90,
    getValue: singleRunKills,
  },
  {
    id: 'kills_run_1200',
    title: 'Dilúvio das Sombras',
    description: 'Abata 1.200 monstros em uma única partida.',
    category: 'exterminio',
    target: 1200,
    rewardGold: 180,
    getValue: singleRunKills,
  },

  // ==========================================================================
  // 2. FORTUNA DA CRIPTA — Ouro Acumulado (10 conquistas)
  // ==========================================================================
  {
    id: 'gold_total_50',
    title: 'Moedas no Túmulo',
    description: 'Acumule 50 peças de ouro no total.',
    category: 'ouro',
    target: 50,
    rewardGold: 20,
    getValue: totalGold,
  },
  {
    id: 'gold_total_150',
    title: 'Saqueador da Cripta',
    description: 'Acumule 150 peças de ouro no total.',
    category: 'ouro',
    target: 150,
    rewardGold: 35,
    getValue: totalGold,
  },
  {
    id: 'gold_total_400',
    title: 'Bolsa de Relíquias',
    description: 'Acumule 400 peças de ouro no total.',
    category: 'ouro',
    target: 400,
    rewardGold: 55,
    getValue: totalGold,
  },
  {
    id: 'gold_total_1000',
    title: 'Tesoureiro Sombrio',
    description: 'Acumule 1.000 peças de ouro no total.',
    category: 'ouro',
    target: 1000,
    rewardGold: 85,
    getValue: totalGold,
  },
  {
    id: 'gold_total_2500',
    title: 'Barão da Noite',
    description: 'Acumule 2.500 peças de ouro no total.',
    category: 'ouro',
    target: 2500,
    rewardGold: 125,
    getValue: totalGold,
  },
  {
    id: 'gold_total_5000',
    title: 'Cofre da Catedral',
    description: 'Acumule 5.000 peças de ouro no total.',
    category: 'ouro',
    target: 5000,
    rewardGold: 175,
    getValue: totalGold,
  },
  {
    id: 'gold_total_10000',
    title: 'Fortuna Imortal',
    description: 'Acumule 10.000 peças de ouro no total.',
    category: 'ouro',
    target: 10000,
    rewardGold: 240,
    getValue: totalGold,
  },
  {
    id: 'gold_total_25000',
    title: 'Soberano do Ouro',
    description: 'Acumule 25.000 peças de ouro no total.',
    category: 'ouro',
    target: 25000,
    rewardGold: 350,
    getValue: totalGold,
  },
  {
    id: 'gold_run_200',
    title: 'Colheita Dourada',
    description: 'Colete 200 de ouro em uma única partida.',
    category: 'ouro',
    target: 200,
    rewardGold: 50,
    getValue: singleRunGold,
  },
  {
    id: 'gold_run_600',
    title: 'Arca de Nosferatu',
    description: 'Colete 600 de ouro em uma única partida.',
    category: 'ouro',
    target: 600,
    rewardGold: 130,
    getValue: singleRunGold,
  },

  // ==========================================================================
  // 3. ASCENSÃO — Níveis Alcançados (10 conquistas)
  // ==========================================================================
  {
    id: 'level_3',
    title: 'Despertar Arcano',
    description: 'Alcance o Nível 3 em uma partida.',
    category: 'nivel',
    target: 3,
    rewardGold: 15,
    getValue: maxLevel,
  },
  {
    id: 'level_5',
    title: 'Aprendiz da Ordem',
    description: 'Alcance o Nível 5 em uma partida.',
    category: 'nivel',
    target: 5,
    rewardGold: 25,
    getValue: maxLevel,
  },
  {
    id: 'level_8',
    title: 'Caçador Consagrado',
    description: 'Alcance o Nível 8 em uma partida.',
    category: 'nivel',
    target: 8,
    rewardGold: 35,
    getValue: maxLevel,
  },
  {
    id: 'level_12',
    title: 'Mestre das Relíquias',
    description: 'Alcance o Nível 12 em uma partida.',
    category: 'nivel',
    target: 12,
    rewardGold: 50,
    getValue: maxLevel,
  },
  {
    id: 'level_16',
    title: 'Poder do Eclipse',
    description: 'Alcance o Nível 16 em uma partida.',
    category: 'nivel',
    target: 16,
    rewardGold: 70,
    getValue: maxLevel,
  },
  {
    id: 'level_20',
    title: 'Vanguarda Sagrada',
    description: 'Alcance o Nível 20 em uma partida.',
    category: 'nivel',
    target: 20,
    rewardGold: 95,
    getValue: maxLevel,
  },
  {
    id: 'level_25',
    title: 'Sábio das Trevas',
    description: 'Alcance o Nível 25 em uma partida.',
    category: 'nivel',
    target: 25,
    rewardGold: 125,
    getValue: maxLevel,
  },
  {
    id: 'level_30',
    title: 'Ascensão Vampírica',
    description: 'Alcance o Nível 30 em uma partida.',
    category: 'nivel',
    target: 30,
    rewardGold: 160,
    getValue: maxLevel,
  },
  {
    id: 'level_35',
    title: 'Arauto da Meia-Noite',
    description: 'Alcance o Nível 35 em uma partida.',
    category: 'nivel',
    target: 35,
    rewardGold: 210,
    getValue: maxLevel,
  },
  {
    id: 'level_45',
    title: 'Transcendência Eterna',
    description: 'Alcance o Nível 45 em uma partida.',
    category: 'nivel',
    target: 45,
    rewardGold: 300,
    getValue: maxLevel,
  },

  // ==========================================================================
  // 4. SOBREVIVÊNCIA — Tempo e Partidas (8 conquistas)
  // ==========================================================================
  {
    id: 'survive_60',
    title: 'Primeiro Minuto',
    description: 'Sobreviva por 1 minuto no cemitério.',
    category: 'sobrevivencia',
    target: 60,
    rewardGold: 20,
    unit: 's',
    getValue: maxTime,
  },
  {
    id: 'survive_120',
    title: 'Sob a Lua Cheia',
    description: 'Sobreviva por 2 minutos em uma partida.',
    category: 'sobrevivencia',
    target: 120,
    rewardGold: 35,
    unit: 's',
    getValue: maxTime,
  },
  {
    id: 'survive_180',
    title: 'Coração Firme',
    description: 'Sobreviva por 3 minutos em uma partida.',
    category: 'sobrevivencia',
    target: 180,
    rewardGold: 55,
    unit: 's',
    getValue: maxTime,
  },
  {
    id: 'survive_300',
    title: 'Hora do Lorde',
    description: 'Chegue aos 5 minutos em Exterminar Demônios.',
    category: 'sobrevivencia',
    target: 300,
    rewardGold: 100,
    unit: 's',
    getValue: maxTime,
  },
  {
    id: 'survive_480',
    title: 'Insônia Maldita',
    description: 'Sobreviva por 8 minutos na Noite Sem Fim.',
    category: 'sobrevivencia',
    target: 480,
    rewardGold: 160,
    unit: 's',
    getValue: maxTime,
  },
  {
    id: 'survive_720',
    title: 'Eternidade na Cripta',
    description: 'Sobreviva por 12 minutos na Noite Sem Fim.',
    category: 'sobrevivencia',
    target: 720,
    rewardGold: 260,
    unit: 's',
    getValue: maxTime,
  },
  {
    id: 'runs_1',
    title: 'Batismo de Sangue',
    description: 'Conclua sua primeira incursão na cripta.',
    category: 'sobrevivencia',
    target: 1,
    rewardGold: 25,
    getValue: (p) => p.records.totalRuns,
  },
  {
    id: 'runs_10',
    title: 'Veterano da Ordem',
    description: 'Complete 10 partidas no total.',
    category: 'sobrevivencia',
    target: 10,
    rewardGold: 95,
    getValue: (p) => p.records.totalRuns,
  },

  // ==========================================================================
  // 5. MAESTRIA — Evoluções, Chefes, Caçadores e Melhorias (10 conquistas)
  // ==========================================================================
  {
    id: 'evo_1',
    title: 'Forja Profana',
    description: 'Evolua uma arma pela primeira vez.',
    category: 'maestria',
    target: 1,
    rewardGold: 60,
    getValue: totalEvolutions,
  },
  {
    id: 'evo_3',
    title: 'Arsenal Lendário',
    description: 'Realize 3 evoluções de armas no total.',
    category: 'maestria',
    target: 3,
    rewardGold: 110,
    getValue: totalEvolutions,
  },
  {
    id: 'evo_6',
    title: 'Relíquias Supremas',
    description: 'Realize 6 evoluções de armas no total.',
    category: 'maestria',
    target: 6,
    rewardGold: 180,
    getValue: totalEvolutions,
  },
  {
    id: 'boss_1',
    title: 'Queda de Nosferatu',
    description: 'Derrote o chefe Lorde Nosferatu pela primeira vez.',
    category: 'maestria',
    target: 1,
    rewardGold: 120,
    getValue: (p) => p.records.bossDefeats,
  },
  {
    id: 'boss_3',
    title: 'Algoz dos Vampiros',
    description: 'Derrote Lorde Nosferatu 3 vezes.',
    category: 'maestria',
    target: 3,
    rewardGold: 200,
    getValue: (p) => p.records.bossDefeats,
  },
  {
    id: 'boss_5',
    title: 'Maldição Quebrada',
    description: 'Derrote Lorde Nosferatu 5 vezes.',
    category: 'maestria',
    target: 5,
    rewardGold: 300,
    getValue: (p) => p.records.bossDefeats,
  },
  {
    id: 'heroes_2',
    title: 'Aliado nas Sombras',
    description: 'Desbloqueie um segundo caçador.',
    category: 'maestria',
    target: 2,
    rewardGold: 60,
    getValue: (p) => p.unlockedCharacters.length,
  },
  {
    id: 'heroes_4',
    title: 'Irmandade Completa',
    description: 'Desbloqueie todos os 4 caçadores da ordem.',
    category: 'maestria',
    target: 4,
    rewardGold: 200,
    getValue: (p) => p.unlockedCharacters.length,
  },
  {
    id: 'upgrades_5',
    title: 'Altar Fortalecido',
    description: 'Alcance 5 níveis somados em melhorias permanentes.',
    category: 'maestria',
    target: 5,
    rewardGold: 50,
    getValue: totalUpgrades,
  },
  {
    id: 'upgrades_15',
    title: 'Poder Ancestral',
    description: 'Alcance 15 níveis somados em melhorias permanentes.',
    category: 'maestria',
    target: 15,
    rewardGold: 160,
    getValue: totalUpgrades,
  },
];

export function evaluateAchievements(
  profile: SaveProfile,
  live?: LiveRunProgress
): {
  profile: SaveProfile;
  newlyUnlocked: AchievementDefinition[];
} {
  const unlockedSet = new Set(profile.unlockedAchievements);
  const newlyUnlocked: AchievementDefinition[] = [];
  let bonusGold = 0;

  for (const ach of ACHIEVEMENTS) {
    if (unlockedSet.has(ach.id)) continue;
    const value = ach.getValue(profile, live);
    if (value >= ach.target) {
      unlockedSet.add(ach.id);
      newlyUnlocked.push(ach);
      bonusGold += ach.rewardGold;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { profile, newlyUnlocked };
  }

  const nextProfile: SaveProfile = {
    ...profile,
    gold: profile.gold + bonusGold,
    records: {
      ...profile.records,
      totalGoldEarned: profile.records.totalGoldEarned + bonusGold,
    },
    unlockedAchievements: Array.from(unlockedSet),
  };

  return { profile: nextProfile, newlyUnlocked };
}
