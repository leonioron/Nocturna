import { useEffect } from 'react';
import { Coins, Crown, Play, RotateCcw, Skull, Sparkles } from 'lucide-react';
import { formatTime, HERO_MAP, WEAPONS } from '../game/data';
import { getSpriteAtlas } from '../game/sprites';
import type {
  ChestRewardData,
  HudSnapshot,
  RunSummary,
  UpgradeChoice,
} from '../game/types';
import {
  GothicButton,
  GothicCornerScroll,
  GothicPanel,
} from './GothicOrnament';

/* ============================================================================
   LEVEL UP MODAL (3 Upgrade Cards + Keyboard 1/2/3 Shortcuts + Touch Friendly)
   ============================================================================ */
interface LevelUpOverlayProps {
  level: number;
  choices: UpgradeChoice[];
  onPick: (choice: UpgradeChoice) => void;
}

export function LevelUpOverlay({
  level,
  choices,
  onPick,
}: LevelUpOverlayProps) {
  const atlas = getSpriteAtlas();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1' && choices[0]) onPick(choices[0]);
      if (e.key === '2' && choices[1]) onPick(choices[1]);
      if (e.key === '3' && choices[2]) onPick(choices[2]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choices, onPick]);

  return (
    <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/85 p-3 backdrop-blur-xs sm:p-4">
      <GothicPanel
        title={`Nível ${level}`}
        subtitle="Escolha sua Melhoria"
        maxWidthClass="max-w-3xl"
      >
        <div className="crypt-scroll overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {choices.map((choice, idx) => (
              <button
                key={`${choice.kind}-${choice.id}`}
                type="button"
                onClick={() => onPick(choice)}
                className={`group relative flex flex-row items-center justify-between gap-3 rounded-[3px] p-3.5 text-left transition-all active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a752] md:flex-col md:items-stretch md:p-4 ${
                  choice.isEvolution
                    ? 'gothic-burgundy-card hover:border-[#f0cf84]'
                    : 'gothic-velvet-card hover:border-[#dfb25f]'
                }`}
              >
                <GothicCornerScroll position="tl" size={12} />
                <GothicCornerScroll position="br" size={12} />

                <div className="flex min-w-0 flex-1 items-start gap-3 md:flex-col md:gap-0">
                  <div className="flex shrink-0 items-start justify-between gap-2 md:w-full">
                    <img
                      src={atlas.icons[choice.iconKey]}
                      alt={choice.title}
                      className="pixelated h-12 w-12 rounded-[2px] border border-[#b8893c] bg-[#0c0612] p-1.5"
                    />
                    <span className="font-mono-tabular hidden text-base text-[#9c845d] group-hover:text-[#f2d692] md:inline">
                      [{idx + 1}]
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 md:mt-3">
                    <div
                      className={`text-sm ${
                        choice.isEvolution
                          ? 'text-[#f2d692]'
                          : choice.isNew
                          ? 'text-[#7db4f0]'
                          : 'text-[#c7b38b]'
                      }`}
                    >
                      {choice.subtitle}
                    </div>
                    <h3 className="mt-0.5 text-xl leading-tight text-[#f2e8d5]">
                      {choice.title}
                    </h3>
                    <p className="mt-1 text-sm leading-snug text-[#d4c4a8] md:mt-2">
                      {choice.description}
                    </p>
                  </div>
                </div>

                <div className="hidden border-t border-[#b8893c]/25 pt-2.5 text-base text-[#e5be6e] md:mt-4 md:block">
                  {choice.isEvolution ? 'Evoluir Arma' : 'Selecionar'}
                </div>
              </button>
            ))}
          </div>
        </div>
      </GothicPanel>
    </div>
  );
}

/* ============================================================================
   TREASURE CHEST REWARD MODAL
   ============================================================================ */
interface ChestOverlayProps {
  reward: ChestRewardData;
  onContinue: () => void;
}

