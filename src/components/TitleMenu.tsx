import { useState } from 'react';
import {
  Award,
  Coins,
  Crown,
  Flame,
  Play,
  Skull,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import { audio } from '../game/audio';
import {
  formatTime,
  HERO_MAP,
  MENU_BACKDROP_URL,
  WEAPONS,
} from '../game/data';
import { getSpriteAtlas } from '../game/sprites';
import type { GameMode, SaveProfile } from '../game/types';
import {
  GothicButton,
  GothicCornerScroll,
  GothicDivider,
  GothicMedallion,
  GothicPanel,
} from './GothicOrnament';

interface TitleMenuProps {
  profile: SaveProfile;
  onStartMode: (mode: GameMode) => void;
  onOpenCharacters: () => void;
  onOpenShop: () => void;
  onOpenAchievements: () => void;
  onToggleMute: () => void;
}

export function TitleMenu({
  profile,
  onStartMode,
  onOpenCharacters,
  onOpenShop,
  onOpenAchievements,
  onToggleMute,
}: TitleMenuProps) {
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [failedPortraits, setFailedPortraits] = useState<
    Record<string, boolean>
  >({});
  const [showRecords, setShowRecords] = useState(false);

  const hero = HERO_MAP[profile.selectedHero];
  const portraitFailed = Boolean(failedPortraits[hero.id]);
  const weapon = WEAPONS[hero.startingWeapon];
  const atlas = getSpriteAtlas();
  const totalUpgradeLevels = Object.values(profile.upgrades).reduce(
    (sum, n) => sum + n,
    0
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0612] text-[#f2e8d5]">
      {/* Fullscreen Gothic Cemetery Pixel-Art Backdrop */}
      {!backdropFailed ? (
        <img
          src={MENU_BACKDROP_URL}
          alt="Cemitério gótico iluminado pela lua cheia"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pixelated pointer-events-none fixed inset-0 h-full w-full object-cover object-center opacity-78"
        />
      ) : (
        <div className="gothic-lattice pointer-events-none fixed inset-0" />
      )}

      {/* Midnight Plum-Obsidian Atmospheric Veil */}
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#11081a]/82 via-[#11081a]/38 to-[#0d0614]/94" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(20,10,32,0.12)_0%,rgba(10,5,16,0.78)_100%)]" />

      {/* Subtle Outer Baroque Frame around Viewport on Larger Screens */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-2.5 hidden rounded-[3px] border border-[#b8893c]/25 sm:block"
      />

      {/* Mobile-Game Scrollable Full-Viewport Shell */}
      <div className="crypt-scroll safe-pt safe-pb safe-px relative z-10 flex h-full w-full flex-col justify-between overflow-y-auto px-4 py-3.5 sm:px-6 sm:py-5">
        {/* Top Floating Mini-HUD: Gold Filigree Plaque (left) + Single Sound Button (right) */}
        <div className="mx-auto flex w-full max-w-md shrink-0 items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenShop}
            aria-label="Abrir loja de melhorias"
            className="gothic-velvet-card relative flex min-h-[44px] items-center gap-2 rounded-[3px] px-4 py-1.5 transition-all hover:border-[#dfb25f] active:scale-95"
          >
            <GothicCornerScroll position="tl" size={10} />
            <GothicCornerScroll position="br" size={10} />
            <Coins className="h-4 w-4 text-[#d6a752]" />
            <span className="font-mono-tabular text-xl leading-none text-[#f2d692]">
              {profile.gold}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={profile.muted ? 'Ativar som' : 'Silenciar som'}
            className="gothic-velvet-card relative flex h-12 w-12 items-center justify-center rounded-[3px] transition-all hover:border-[#dfb25f] active:scale-95"
          >
            <GothicCornerScroll position="tl" size={11} />
            <GothicCornerScroll position="tr" size={11} />
            <GothicCornerScroll position="bl" size={11} />
            <GothicCornerScroll position="br" size={11} />
            {profile.muted ? (
              <VolumeX className="h-5 w-5 text-[#b84a5a]" />
            ) : (
              <Volume2 className="h-5 w-5 text-[#d6a752]" />
            )}
          </button>
        </div>

        {/* Center Baroque Composition: Title Emblem + Framed Hero (no arrows, no overlap) + 2 Mode Buttons */}
        <main className="mx-auto my-auto flex w-full max-w-[348px] flex-col items-center gap-5 py-3 sm:max-w-[388px] sm:gap-6">
          {/* Ornate Burnished Gold Logo */}
          <div className="w-full text-center">
            <h1 className="font-display gothic-gold-title text-6xl leading-none sm:text-7xl">
              Nocturna
            </h1>
            <p className="font-display gothic-subtitle-shadow mt-1 text-2xl text-[#f2e8d5] sm:text-3xl">
              Sobreviventes da Cripta
            </p>
            <GothicDivider className="mt-2" />
          </div>

          {/* Framed Baroque Hunter Portrait with Clean Separated Nameplate Below */}
          <button
            type="button"
            onClick={onOpenCharacters}
            aria-label={`Caçador selecionado: ${hero.name}. Toque para trocar`}
            className="group flex flex-col items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a752]"
          >
            <div className="relative rounded-[4px] border-2 border-[#b8893c] bg-[#100818] p-1.5 shadow-[inset_0_0_0_1px_rgba(214,167,82,0.3),0_12px_28px_rgba(0,0,0,0.82)] transition-all group-hover:border-[#e6be70] group-active:scale-[0.98]">
              <GothicCornerScroll position="tl" size={16} />
              <GothicCornerScroll position="tr" size={16} />
              <GothicCornerScroll position="bl" size={16} />
              <GothicCornerScroll position="br" size={16} />

              <div className="relative h-28 w-28 overflow-hidden border border-[#7c5820] bg-[#0b0612] sm:h-32 sm:w-32">
                {!portraitFailed ? (
                  <img
                    src={hero.portraitUrl}
                    alt={hero.name}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedPortraits((prev) => ({
                        ...prev,
                        [hero.id]: true,
                      }))
                    }
                    className="pixelated h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl text-[#d6a752]">
                    {hero.name[0]}
                  </div>
                )}

                {/* Starting Weapon Mini Crest */}
                <div
                  title={weapon.name}
                  className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#b8893c] bg-[#12091b]/95 p-1 shadow"
                >
                  <img
                    src={atlas.icons[hero.startingWeapon]}
                    alt={weapon.name}
                    className="pixelated h-full w-full"
                  />
                </div>
              </div>
            </div>

            {/* Clean Non-Overlapping Nameplate Card */}
            <div className="gothic-velvet-card relative z-10 flex items-center gap-2 rounded-[3px] px-4 py-1">
              <GothicCornerScroll position="tl" size={9} />
              <GothicCornerScroll position="br" size={9} />
              <span className="text-xl leading-none text-[#f2e8d5]">
                {hero.name}
              </span>
              <span aria-hidden="true" className="text-[#8a6427]">
                ·
              </span>
              <span className="text-sm leading-none text-[#d6a752]">
                {weapon.name}
              </span>
            </div>
          </button>

          {/* Clean 2-Button Stack: Exterminar Demônios + Noite Sem Fim */}
          <div className="flex w-full flex-col gap-3.5 px-1.5">
            <GothicButton
              variant="velvet"
              onClick={() => onStartMode('STANDARD')}
              className="w-full text-2xl sm:text-[26px] whitespace-nowrap"
            >
              <Play className="h-5 w-5 fill-current text-[#d6a752] shrink-0" />
              <span>Exterminar Demônios</span>
            </GothicButton>

            <GothicButton
              variant="burgundy"
              onClick={() => onStartMode('ENDLESS')}
              className="w-full text-2xl sm:text-[26px] whitespace-nowrap"
            >
              <Flame className="h-5 w-5 text-[#d6a752] shrink-0" />
              <span>Noite Sem Fim</span>
            </GothicButton>
          </div>
        </main>

        {/* Bottom Dock: 4 Baroque Medallions (Caçadores, Melhorias, Conquistas, Recordes) */}
        <div className="mx-auto flex w-full max-w-md shrink-0 items-center justify-center gap-4 pt-2 sm:gap-7">
          <GothicMedallion
            label="Caçadores"
            badge={`${profile.unlockedCharacters.length}/4`}
            onClick={onOpenCharacters}
          >
            <Users className="h-6 w-6" />
          </GothicMedallion>

          <GothicMedallion
            label="Melhorias"
            badge={totalUpgradeLevels > 0 ? `${totalUpgradeLevels}` : undefined}
            onClick={onOpenShop}
          >
            <Coins className="h-6 w-6" />
          </GothicMedallion>

          <GothicMedallion
            label="Conquistas"
            badge={`${profile.unlockedAchievements.length}/${ACHIEVEMENTS.length}`}
            onClick={onOpenAchievements}
          >
            <Award className="h-6 w-6" />
          </GothicMedallion>

          <GothicMedallion
            label="Recordes"
            onClick={() => {
              audio.unlock();
              audio.playUiClick();
              setShowRecords(true);
            }}
          >
            <Trophy className="h-6 w-6" />
          </GothicMedallion>
        </div>
      </div>

      {/* Baroque Records Popup Modal */}
      {showRecords && (
        <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/84 p-4 backdrop-blur-xs">
          <GothicPanel
            title="Recordes"
            subtitle="Façanhas na Cripta"
            onClose={() => {
              audio.playUiClick();
              setShowRecords(false);
            }}
            closeLabel="Fechar recordes"
            maxWidthClass="max-w-sm"
          >
            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="gothic-velvet-card rounded-[3px] p-3 text-center">
                  <div className="text-sm text-[#c7b38b]">Melhor Tempo</div>
                  <div className="font-mono-tabular mt-1 text-2xl text-[#f2e8d5]">
                    {formatTime(profile.records.bestTimeSeconds)}
                  </div>
                </div>

                <div className="gothic-velvet-card rounded-[3px] p-3 text-center">
                  <div className="text-sm text-[#c7b38b]">Mais Abates</div>
                  <div className="font-mono-tabular mt-1 flex items-center justify-center gap-1.5 text-2xl text-[#f2e8d5]">
                    <Skull className="h-4 w-4 text-[#c24152]" />
                    <span>{profile.records.bestKills}</span>
                  </div>
                </div>

                <div className="gothic-velvet-card rounded-[3px] p-3 text-center">
                  <div className="text-sm text-[#c7b38b]">Abates Totais</div>
                  <div className="font-mono-tabular mt-1 text-2xl text-[#f2e8d5]">
                    {profile.records.totalKills.toLocaleString('pt-BR')}
                  </div>
                </div>

                <div className="gothic-velvet-card rounded-[3px] p-3 text-center">
                  <div className="text-sm text-[#c7b38b]">Vitórias</div>
                  <div className="font-mono-tabular mt-1 flex items-center justify-center gap-1.5 text-2xl text-[#e5be6e]">
                    <Crown className="h-4 w-4" />
                    <span>{profile.records.bossDefeats}</span>
                  </div>
                </div>
              </div>

              <GothicButton
                variant="velvet"
                compact
                onClick={() => {
                  audio.playUiClick();
                  setShowRecords(false);
                }}
                className="mt-4 w-full text-xl"
              >
                Fechar
              </GothicButton>
            </div>
          </GothicPanel>
        </div>
      )}
    </div>
  );
}
