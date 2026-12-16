import type { EnemyType, HeroId } from './types';

export interface SpriteVariant {
  normal: HTMLCanvasElement;
  flipped: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  flashFlipped: HTMLCanvasElement;
  width: number;
  height: number;
}

export interface SpriteAtlas {
  heroes: Record<HeroId, [SpriteVariant, SpriteVariant]>;
  enemies: Record<EnemyType, [SpriteVariant, SpriteVariant]>;
  pickups: {
    gemBlue: HTMLCanvasElement;
    gemGreen: HTMLCanvasElement;
    gemRed: HTMLCanvasElement;
    gemGold: HTMLCanvasElement;
    coin: HTMLCanvasElement;
    chicken: HTMLCanvasElement;
    magnet: HTMLCanvasElement;
    chest: HTMLCanvasElement;
  };
  props: {
    candelabra0: HTMLCanvasElement;
    candelabra1: HTMLCanvasElement;
    gravestone0: HTMLCanvasElement;
    gravestone1: HTMLCanvasElement;
    cross: HTMLCanvasElement;
  };
  icons: Record<string, string>; // Data URLs for crisp pixel art HUD & cards
}

function renderMatrix(
  grid: string[],
  palette: Record<string, string>,
  scale: number,
  options?: { flipX?: boolean; solidWhite?: boolean }
): HTMLCanvasElement {
  const rows = grid.length;
  const cols = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = cols * scale;
  canvas.height = rows * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < rows; y++) {
    const row = grid[y];
    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = options?.solidWhite ? '#ffffff' : palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawX = options?.flipX ? cols - 1 - x : x;
      ctx.fillRect(drawX * scale, y * scale, scale, scale);
    }
  }
  return canvas;
}

function buildVariant(
  grid: string[],
  palette: Record<string, string>,
  scale: number
): SpriteVariant {
  const normal = renderMatrix(grid, palette, scale);
  const flipped = renderMatrix(grid, palette, scale, { flipX: true });
  const flash = renderMatrix(grid, palette, scale, { solidWhite: true });
  const flashFlipped = renderMatrix(grid, palette, scale, {
    flipX: true,
    solidWhite: true,
  });
  return {
    normal,
    flipped,
    flash,
    flashFlipped,
    width: normal.width,
    height: normal.height,
  };
}

// ============================================================================
// HERO PIXEL MATRICES (12x14 -> 36x42 at scale 3)
// ============================================================================
const HERO_FRAME_A = [
  '....oooo....',
  '...oHHHHo...',
  '...oHSSHoo..',
  '...oSESSHo..',
  '...ooCCoo...',
  '..oAACCCAo..',
  '..oAAABAAo..',
  '.oSAAABAAo..',
  '..ooAABoo...',
  '...oBBBBoo..',
  '...oBB.BBo..',
  '..oKKo.oKKo.',
  '..ooo...ooo.',
  '............',
];

const HERO_FRAME_B = [
  '............',
  '....oooo....',
  '...oHHHHo...',
  '...oHSSHoo..',
  '...oSESSHo..',
  '...ooCCoo...',
  '..oAACCCAo..',
  '.oSAAABAAo..',
  '..oAAABAAo..',
  '...ooABoo...',
  '...oBBoBBo..',
  '...oKK.KKo..',
  '...ooo.ooo..',
  '............',
];