export function ChestOverlay({ reward, onContinue }: ChestOverlayProps) {
  const atlas = getSpriteAtlas();

  return (
    <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/85 p-3 backdrop-blur-xs sm:p-4">
      <GothicPanel
        title="Tesouro"
        subtitle={`+${reward.goldEarned} Ouro Coletado`}
        maxWidthClass="max-w-md"
      >
        <div className="crypt-scroll overflow-y-auto p-5 text-center sm:p-6">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#b8893c] bg-[#1a0e29] shadow-[inset_0_0_0_3px_rgba(18,9,27,0.9)]">
            <Sparkles className="h-7 w-7 text-[#e5be6e]" />
          </div>

          {reward.upgrades.length > 0 && (
            <div className="mt-4 space-y-2.5 text-left">
              {reward.upgrades.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-3 rounded-[3px] p-3 ${
                    item.isEvolution
                      ? 'gothic-burgundy-card'
                      : 'gothic-velvet-card'
                  }`}
                >
                  <img
                    src={atlas.icons[item.iconKey]}
                    alt={item.title}
                    className="pixelated h-10 w-10 shrink-0 rounded-[2px] border border-[#b8893c] bg-[#0c0612] p-1"
                  />
                  <div className="min-w-0">
                    <div className="text-lg leading-tight text-[#f2e8d5]">
                      {item.title}
                    </div>
                    <div
                      className={`text-sm ${
                        item.isEvolution ? 'text-[#f2d692]' : 'text-[#c7b38b]'
                      }`}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <GothicButton
            variant="antique-gold"
            onClick={onContinue}
            className="mt-5 w-full text-2xl whitespace-nowrap"
          >
            Recolher e Continuar
          </GothicButton>
        </div>
      </GothicPanel>
    </div>
  );
}

/* ============================================================================
   PAUSE MODAL
   ============================================================================ */
interface PauseOverlayProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onAbandon: () => void;
}

export function PauseOverlay({
  hud,
  onResume,
  onRestart,
  onAbandon,
}: PauseOverlayProps) {
  const atlas = getSpriteAtlas();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        onResume();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onResume]);

  return (
    <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/84 p-3 backdrop-blur-xs sm:p-4">
      <GothicPanel
        title="Pausado"
        subtitle={`${formatTime(hud.elapsedSeconds)} · Nível ${hud.level} · ${hud.kills} abates`}
        maxWidthClass="max-w-md"
      >
        <div className="crypt-scroll overflow-y-auto p-5 sm:p-6">
          {/* Equipped weapons breakdown */}
          <div className="space-y-2">
            <div className="text-base text-[#d6a752]">Arsenal Atual</div>
            <div className="divide-y divide-[#b8893c]/20 rounded-[3px] border border-[#8a6427]/60 bg-[#100818]/90">
              {hud.weapons.map((w) => {
                const def = WEAPONS[w.id];
                return (
                  <div
                    key={w.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-base"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <img
                        src={atlas.icons[w.id]}
                        alt={def.name}
                        className="pixelated h-7 w-7 shrink-0 rounded-[2px] border border-[#8a6427] bg-[#0c0612] p-0.5"
                      />
                      <span className="truncate text-[#f2e8d5]">
                        {w.evolved ? def.evolvedName : def.name}
                      </span>
                      <span className="font-mono-tabular shrink-0 text-sm text-[#c7b38b]">
                        {w.evolved ? '★' : `Nv.${w.level}`}
                      </span>
                    </div>
                    <span className="font-mono-tabular shrink-0 text-[#e5be6e]">
                      {w.totalDamage.toLocaleString('pt-BR')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <GothicButton
              variant="velvet"
              onClick={onResume}
              className="w-full text-2xl whitespace-nowrap"
            >
              <Play className="h-5 w-5 fill-current text-[#d6a752]" />
              <span>Continuar</span>
            </GothicButton>

            <GothicButton
              variant="antique-gold"
              compact
              onClick={onRestart}
              className="w-full text-xl whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reiniciar Partida</span>
            </GothicButton>

            <GothicButton
              variant="burgundy"
              compact
              onClick={onAbandon}
              className="w-full text-lg whitespace-nowrap"
            >
              Encerrar e Salvar Ouro
            </GothicButton>
          </div>
        </div>
      </GothicPanel>
    </div>
  );
}

/* ============================================================================
   VICTORY CHOICE MODAL (5:00 Boss Defeated -> Finish or Endless Mode)
   ============================================================================ */
interface VictoryChoiceOverlayProps {
  onFinishVictory: () => void;
  onContinueEndless: () => void;
}

export function VictoryChoiceOverlay({
  onFinishVictory,
  onContinueEndless,
}: VictoryChoiceOverlayProps) {
  return (
    <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/86 p-3 backdrop-blur-xs sm:p-4">
      <GothicPanel
        title="Vitória"
        subtitle="Lorde Nosferatu foi derrotado"
        maxWidthClass="max-w-lg"
      >
        <div className="crypt-scroll overflow-y-auto p-5 text-center sm:p-7">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#b8893c] bg-[#1a0e29]">
            <Crown className="h-7 w-7 text-[#e5be6e]" />
          </div>
          <p className="text-base leading-snug text-[#d4c4a8] sm:text-lg">
            Você sobreviveu à noite na cripta. Deseja encerrar com bônus de ouro
            ou testar seu arsenal na Noite Sem Fim?
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <GothicButton
              variant="antique-gold"
              onClick={onFinishVictory}
              className="flex-1 text-xl whitespace-nowrap"
            >
              Encerrar com Vitória
            </GothicButton>
            <GothicButton
              variant="burgundy"
              onClick={onContinueEndless}
              className="flex-1 text-xl whitespace-nowrap"
            >
              Noite Sem Fim
            </GothicButton>
          </div>
        </div>
      </GothicPanel>
    </div>
  );
}

/* ============================================================================
   GAME OVER / RUN SUMMARY MODAL
   ============================================================================ */
interface GameOverOverlayProps {
  summary: RunSummary;
  totalProfileGold: number;
  onPlayAgain: () => void;
  onOpenShop: () => void;
  onBackToMenu: () => void;
}

export function GameOverOverlay({
  summary,
  totalProfileGold,
  onPlayAgain,
  onOpenShop,
  onBackToMenu,
}: GameOverOverlayProps) {
  const atlas = getSpriteAtlas();
  const hero = HERO_MAP[summary.heroId];

  return (
    <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/88 p-3 backdrop-blur-sm sm:p-4">
      <GothicPanel
        title={summary.victory ? 'Vitória na Cripta' : 'Fim de Partida'}
        subtitle={`${hero.name} · ${
          summary.mode === 'ENDLESS' ? 'Noite Sem Fim' : 'Exterminar Demônios'
        }`}
        maxWidthClass="max-w-xl"
      >
        <div className="crypt-scroll space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#b8893c] bg-[#1a0e29]">
              {summary.victory ? (
                <Crown className="h-6 w-6 text-[#e5be6e]" />
              ) : (
                <Skull className="h-6 w-6 text-[#c24152]" />
              )}
            </div>
          </div>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="gothic-velvet-card rounded-[3px] p-3 text-center">
              <div className="text-sm text-[#c7b38b]">Tempo</div>
              <div className="font-mono-tabular mt-0.5 text-2xl text-[#f2e8d5]">
                {formatTime(summary.elapsedSeconds)}
              </div>
              {summary.isNewBestTime && (
                <div className="text-xs text-[#e5be6e]">Novo Recorde</div>
              )}
            </div>

            <div className="gothic-velvet-card rounded-[3px] p-3 text-center">
              <div className="text-sm text-[#c7b38b]">Abates</div>
              <div className="font-mono-tabular mt-0.5 text-2xl text-[#f2e8d5]">
                {summary.kills.toLocaleString('pt-BR')}
              </div>
              {summary.isNewBestKills && (
                <div className="text-xs text-[#e5be6e]">Novo Recorde</div>
              )}
            </div>

            <div className="gothic-velvet-card rounded-[3px] p-3 text-center">
              <div className="text-sm text-[#c7b38b]">Nível</div>
              <div className="font-mono-tabular mt-0.5 text-2xl text-[#7db4f0]">
                {summary.levelReached}
              </div>
            </div>

            <div className="gothic-velvet-card rounded-[3px] p-3 text-center">
              <div className="text-sm text-[#c7b38b]">Ouro Ganho</div>
              <div className="font-mono-tabular mt-0.5 text-2xl text-[#e5be6e]">
                +{summary.goldEarned}
              </div>
              {summary.victoryBonusGold > 0 && (
                <div className="text-xs text-[#d4c4a8]">
                  +{summary.victoryBonusGold} bônus
                </div>
              )}
            </div>
          </div>

          {/* Weapon Damage Table */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2 text-base text-[#c7b38b]">
              <span>Dano das Armas</span>
              <span className="font-mono-tabular text-[#e5be6e]">
                Saldo: {totalProfileGold} Ouro
              </span>
            </div>
            <div className="divide-y divide-[#b8893c]/20 rounded-[3px] border border-[#8a6427]/65 bg-[#100818]/90">
              {[...summary.weapons]
                .sort((a, b) => b.totalDamage - a.totalDamage)
                .map((w) => {
                  const def = WEAPONS[w.id];
                  return (
                    <div
                      key={w.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-base"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <img
                          src={atlas.icons[w.id]}
                          alt={def.name}
                          className="pixelated h-7 w-7 shrink-0 rounded-[2px] border border-[#8a6427] bg-[#0c0612] p-0.5"
                        />
                        <span className="truncate text-[#f2e8d5]">
                          {w.evolved ? def.evolvedName : def.name}
                        </span>
                        <span className="font-mono-tabular shrink-0 text-sm text-[#c7b38b]">
                          {w.evolved ? '★' : `Nv.${w.level}`}
                        </span>
                      </div>
                      <span className="font-mono-tabular shrink-0 text-[#e5be6e]">
                        {w.totalDamage.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-[#b8893c]/30 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <GothicButton
            compact
            variant="velvet"
            onClick={onBackToMenu}
            className="text-xl whitespace-nowrap shrink-0"
          >
            Menu
          </GothicButton>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
            <GothicButton
              compact
              variant="antique-gold"
              onClick={onOpenShop}
              className="text-xl whitespace-nowrap shrink-0"
            >
              <Coins className="h-4 w-4" />
              <span>Melhorias</span>
            </GothicButton>
            <GothicButton
              compact
              variant="burgundy"
              onClick={onPlayAgain}
              className="text-xl whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4 text-[#d6a752]" />
              <span>Jogar</span>
            </GothicButton>
          </div>
        </div>
      </GothicPanel>
    </div>
  );
}
