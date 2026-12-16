import type {
  HeroDefinition,
  HeroId,
  MetaUpgradeDefinition,
  MetaUpgradeId,
  PassiveDefinition,
  PassiveId,
  WeaponDefinition,
  WeaponId,
} from './types';

export const MENU_BACKDROP_URL =
  '/src/assets/images/menu_cemetery_backdrop_1797415704861.jpg';

export const STANDARD_RUN_DURATION_SECONDS = 300; // 5 minutos

export const HEROES: HeroDefinition[] = [
  {
    id: 'aldric',
    name: 'Aldric',
    title: 'O Caçador da Cripta',
    description:
      'Veterano da ordem noturna. Equilibrado e letal contra fileiras densas de mortos-vivos com seu chicote consagrado.',
    portraitUrl: '/src/assets/images/hero_aldric_1797415704923.jpg',
    startingWeapon: 'whip',
    cost: 0,
    baseHp: 110,
    baseSpeed: 152,
    bonusText: '+10% Dano base',
    bonuses: {
      damageMult: 1.1,
    },
    accentColor: '#dc2626',
  },
  {
    id: 'selene',
    name: 'Selene',
    title: 'A Mística Lunar',
    description:
      'Guardiã de tomos proibidos que mantém hordas à distância com barreiras arcanas giratórias de grande alcance.',
    portraitUrl: '/src/assets/images/hero_selene_1797415704334.jpg',
    startingWeapon: 'grimoire',
    cost: 280,
    baseHp: 95,
    baseSpeed: 156,
    bonusText: '+20% Área de ataque',
    bonuses: {
      areaMult: 1.2,
    },
    accentColor: '#38bdf8',
  },
  {
    id: 'kael',
    name: 'Kael',
    title: 'O Sombrio',
    description:
      'Assassino ágil capaz de rasgar cercos apertados com rajadas velozes de adagas de prata.',
    portraitUrl: '/src/assets/images/hero_kael_1797415706653.jpg',
    startingWeapon: 'daggers',
    cost: 420,
    baseHp: 90,
    baseSpeed: 178,
    bonusText: '+15% Velocidade · -10% Recarga',
    bonuses: {
      speedMult: 1.15,
      cooldownMult: 0.9,
    },
    accentColor: '#a3b1c6',
  },
  {
    id: 'veronica',
    name: 'Irmã Verônica',
    title: 'Clériga do Fogo Azul',
    description:
      'Bastião sagrado da catedral. Incendeia o solo do cemitério enquanto regenera sua própria vitalidade.',
    portraitUrl: '/src/assets/images/hero_veronica_1797415706295.jpg',
    startingWeapon: 'holy_water',
    cost: 600,
    baseHp: 140,
    baseSpeed: 146,
    bonusText: '+30 Vida Máx. · Regenera 1.2 HP/s',
    bonuses: {
      hpRegen: 1.2,
    },
    accentColor: '#eab308',
  },
];

export const HERO_MAP: Record<HeroId, HeroDefinition> = HEROES.reduce(
  (acc, hero) => {
    acc[hero.id] = hero;
    return acc;
  },
  {} as Record<HeroId, HeroDefinition>
);