const HERO_PALETTES: Record<HeroId, Record<string, string>> = {
  aldric: {
    o: '#0b0d14',
    H: '#3a261c',
    S: '#e2b89b',
    E: '#111827',
    C: '#dc2626', // crimson scarf
    A: '#3f495c', // dark leather coat
    B: '#262d3d',
    K: '#5c3a24',
  },
  selene: {
    o: '#0b0d14',
    H: '#cbd5e1', // silver hair
    S: '#ebd0c0',
    E: '#1e3a8a',
    C: '#38bdf8', // arcane rune collar
    A: '#1e3a6d', // midnight blue cloak
    B: '#15284c',
    K: '#334155',
  },
  kael: {
    o: '#090b10',
    H: '#272d3a', // charcoal hood
    S: '#d8b49c',
    E: '#f8fafc',
    C: '#475569',
    A: '#1e2430', // rogue vest
    B: '#12161f',
    K: '#64748b',
  },
  veronica: {
    o: '#0b0d14',
    H: '#4a2e1f',
    S: '#e9c3aa',
    E: '#1e293b',
    C: '#eab308', // gold cross trim
    A: '#232838', // obsidian vestments
    B: '#161a26',
    K: '#ca8a04',
  },
};

// ============================================================================
// MONSTER PIXEL MATRICES
// ============================================================================

// Bat (12x8 -> 24x16 at scale 2)
const BAT_A = [
  '.oo......oo.',
  'oPPoo..ooPPo',
  'oPPPPooPPPPo',
  '.ooPRRRRPoo.',
  '..oPPRRPPo..',
  '...oPPPPo...',
  '....oooo....',
  '............',
];

const BAT_B = [
  '............',
  '...oo..oo...',
  '..oPPooPPo..',
  '.oPPRRRRPpo.',
  'oPPPPPPPPPPo',
  'oPPooPPooPPo',
  '.oo..oo..oo.',
  '............',
];

const BAT_PAL = {
  o: '#090a10',
  P: '#4c356e',
  p: '#3b2857',
  R: '#ef4444',
};

// Skeleton (12x14 -> 30x35 at scale 2.5? Use integer scale 2.5? No! Integer scale 2 or 3! Use scale 2 on 14x15 or scale 2.5 -> let's keep strict integer scale 2 or 3!)
// 12x13 at scale 2 = 24x26 (tight, crisp horde density!)
const SKEL_A = [
  '...oooooo...',
  '..oBBBBBBoo.',
  '..oBoBBoBBo.',
  '..oBBBBBBoo.',
  '...oBoBoBo..',
  '..ooBBBBoo..',
  '.oBoBBBBoo..',
  '..o.oBBo.o..',
  '....oBBo....',
  '...oBo.Bo...',
  '..oBo...Bo..',
  '..oo.....oo.',
  '............',
];

const SKEL_B = [
  '............',
  '...oooooo...',
  '..oBBBBBBoo.',
  '..oBoBBoBBo.',
  '..oBBBBBBoo.',
  '...oBoBoBo..',
  '..ooBBBBoo..',
  '..ooBBBBoo..',
  '....oBBo....',
  '...oBoBo....',
  '...oB.Bo....',
  '...oo.oo....',
  '............',
];

const SKEL_PAL = {
  o: '#0c0e16',
  B: '#d8d4c8',
};

// Zombie (12x14 -> 24x28 at scale 2)
const ZOMBIE_A = [
  '...oooooo...',
  '..oGGGGGGoo.',
  '..oGRGGRGoo.',
  '..oGGGGGGoo.',
  '..ooTTTToo..',
  '.oGGTTTTGGo.',
  '.oGGTTTTGGo.',
  '..ooTTTToo..',
  '...oPPPPo...',
  '...oPP.PPo..',
  '..oPP...PPo.',
  '..ooo...ooo.',
  '............',
];

const ZOMBIE_B = [
  '............',
  '...oooooo...',
  '..oGGGGGGoo.',
  '..oGRGGRGoo.',
  '..oGGGGGGoo.',
  '..ooTTTToo..',
  '.oGGTTTTGGo.',
  '..oGTTTTGo..',
  '...oPPPPo...',
  '...oPPoPPo..',
  '...oPP.PPo..',
  '...ooo.ooo..',
  '............',
];

const ZOMBIE_PAL = {
  o: '#0a0d12',
  G: '#6b8e5a',
  R: '#dc2626',
  T: '#4a3d36',
  P: '#2c3345',
};

