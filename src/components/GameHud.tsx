import { Coins, Pause, Skull, Volume2, VolumeX } from 'lucide-react';
import { formatTime, PASSIVES, WEAPONS } from '../game/data';
import { getSpriteAtlas } from '../game/sprites';
import type { HudSnapshot } from '../game/types';
import { GothicCornerScroll } from './GothicOrnament';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
}

export function GameHud({
  hud,
  muted,
  onPause,
  onToggleMute,
}: GameHudProps) {
  const atlas = getSpriteAtlas();
  const xpPercent = Math.min(
    100,
    Math.max(0, (hud.xp / Math.max(1, hud.xpToNext)) * 100)
  );
  const hpPercent = Math.min(
    100,
    Math.max(0, (hud.hp / Math.max(1, hud.maxHp)) * 100)
  );

  return (
    <div className="safe-pt safe-px pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col">
      {/* Full-Width Top XP Progress Bar */}
      <div className="relative h-2 w-full border-b border-[#8a6427]/60 bg-[#0d0614]/95 md:h-2.5">
        <div
          className="gothic-xp-fill h-full transition-[width] duration-150 ease-out"
          style={{ width: `${xpPercent}%` }}
        />
      </div>

      {/* MOBILE COMPACT HUD (< md) */}
      <div className="flex flex-col gap-1.5 px-2.5 pt-2 md:hidden">
        <div className="flex items-start justify-between gap-2">
          {/* Left: Timer + Level + HP bar */}
          <div className="gothic-velvet-card relative min-w-0 flex-1 rounded-[3px] px-2.5 py-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-mono-tabular text-xl leading-none text-[#f2e8d5]">
                  {formatTime(hud.elapsedSeconds)}
                </span>
                <span className="font-mono-tabular text-sm leading-none text-[#d6a752]">
                  Nv.{hud.level}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono-tabular text-sm leading-none">
                <span className="inline-flex items-center gap-1 text-[#dfd2bc]">
                  <Skull className="h-3.5 w-3.5 text-[#a89477]" />
                  {hud.kills}
                </span>
                <span className="inline-flex items-center gap-1 text-[#e5be6e]">
                  <Coins className="h-3.5 w-3.5" />
                  {hud.goldEarned}
                </span>
              </div>
            </div>

            {/* Paired Baroque HP Bar + Numeric HP + Active Horde Count */}
            <div className="mt-1.5 flex items-center gap-2">
              <div className="gothic-bar-track h-2 flex-1 overflow-hidden rounded-[2px]">
                <div
                  className="gothic-hp-fill h-full transition-[width] duration-150"
                  style={{ width: `${hpPercent}%` }}
                />
              </div>
              <span className="font-mono-tabular text-xs leading-none text-[#e5939c] whitespace-nowrap">
                {hud.hp}/{hud.maxHp}
              </span>
              <span className="font-mono-tabular text-xs leading-none text-[#b6a382] whitespace-nowrap">
                · {hud.activeEnemies}
              </span>
            </div>
          </div>

          {/* Right: 44x44 Baroque Touch Targets for Mute & Pause */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Ativar som' : 'Silenciar som'}
              className="gothic-velvet-card pointer-events-auto relative flex h-11 w-11 items-center justify-center rounded-[3px] active:scale-95"
            >
              <GothicCornerScroll position="tl" size={9} />
              <GothicCornerScroll position="br" size={9} />
              {muted ? (
                <VolumeX className="h-4 w-4 text-[#b84a5a]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#d6a752]" />
              )}
            </button>

            <button
              type="button"
              onClick={onPause}
              aria-label="Pausar jogo"
              className="gothic-velvet-card pointer-events-auto relative flex h-11 w-11 items-center justify-center rounded-[3px] text-[#e5be6e] active:scale-95"
            >
              <GothicCornerScroll position="tl" size={9} />
              <GothicCornerScroll position="br" size={9} />
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact Equipped Weapons & Passives Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {hud.weapons.map((w) => {
              const def = WEAPONS[w.id];
              return (
                <div
                  key={w.id}
                  className={`relative flex h-7 w-7 items-center justify-center rounded-[2px] border bg-[#12091b]/92 ${
                    w.evolved ? 'border-[#e5be6e]' : 'border-[#8a6427]'
                  }`}
                >
                  <img
                    src={atlas.icons[w.id]}
                    alt={def.name}
                    className="pixelated h-5 w-5"
                  />
                  <span className="font-mono-tabular absolute -bottom-1 -right-1 rounded-[2px] border border-[#6e4e1c] bg-[#0e0716] px-0.5 text-xs leading-none text-[#f2e8d5]">
                    {w.evolved ? '★' : w.level}
                  </span>
                </div>
              );
            })}
            {hud.passives.length > 0 && (
              <div className="mx-0.5 h-4 w-px bg-[#8a6427]/50" />
            )}
            {hud.passives.map((p) => {
              const def = PASSIVES[p.id];
              return (
                <div
                  key={p.id}
                  className="relative flex h-6 w-6 items-center justify-center rounded-[2px] border border-[#705121] bg-[#12091b]/88"
                >
                  <img
                    src={atlas.icons[p.id]}
                    alt={def.name}
                    className="pixelated h-4 w-4"
                  />
                  <span className="font-mono-tabular absolute -bottom-1 -right-1 rounded-[2px] bg-[#0e0716] px-0.5 text-[11px] leading-none text-[#d4c4a8]">
                    {p.level}
                  </span>
                </div>
              );
            })}
          </div>

          <span className="font-mono-tabular rounded-[2px] border border-[#8a6427]/60 bg-[#12091b]/85 px-2 py-0.5 text-xs text-[#d4c4a8] whitespace-nowrap">
            {hud.endlessActive
              ? 'Noite Sem Fim'
              : `Chefe ${formatTime(
                  Math.max(0, hud.targetSeconds - hud.elapsedSeconds)
                )}`}
          </span>
        </div>
      </div>

      {/* DESKTOP / TABLET HUD (>= md) */}
      <div className="hidden items-start justify-between gap-4 px-6 py-3 md:flex">
        {/* Left: Equipped Weapons & Passives */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 6 }).map((_, idx) => {
              const w = hud.weapons[idx];
              if (!w) {
                return (
                  <div
                    key={idx}
                    className="h-9 w-9 rounded-[2px] border border-[#6e4e1c]/45 bg-[#12091b]/65"
                  />
                );
              }
              const def = WEAPONS[w.id];
              return (
                <div
                  key={w.id}
                  title={w.evolved ? def.evolvedName : `${def.name} Nv. ${w.level}`}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-[2px] border bg-[#12091b]/92 ${
                    w.evolved ? 'border-[#e5be6e]' : 'border-[#8a6427]'
                  }`}
                >
                  <img
                    src={atlas.icons[w.id]}
                    alt={def.name}
                    className="pixelated h-7 w-7"
                  />
                  <span className="font-mono-tabular absolute -bottom-1.5 -right-1 rounded-[2px] border border-[#6e4e1c] bg-[#0e0716] px-1 text-xs leading-tight text-[#f2e8d5]">
                    {w.evolved ? '★' : w.level}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: 6 }).map((_, idx) => {
              const p = hud.passives[idx];
              if (!p) {
                return (
                  <div
                    key={idx}
                    className="h-7 w-7 rounded-[2px] border border-[#6e4e1c]/35 bg-[#12091b]/55"
                  />
                );
              }
              const def = PASSIVES[p.id];
              return (
                <div
                  key={p.id}
                  title={`${def.name} Nv. ${p.level}`}
                  className="relative flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#705121] bg-[#12091b]/90"
                >
                  <img
                    src={atlas.icons[p.id]}
                    alt={def.name}
                    className="pixelated h-5 w-5"
                  />
                  <span className="font-mono-tabular absolute -bottom-1 -right-1 rounded-[2px] bg-[#0e0716] px-0.5 text-[11px] leading-tight text-[#d4c4a8]">
                    {p.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center: Tabular Timer & Level */}
        <div className="flex flex-col items-center">
          <div className="gothic-velvet-card relative rounded-[3px] px-5 py-1.5 text-center">
            <GothicCornerScroll position="tl" size={10} />
            <GothicCornerScroll position="tr" size={10} />
            <GothicCornerScroll position="bl" size={10} />
            <GothicCornerScroll position="br" size={10} />
            <div className="font-mono-tabular text-3xl leading-none text-[#f2e8d5]">
              {formatTime(hud.elapsedSeconds)}
            </div>
            <div className="mt-1 flex items-center justify-center gap-2 text-sm text-[#c7b38b]">
              <span className="font-mono-tabular text-[#e5be6e]">
                Nível {hud.level}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {hud.endlessActive
                  ? 'Noite Sem Fim'
                  : `Chefe em ${formatTime(
                      Math.max(0, hud.targetSeconds - hud.elapsedSeconds)
                    )}`}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Metrics + Baroque Mute & Pause */}
        <div className="flex items-start gap-2.5">
          <div className="gothic-velvet-card flex flex-col items-end gap-1 rounded-[3px] px-4 py-2 text-sm">
            <div className="flex items-center gap-2.5 font-mono-tabular">
              <span className="text-[#e5939c]">
                HP {hud.hp}/{hud.maxHp}
              </span>
              <span aria-hidden="true" className="text-[#6e4e1c]">
                ·
              </span>
              <span className="text-[#f2e8d5]">{hud.kills} abates</span>
              <span aria-hidden="true" className="text-[#6e4e1c]">
                ·
              </span>
              <span className="text-[#e5be6e]">{hud.goldEarned} ouro</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#b6a382]">
              <span className="font-mono-tabular">
                {hud.activeEnemies} monstros na arena
              </span>
              {hud.revivalsLeft > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#e5be6e]">
                    {hud.revivalsLeft} ressurreição
                  </span>
                </>
              )}
            </div>
            <div className="gothic-bar-track mt-0.5 h-2 w-full overflow-hidden rounded-[2px]">
              <div
                className="gothic-hp-fill h-full transition-[width] duration-150"
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ativar som' : 'Silenciar som'}
            className="gothic-velvet-card pointer-events-auto relative flex h-12 w-12 items-center justify-center rounded-[3px] transition-all hover:border-[#dfb25f] active:scale-95"
          >
            <GothicCornerScroll position="tl" size={10} />
            <GothicCornerScroll position="br" size={10} />
            {muted ? (
              <VolumeX className="h-5 w-5 text-[#b84a5a]" />
            ) : (
              <Volume2 className="h-5 w-5 text-[#d6a752]" />
            )}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pausar jogo"
            className="gothic-velvet-card pointer-events-auto relative flex h-12 w-12 items-center justify-center rounded-[3px] text-[#e5be6e] transition-all hover:border-[#dfb25f] active:scale-95"
          >
            <GothicCornerScroll position="tl" size={10} />
            <GothicCornerScroll position="br" size={10} />
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Boss Health Bar when Lorde Nosferatu is active */}
      {hud.boss && (
        <div className="mx-auto mt-1.5 w-full max-w-xl px-3 sm:px-4">
          <div className="gothic-burgundy-card rounded-[3px] px-3.5 py-2 sm:px-4">
            <div className="mb-1 flex items-center justify-between text-base sm:text-lg">
              <span className="font-display text-[#f2d692]">
                {hud.boss.name}
              </span>
              <span className="font-mono-tabular text-[#f2e8d5]">
                {hud.boss.hp} / {hud.boss.maxHp} HP
              </span>
            </div>
            <div className="gothic-bar-track h-2.5 w-full overflow-hidden rounded-[2px]">
              <div
                className="gothic-hp-fill h-full transition-[width] duration-150"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100)
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Event / Swarm / Boss Alert Banner */}
      {hud.bannerMessage && (
        <div className="mx-auto mt-2 px-3 sm:mt-3 sm:px-4">
          <div className="gothic-burgundy-card rounded-[3px] px-4 py-1 text-center text-lg text-[#f2d692] sm:px-5 sm:text-xl">
            {hud.bannerMessage}
          </div>
        </div>
      )}
    </div>
  );
}
