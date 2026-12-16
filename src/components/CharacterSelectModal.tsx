import { useState } from 'react';
import { Check, Coins, Lock, Play } from 'lucide-react';
import { HEROES, WEAPONS } from '../game/data';
import { getSpriteAtlas } from '../game/sprites';
import type { HeroId, SaveProfile } from '../game/types';
import {
  GothicButton,
  GothicCornerScroll,
  GothicPanel,
} from './GothicOrnament';

interface CharacterSelectModalProps {
  profile: SaveProfile;
  onSelectOrUnlock: (heroId: HeroId) => void;
  onStartGame: () => void;
  onClose: () => void;
}

export function CharacterSelectModal({
  profile,
  onSelectOrUnlock,
  onStartGame,
  onClose,
}: CharacterSelectModalProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const atlas = getSpriteAtlas();
  const selectedHeroName =
    HEROES.find((h) => h.id === profile.selectedHero)?.name ?? 'Caçador';

  return (
    <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/86 p-3 backdrop-blur-sm sm:p-5">
      <GothicPanel
        title="Caçadores"
        subtitle="Escolha seu herói e arma inicial"
        onClose={onClose}
        closeLabel="Fechar seleção de caçadores"
      >
        {/* Gold Subheader Strip */}
        <div className="flex items-center justify-between gap-3 border-b border-[#b8893c]/25 px-4 py-2.5 sm:px-6">
          <span className="text-sm text-[#c7b38b] sm:text-base">
            Desbloqueados: {profile.unlockedCharacters.length} / {HEROES.length}
          </span>
          <div className="gothic-velvet-card flex items-center gap-2 rounded-[3px] px-3 py-1 font-mono-tabular text-lg text-[#e5be6e] whitespace-nowrap shrink-0">
            <Coins className="h-4 w-4 text-[#d6a752]" />
            <span>{profile.gold} Ouro</span>
          </div>
        </div>

        {/* Hero Grid */}
        <div className="crypt-scroll grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-3.5 sm:gap-4 sm:p-5 md:grid-cols-2">
          {HEROES.map((hero) => {
            const isUnlocked = profile.unlockedCharacters.includes(hero.id);
            const isSelected = profile.selectedHero === hero.id;
            const canAfford = profile.gold >= hero.cost;
            const weapon = WEAPONS[hero.startingWeapon];

            return (
              <div
                key={hero.id}
                className={`relative flex flex-col justify-between rounded-[3px] p-4 transition-colors ${
                  isSelected
                    ? 'gothic-burgundy-card'
                    : 'gothic-velvet-card hover:border-[#b8893c]'
                }`}
              >
                <GothicCornerScroll position="tl" size={12} />
                <GothicCornerScroll position="br" size={12} />

                <div className="flex items-start gap-3.5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[2px] border border-[#b8893c] bg-[#0c0612] sm:h-24 sm:w-24">
                    {!failedImages[hero.id] ? (
                      <img
                        src={hero.portraitUrl}
                        alt={hero.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [hero.id]: true,
                          }))
                        }
                        className={`pixelated h-full w-full object-cover ${
                          !isUnlocked ? 'grayscale opacity-65' : ''
                        }`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-3xl text-[#d6a752]">
                        {hero.name[0]}
                      </div>
                    )}
                    {!isUnlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Lock className="h-6 w-6 text-[#d6a752]" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-2xl leading-tight text-[#f2e8d5]">
                        {hero.name}
                      </h3>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-sm text-[#e5be6e] shrink-0">
                          <Check className="h-4 w-4" />
                          <span>Ativo</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#d6a752]">{hero.title}</p>
                    <p className="mt-1.5 text-sm leading-snug text-[#d4c4a8]">
                      {hero.description}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#b8893c]/25 pt-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={atlas.icons[hero.startingWeapon]}
                      alt={weapon.name}
                      className="pixelated h-9 w-9 rounded-[2px] border border-[#8a6427] bg-[#0e0716] p-1"
                    />
                    <div className="text-sm leading-tight">
                      <div className="text-[#f2e8d5]">{weapon.name}</div>
                      <div className="text-[#b6a382]">
                        HP {hero.baseHp} · {hero.bonusText}
                      </div>
                    </div>
                  </div>

                  {isUnlocked ? (
                    <GothicButton
                      compact
                      variant={isSelected ? 'velvet' : 'burgundy'}
                      onClick={() => onSelectOrUnlock(hero.id)}
                      className="text-lg whitespace-nowrap shrink-0"
                    >
                      {isSelected ? 'Equipado' : 'Selecionar'}
                    </GothicButton>
                  ) : (
                    <GothicButton
                      compact
                      variant="antique-gold"
                      disabled={!canAfford}
                      onClick={() => onSelectOrUnlock(hero.id)}
                      className="text-lg whitespace-nowrap shrink-0"
                    >
                      <Coins className="h-4 w-4" />
                      <span className="font-mono-tabular">{hero.cost}</span>
                    </GothicButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-[#b8893c]/30 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:px-6">
          <GothicButton
            compact
            variant="velvet"
            onClick={onClose}
            className="text-xl whitespace-nowrap shrink-0"
          >
            Voltar
          </GothicButton>
          <GothicButton
            compact
            variant="burgundy"
            onClick={onStartGame}
            className="text-xl whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4 fill-current text-[#d6a752]" />
            <span>Jogar com {selectedHeroName}</span>
          </GothicButton>
        </div>
      </GothicPanel>
    </div>
  );
}