// Ghost (12x13 -> 24x26 at scale 2)
const GHOST_A = [
  '...oooooo...',
  '..oCCCCCCo..',
  '.oCCCCCCCCo.',
  '.oCCoCCoCCo.',
  '.oCCCCCCCCo.',
  '.oCCCSSCCCo.',
  '.oCCCCCCCCo.',
  '.oCCCSSCCCo.',
  '.oCCCCCCCCo.',
  '.oCC.CC.CCo.',
  '..oo.oo.oo..',
  '............',
];

const GHOST_B = [
  '............',
  '...oooooo...',
  '..oCCCCCCo..',
  '.oCCCCCCCCo.',
  '.oCCoCCoCCo.',
  '.oCCCCCCCCo.',
  '.oCCCSSCCCo.',
  '.oCCCCCCCCo.',
  '.oCCCCCCCCo.',
  '..oC.CC.Co..',
  '..oC.oo.Co..',
  '...o....o...',
];

const GHOST_PAL = {
  o: '#13263d',
  C: '#9bd8f0',
  S: '#d9f2fc',
};

// Gargoyle (14x14 -> 42x42 at scale 3)
const GARGOYLE_A = [
  '.oo........oo.',
  'oSSo..oo..oSSo',
  'oSSSooSSooSSSo',
  '.oSSSRSSRSSSo.',
  '..oSSSSSSSSo..',
  '.oSSSSSSSSSSo.',
  '.oSSDDDDDDSSo.',
  '..oDDDDDDDDoo.',
  '...oDDDDDDo...',
  '..oDDDoDDDo...',
  '..oDD...DDo...',
  '.oSSo...oSSo..',
  '.ooo.....ooo..',
  '..............',
];

const GARGOYLE_B = [
  '..............',
  '.oo...oo...oo.',
  'oSSoooSSoooSSo',
  'oSSSSRSSRSSSSo',
  '.ooSSSSSSSSoo.',
  '..oSSSSSSSSo..',
  '.oSSDDDDDDSSo.',
  '..oDDDDDDDDo..',
  '...oDDDDDDo...',
  '...oDDooDDo...',
  '...oDD..DDo...',
  '...oSS..SSo...',
  '...ooo..ooo...',
  '..............',
];

const GARGOYLE_PAL = {
  o: '#0b0d14',
  S: '#6c768a',
  D: '#4a5264',
  R: '#f59e0b',
};

// Vampire Knight Elite (14x15 -> 42x45 at scale 3)
const VAMPIRE_A = [
  '....oGooGo....',
  '...oGGGGGGoo..',
  '...oPPRRPPo...',
  '...oPPPPPPo...',
  '..ooRRRRRRoo..',
  '.oRRAAAAAAARo.',
  'oRRRAAKKAAARRo',
  'oRRRAAAAAAARRo',
  'oRR.oAAAAo.RRo',
  '.oo.oAAAAo.oo.',
  '....oAA.AAo...',
  '...oAA...AAo..',
  '...oRR...RRo..',
  '...ooo...ooo..',
  '..............',
];

const VAMPIRE_B = [
  '..............',
  '....oGooGo....',
  '...oGGGGGGoo..',
  '...oPPRRPPo...',
  '...oPPPPPPo...',
  '..ooRRRRRRoo..',
  '.oRRAAAAAAARo.',
  'oRRRAAKKAAARRo',
  '.oRRAAAAAAARo.',
  '..oo.oAAo.oo..',
  '....oAAoAAo...',
  '....oAA.AAo...',
  '....oRR.RRo...',
  '....ooo.ooo...',
  '..............',
];

const VAMPIRE_PAL = {
  o: '#08090e',
  G: '#eab308',
  P: '#d8d8e6',
  R: '#b91c1c',
  A: '#2a3042',
  K: '#ef4444',
};