export const WEAPONS: Record<WeaponId, WeaponDefinition> = {
  whip: {
    id: 'whip',
    name: 'Chicote Sagrado',
    evolvedName: 'Lágrima Sangrenta',
    evolvedDescription:
      'Golpes carmesins duplos com dano crítico garantido que roubam vida a cada acerto.',
    evolutionPassive: 'iron_heart',
    description: 'Golpeia horizontalmente atravessando toda a horda.',
    maxLevel: 6,
    accentColor: '#ef4444',
    levelDescriptions: [
      'Estala um golpe horizontal amplo à frente do herói.',
      'Golpeia tanto à frente quanto atrás em sequência.',
      '+35% de dano e maior alcance horizontal.',
      'Adiciona +1 estalo adicional com recarga reduzida.',
      '+40% de dano e forte repulsão em inimigos.',
      'Chicote duplo de alta cadência com dano massivo.',
    ],
  },
  daggers: {
    id: 'daggers',
    name: 'Adagas de Prata',
    evolvedName: 'Mil Lâminas',
    evolvedDescription:
      'Torrente quase contínua de lâminas espectrais que perfuram múltiplos monstros.',
    evolutionPassive: 'boots',
    description: 'Dispara adagas rápidas na direção do movimento.',
    maxLevel: 6,
    accentColor: '#cbd5e1',
    levelDescriptions: [
      'Lança 2 adagas velozes na direção em que você se move.',
      '+1 adaga por rajada e maior velocidade de disparo.',
      'Adagas passam a perfurar +1 monstro.',
      '+2 adagas por rajada e +25% de dano.',
      'Recarga 22% menor e +1 perfuração.',
      'Rajada de 6 adagas perfurantes de alta cadência.',
    ],
  },
  grimoire: {
    id: 'grimoire',
    name: 'Grimório Orbital',
    evolvedName: 'Códice Profano',
    evolvedDescription:
      'Anel permanente de tomos arcanos velozes que trituram qualquer criatura próxima.',
    evolutionPassive: 'hourglass',
    description: 'Livros mágicos giram ao redor repelindo monstros.',
    maxLevel: 6,
    accentColor: '#38bdf8',
    levelDescriptions: [
      'Invoca 2 grimórios que orbitam ao redor do herói.',
      '+1 grimório orbital e rotação mais rápida.',
      '+30% de dano e órbita ampliada.',
      '+1 grimório orbital e maior duração ativa.',
      '+35% de dano e repulsão reforçada.',
      '5 grimórios orbitais com cobertura quase contínua.',
    ],
  },
  garlic: {
    id: 'garlic',
    name: 'Alho Consagrado',
    evolvedName: 'Devorador de Almas',
    evolvedDescription:
      'Aura negra-dourada vasta que drena essência vital e enfraquece enxames inteiros.',
    evolutionPassive: 'soul_magnet',
    description: 'Aura contínua que fere e empurra inimigos próximos.',
    maxLevel: 6,
    accentColor: '#f59e0b',
    levelDescriptions: [
      'Cria uma aura sagrada ao redor que fere morcegos e esqueletos.',
      '+22% de raio da aura e +30% de dano.',
      'Pulsos mais rápidos e maior repulsão.',
      '+25% de raio e +35% de dano contínuo.',
      'Retarda inimigos dentro da aura consagrada.',
      'Aura maciça de pulsos rápidos contra cercos fechados.',
    ],
  },
  lightning: {
    id: 'lightning',
    name: 'Raio Carmesim',
    evolvedName: 'Tempestade da Meia-Noite',
    evolvedDescription:
      'Relâmpagos duplos em cadeia explodem áreas inteiras de monstros a cada segundo.',
    evolutionPassive: 'crystal_lens',
    description: 'Fulmina inimigos próximos com relâmpagos em área.',
    maxLevel: 6,
    accentColor: '#f43f5e',
    levelDescriptions: [
      'Atinge 2 inimigos aleatórios próximos com dano em área.',
      '+1 relâmpago por descarga e +25% de dano.',
      '+25% de raio de impacto em cada trovão.',
      '+2 relâmpagos por descarga e recarga menor.',
      '+40% de dano elétrico concentrado.',
      'Tempestade de 6 raios simultâneos em área ampla.',
    ],
  },
  holy_water: {
    id: 'holy_water',
    name: 'Água Benta',
    evolvedName: 'Fogo do Purgatório',
    evolvedDescription:
      'Chamas azuis colossais que se arrastam lentamente em direção ao herói incinerando hordas.',
    evolutionPassive: 'whetstone',
    description: 'Arremessa frascos que criam poças de fogo azul.',
    maxLevel: 6,
    accentColor: '#60a5fa',
    levelDescriptions: [
      'Lança 1 frasco que incendeia o chão por 3,5 segundos.',
      '+1 frasco lançado e +25% de área em chamas.',
      '+35% de dano contínuo nas zonas consagradas.',
      '+1 frasco adicional e maior duração no solo.',
      '+35% de área e pulsos de dano acelerados.',
      '4 poças amplas de fogo azul de altíssimo dano.',
    ],
  },
};

export const WEAPON_LIST: WeaponDefinition[] = Object.values(WEAPONS);