// Lorde Nosferatu Final Boss (18x18 -> 72x72 at scale 4)
const NOSFERATU_A = [
  '......oG..Go......',
  '.....oGGoGGo......',
  '.....oGGGGGo......',
  '.oo..oPPPPPoo..oo.',
  'oRRooPRRPRRPooRRRo',
  'oRRRRoPPPPPPoRRRRo',
  'oRRRRRoRRRRoRRRRRo',
  '.oRRRRAAAAAAARRRRo',
  '.oRRRAAKGGKAAARRo.',
  '..oRRAAAAAAAAARo..',
  '..oRRAAAkkAAAARo..',
  '...ooAAAAAAAAoo...',
  '....oAAAAAAAAo....',
  '....oAAAooAAAo....',
  '...oAAA....AAAo...',
  '...oRR......RRo...',
  '...ooo......ooo...',
  '..................',
];

const NOSFERATU_B = [
  '..................',
  '......oG..Go......',
  '.....oGGoGGo......',
  '.....oGGGGGo......',
  '...oooPPPPooo.....',
  '..oRRPRRPRRPRRo...',
  '.oRRRRPPPPPRRRRo..',
  'oRRRRRoRRRRoRRRRo.',
  'oRRRRRAAAAAARRRRRo',
  '.oRRRAAKGGKAAARRo.',
  '..oRRAAAAAAAAARo..',
  '...ooAAAkkAAAoo...',
  '....oAAAAAAAAo....',
  '....oAAAooAAAo....',
  '....oAAA..AAAo....',
  '....oRR....RRo....',
  '....ooo....ooo....',
  '..................',
];

const NOSFERATU_PAL = {
  o: '#06070c',
  G: '#facc15',
  P: '#e2e4f0',
  R: '#991b1b',
  A: '#1d2130',
  K: '#ef4444',
  k: '#dc2626',
};

// ============================================================================
// PICKUPS, PROPS & ICONS
// ============================================================================

const GEM_GRID = [
  '..oo..',
  '.oLLo.',
  'oLMLLo',
  'oMMMMo',
  '.oDDo.',
  '..oo..',
];

const COIN_GRID = [
  '..oooo..',
  '.oGLLGo.',
  'oGLGGLGo',
  'oGLGGLGo',
  '.oGDDGo.',
  '..oooo..',
];

const CHICKEN_GRID = [
  '....oooo..',
  '...oMMMMo.',
  '..oMMLLMMo',
  '..oMMMMMMo',
  '.oBBoMMoo.',
  'oBBo.oo...',
  '.oo.......',
];

const MAGNET_GRID = [
  '.oo....oo.',
  'oRRo..oBBo',
  'oRRo..oBBo',
  'oSSo..oSSo',
  '.oSSooSSo.',
  '..oSSSSo..',
  '...oooo...',
];

const CHEST_GRID = [
  '.oooooooooo.',
  'oGGGGGGGGGGoo',
  'oGWWGLLGWWGo',
  'oGGGGGGGGGGoo',
  'oGWWGLLGWWGo',
  'oGWWWWWWWWGo',
  '.oooooooooo.',
];

const CANDELABRA_0 = [
  '..o..o..o..',
  '.oYo.oYo.oYo',
  '.oOo.oOo.oOo',
  '..oGoGoGo..',
  '...oGGGo...',
  '....oGo....',
  '....oGo....',
  '...oGGGo...',
  '..oGGGGGo..',
  '..ooooooo..',
];

const CANDELABRA_1 = [
  '.o...o...o.',
  '.oOo.oYo.oOo',
  '.oYo.oOo.oYo',
  '..oGoGoGo..',
  '...oGGGo...',
  '....oGo....',
  '....oGo....',
  '...oGGGo...',
  '..oGGGGGo..',
  '..ooooooo..',
];

const GRAVESTONE_0 = [
  '...oooooo...',
  '..oLLLLLLo..',
  '.oLSSSSSSLo.',
  '.oSSDDDDSSo.',
  '.oSSSSSSSSo.',
  '.oSSDDDDSSo.',
  '.oSSSSSSSSo.',
  'oDDDDDDDDDDo',
  'oooooooooooo',
];

const GRAVESTONE_1 = [
  '....oooo....',
  '...oLLLLo...',
  '..oLSSSSLo..',
  '..oSDDDSSo..',
  '.oLSSSSSSLo.',
  '.oSSSDDDSSo.',
  'oDDDDDDDDDDo',
  'oooooooooooo',
];

const CROSS_PROP = [
  '....oooo....',
  '....oLLo....',
  '.ooooSSoooo.',
  '.oLLSSSSLLo.',
  '.ooooSSoooo.',
  '....oSSo....',
  '....oSSo....',
  '...oDDDDoo..',
  '..oDDDDDDo..',
  '..oooooooo..',
];

// 10x10 Pixel Art Icons for Weapons & Passives
const ICON_MATRICES: Record<
  string,
  { grid: string[]; pal: Record<string, string> }
> = {
  whip: {
    grid: [
      '.....oooo.',
      '....oRRRRo',
      '...oRRo.oR',
      '..oRRo..oo',
      '..oRRo....',
      '...oRRo...',
      '..oGGo....',
      '.oGGo.....',
      'oGGo......',
      'ooo.......',
    ],
    pal: { o: '#0b0d14', R: '#ef4444', G: '#eab308' },
  },
  daggers: {
    grid: [
      '.......ooo',
      '......oLLo',
      '.....oLSSo',
      '....oLSSo.',
      '...oLSSo..',
      '..oGGoo...',
      '.oGGo.....',
      'oKoo......',
      'oo........',
      '..........',
    ],
    pal: { o: '#0b0d14', L: '#f8fafc', S: '#94a3b8', G: '#eab308', K: '#475569' },
  },
  grimoire: {
    grid: [
      '..ooooooo.',
      '.oBBBBBBBo',
      '.oBCCCCBBo',
      '.oBCBBCBBo',
      '.oBCCCCBBo',
      '.oBBBBBBBo',
      '.oBPPPPBBo',
      '.oBBBBBBBo',
      '..ooooooo.',
      '..........',
    ],
    pal: { o: '#0b0d14', B: '#1e3a8a', C: '#38bdf8', P: '#e2e8f0' },
  },
  garlic: {
    grid: [
      '....oo....',
      '...oGGo...',
      '..ooWWoo..',
      '.oWWWWWWo.',
      'oWWLWWLWWo',
      'oWWLWWLWWo',
      'oWWWWWWWWo',
      '.oWWDDWWo.',
      '..oooooo..',
      '..........',
    ],
    pal: { o: '#0b0d14', G: '#65a30d', W: '#fef3c7', L: '#ffffff', D: '#d97706' },
  },
  lightning: {
    grid: [
      '.....oooo.',
      '....oYYYo.',
      '...oYYYo..',
      '..oYYYYoo.',
      '.oYYYYYYo.',
      '....oYYYo.',
      '...oYYYo..',
      '..oRRRo...',
      '.oRRo.....',
      '.ooo......',
    ],
    pal: { o: '#0b0d14', Y: '#fde047', R: '#f43f5e' },
  },
  holy_water: {
    grid: [
      '....oo....',
      '...oGGo...',
      '....oo....',
      '...oSSo...',
      '..oSBBSo..',
      '.oSBBBBSo.',
      '.oSBLBBSo.',
      '.oSBBBBSo.',
      '..oooooo..',
      '..........',
    ],
    pal: { o: '#0b0d14', G: '#eab308', S: '#cbd5e1', B: '#3b82f6', L: '#bae6fd' },
  },
  whetstone: {
    grid: [
      '..........',
      '....ooooo.',
      '...oLLLLLo',
      '..oLSSSSSo',
      '.oLSSDDSSo',
      'oLSSDDSSo.',
      'oDDDDDDo..',
      '.oooooo...',
      '..........',
      '..........',
    ],
    pal: { o: '#0b0d14', L: '#fdba74', S: '#f97316', D: '#9a3412' },
  },
  hourglass: {
    grid: [
      '.oooooooo.',
      '.oGGGGGGoo',
      '..oCCCCoo.',
      '...oCCoo..',
      '....oo....',
      '...oCCoo..',
      '..oCCCCoo.',
      '.oGGGGGGoo',
      '.oooooooo.',
      '..........',
    ],
    pal: { o: '#0b0d14', G: '#eab308', C: '#38bdf8' },
  },
  crystal_lens: {
    grid: [
      '...oooo...',
      '..oPPPGo..',
      '.oPPLPPGo.',
      '.oPPPPPGoo',
      '..oPPPGo..',
      '...ooooGo.',
      '......oGGo',
      '.......oGo',
      '........oo',
      '..........',
    ],
    pal: { o: '#0b0d14', P: '#c084fc', L: '#f3e8ff', G: '#eab308' },
  },
  iron_heart: {
    grid: [
      '..........',
      '.ooo..ooo.',
      'oRRRooRRRo',
      'oRLRRRRRRo',
      'oRRRRRRRRo',
      '.oRRRRRRo.',
      '..oRRRRo..',
      '...oRRo...',
      '....oo....',
      '..........',
    ],
    pal: { o: '#0b0d14', R: '#dc2626', L: '#fca5a5' },
  },
  boots: {
    grid: [
      '....oooo..',
      '....oSSo..',
      '....oSSo..',
      '...oSSSo..',
      '..oSSSSo..',
      '.oSSSSSSo.',
      'oDDDDDDDo.',
      'ooooooooo.',
      '..........',
      '..........',
    ],
    pal: { o: '#0b0d14', S: '#94a3b8', D: '#475569' },
  },
  soul_magnet: {
    grid: [
      '.oo....oo.',
      'oRRo..oBBo',
      'oRRo..oBBo',
      'oRRo..oBBo',
      'oSSo..oSSo',
      '.oSSooSSo.',
      '..oSSSSo..',
      '...oooo...',
      '..........',
      '..........',
    ],
    pal: { o: '#0b0d14', R: '#ef4444', B: '#3b82f6', S: '#cbd5e1' },
  },
  gold_heal: {
    grid: [
      '..oooooo..',
      '.oGGLLGGo.',
      'oGGLGGLGGo',
      'oGGLGGLGGo',
      'oGGDDDDGGo',
      '.oGGGGGGoo',
      '..oooooo..',
      '..........',
      '..........',
      '..........',
    ],
    pal: { o: '#0b0d14', G: '#eab308', L: '#fef08a', D: '#a16207' },
  },
};