export const PASSIVES: Record<PassiveId, PassiveDefinition> = {
  whetstone: {
    id: 'whetstone',
    name: 'Pedra de Amolar',
    description: 'Aumenta o dano de todas as armas. Evolui Água Benta.',
    maxLevel: 5,
    accentColor: '#f97316',
    perLevelLabel: '+12% Dano',
  },
  hourglass: {
    id: 'hourglass',
    name: 'Ampulheta Arcana',
    description: 'Reduz o tempo de recarga das armas. Evolui Grimório Orbital.',
    maxLevel: 5,
    accentColor: '#38bdf8',
    perLevelLabel: '-8% Recarga',
  },
  crystal_lens: {
    id: 'crystal_lens',
    name: 'Lente de Cristal',
    description: 'Amplia o tamanho dos ataques e explosões. Evolui Raio Carmesim.',
    maxLevel: 5,
    accentColor: '#a855f7',
    perLevelLabel: '+14% Área',
  },
  iron_heart: {
    id: 'iron_heart',
    name: 'Coração de Ferro',
    description: 'Aumenta vida máxima e cura instantânea. Evolui Chicote Sagrado.',
    maxLevel: 5,
    accentColor: '#ef4444',
    perLevelLabel: '+25 HP Máx.',
  },
  boots: {
    id: 'boots',
    name: 'Botas das Sombras',
    description: 'Aumenta velocidade de movimento. Evolui Adagas de Prata.',
    maxLevel: 5,
    accentColor: '#94a3b8',
    perLevelLabel: '+10% Velocidade',
  },
  soul_magnet: {
    id: 'soul_magnet',
    name: 'Ímã de Almas',
    description: 'Aumenta o alcance de atração de gemas e ouro. Evolui Alho Consagrado.',
    maxLevel: 5,
    accentColor: '#eab308',
    perLevelLabel: '+30% Raio de Coleta',
  },
};

export const PASSIVE_LIST: PassiveDefinition[] = Object.values(PASSIVES);

export const META_UPGRADES: MetaUpgradeDefinition[] = [
  {
    id: 'might',
    name: 'Poder',
    description: 'Aumenta permanentemente o dano de todas as armas.',
    maxLevel: 5,
    baseCost: 80,
    costStep: 90,
    bonusPerLevelLabel: '+8% Dano por nível',
  },
  {
    id: 'vitality',
    name: 'Vitalidade',
    description: 'Aumenta a vida máxima inicial em todas as partidas.',
    maxLevel: 5,
    baseCost: 70,
    costStep: 80,
    bonusPerLevelLabel: '+20 HP Máx. por nível',
  },
  {
    id: 'agility',
    name: 'Agilidade',
    description: 'Aumenta a velocidade base de deslocamento na arena.',
    maxLevel: 5,
    baseCost: 75,
    costStep: 85,
    bonusPerLevelLabel: '+6% Velocidade por nível',
  },
  {
    id: 'wisdom',
    name: 'Sabedoria',
    description: 'Aumenta a experiência ganha ao coletar gemas.',
    maxLevel: 5,
    baseCost: 85,
    costStep: 95,
    bonusPerLevelLabel: '+10% XP por nível',
  },
  {
    id: 'attraction',
    name: 'Atração',
    description: 'Expande o raio magnético para recolher gemas e ouro.',
    maxLevel: 5,
    baseCost: 65,
    costStep: 75,
    bonusPerLevelLabel: '+22% Coleta por nível',
  },
  {
    id: 'greed',
    name: 'Cobiça',
    description: 'Aumenta a quantidade de ouro obtido em moedas, baús e vitórias.',
    maxLevel: 5,
    baseCost: 90,
    costStep: 100,
    bonusPerLevelLabel: '+15% Ouro por nível',
  },
  {
    id: 'revival',
    name: 'Segunda Chance',
    description: 'Ressuscita o herói com 60% da vida e explode monstros próximos ao cair.',
    maxLevel: 2,
    baseCost: 350,
    costStep: 450,
    bonusPerLevelLabel: '+1 Ressurreição por partida',
  },
];

export function getMetaUpgradeCost(
  def: MetaUpgradeDefinition,
  currentLevel: number
): number {
  return def.baseCost + currentLevel * def.costStep;
}

export function getTotalInvestedInUpgrades(
  upgrades: Record<MetaUpgradeId, number>
): number {
  let total = 0;
  for (const def of META_UPGRADES) {
    const lvl = upgrades[def.id] || 0;
    for (let i = 0; i < lvl; i++) {
      total += getMetaUpgradeCost(def, i);
    }
  }
  return total;
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