let cachedAtlas: SpriteAtlas | null = null;

export function getSpriteAtlas(): SpriteAtlas {
  if (cachedAtlas) return cachedAtlas;

  const heroes: Record<HeroId, [SpriteVariant, SpriteVariant]> = {
    aldric: [
      buildVariant(HERO_FRAME_A, HERO_PALETTES.aldric, 3),
      buildVariant(HERO_FRAME_B, HERO_PALETTES.aldric, 3),
    ],
    selene: [
      buildVariant(HERO_FRAME_A, HERO_PALETTES.selene, 3),
      buildVariant(HERO_FRAME_B, HERO_PALETTES.selene, 3),
    ],
    kael: [
      buildVariant(HERO_FRAME_A, HERO_PALETTES.kael, 3),
      buildVariant(HERO_FRAME_B, HERO_PALETTES.kael, 3),
    ],
    veronica: [
      buildVariant(HERO_FRAME_A, HERO_PALETTES.veronica, 3),
      buildVariant(HERO_FRAME_B, HERO_PALETTES.veronica, 3),
    ],
  };

  const enemies: Record<EnemyType, [SpriteVariant, SpriteVariant]> = {
    bat: [
      buildVariant(BAT_A, BAT_PAL, 2),
      buildVariant(BAT_B, BAT_PAL, 2),
    ],
    skeleton: [
      buildVariant(SKEL_A, SKEL_PAL, 2),
      buildVariant(SKEL_B, SKEL_PAL, 2),
    ],
    zombie: [
      buildVariant(ZOMBIE_A, ZOMBIE_PAL, 2),
      buildVariant(ZOMBIE_B, ZOMBIE_PAL, 2),
    ],
    ghost: [
      buildVariant(GHOST_A, GHOST_PAL, 2),
      buildVariant(GHOST_B, GHOST_PAL, 2),
    ],
    gargoyle: [
      buildVariant(GARGOYLE_A, GARGOYLE_PAL, 3),
      buildVariant(GARGOYLE_B, GARGOYLE_PAL, 3),
    ],
    vampire_knight: [
      buildVariant(VAMPIRE_A, VAMPIRE_PAL, 3),
      buildVariant(VAMPIRE_B, VAMPIRE_PAL, 3),
    ],
    nosferatu: [
      buildVariant(NOSFERATU_A, NOSFERATU_PAL, 4),
      buildVariant(NOSFERATU_B, NOSFERATU_PAL, 4),
    ],
  };

  const pickups = {
    gemBlue: renderMatrix(
      GEM_GRID,
      { o: '#09111f', L: '#bae6fd', M: '#38bdf8', D: '#0284c7' },
      2
    ),
    gemGreen: renderMatrix(
      GEM_GRID,
      { o: '#081c14', L: '#bbf7d0', M: '#22c55e', D: '#15803d' },
      2
    ),
    gemRed: renderMatrix(
      GEM_GRID,
      { o: '#1f0909', L: '#fecaca', M: '#ef4444', D: '#b91c1c' },
      2
    ),
    gemGold: renderMatrix(
      GEM_GRID,
      { o: '#1c1506', L: '#fef08a', M: '#eab308', D: '#a16207' },
      3
    ),
    coin: renderMatrix(
      COIN_GRID,
      { o: '#1a1204', G: '#eab308', L: '#fef08a', D: '#a16207' },
      2
    ),
    chicken: renderMatrix(
      CHICKEN_GRID,
      { o: '#140c06', M: '#c26d35', L: '#e59a5c', B: '#f1ede6' },
      2
    ),
    magnet: renderMatrix(
      MAGNET_GRID,
      { o: '#0b0d14', R: '#ef4444', B: '#3b82f6', S: '#cbd5e1' },
      2
    ),
    chest: renderMatrix(
      CHEST_GRID,
      { o: '#120b05', G: '#eab308', L: '#fef08a', W: '#78350f' },
      3
    ),
  };

  const props = {
    candelabra0: renderMatrix(
      CANDELABRA_0,
      { o: '#0b0d14', Y: '#fde047', O: '#f97316', G: '#ca8a04' },
      3
    ),
    candelabra1: renderMatrix(
      CANDELABRA_1,
      { o: '#0b0d14', Y: '#fde047', O: '#f97316', G: '#ca8a04' },
      3
    ),
    gravestone0: renderMatrix(
      GRAVESTONE_0,
      { o: '#0b0d14', L: '#64748b', S: '#475569', D: '#334155' },
      3
    ),
    gravestone1: renderMatrix(
      GRAVESTONE_1,
      { o: '#0b0d14', L: '#64748b', S: '#475569', D: '#334155' },
      3
    ),
    cross: renderMatrix(
      CROSS_PROP,
      { o: '#0b0d14', L: '#7c889e', S: '#4e586e', D: '#333b4d' },
      3
    ),
  };

  const icons: Record<string, string> = {};
  for (const [key, def] of Object.entries(ICON_MATRICES)) {
    const c = renderMatrix(def.grid, def.pal, 4);
    icons[key] = c.toDataURL();
  }

  cachedAtlas = { heroes, enemies, pickups, props, icons };
  return cachedAtlas;
}
