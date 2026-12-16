import { useMemo, useState } from 'react';
import { Award, Check, Coins, Lock } from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENTS,
} from '../game/achievements';
import { formatTime } from '../game/data';
import type { AchievementCategory, SaveProfile } from '../game/types';
import { GothicCornerScroll, GothicPanel } from './GothicOrnament';

interface AchievementsModalProps {
  profile: SaveProfile;
  onClose: () => void;
}

export function AchievementsModal({
  profile,
  onClose,
}: AchievementsModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'todas' | AchievementCategory
  >('todas');

  const unlockedSet = useMemo(
    () => new Set(profile.unlockedAchievements),
    [profile.unlockedAchievements]
  );

  const unlockedCount = unlockedSet.size;
  const totalCount = ACHIEVEMENTS.length;
  const globalPercent = Math.round((unlockedCount / Math.max(1, totalCount)) * 100);

  const filtered = useMemo(() => {
    const base =
      selectedCategory === 'todas'
        ? ACHIEVEMENTS
        : ACHIEVEMENTS.filter((a) => a.category === selectedCategory);
    return base;
  }, [selectedCategory]);

  const formatMetric = (value: number, unit?: string) => {
    if (unit === 's') return formatTime(value);
    return value.toLocaleString('pt-BR');
  };

  return (
    <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/86 p-3 backdrop-blur-sm sm:p-5">
      <GothicPanel
        title="Conquistas"
        subtitle={`${unlockedCount} de ${totalCount} concluídas (${globalPercent}%)`}
        onClose={onClose}
        closeLabel="Fechar conquistas"
      >
        {/* Global Progress Bar + Category Filter Bar */}
        <div className="space-y-3 border-b border-[#b8893c]/25 px-4 py-3 sm:px-6">
          <div className="gothic-bar-track h-2.5 w-full overflow-hidden rounded-[2px]">
            <div
              className="h-full bg-gradient-to-r from-[#8c5e1c] via-[#c99b49] to-[#ebd08a] transition-[width] duration-300"
              style={{ width: `${globalPercent}%` }}
            />
          </div>

          <div className="crypt-scroll flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {ACHIEVEMENT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`min-h-[38px] rounded-[3px] border px-3 py-1 text-base transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#e5be6e] bg-[#360d18] text-[#f6e0a8]'
                      : 'border-[#705121]/60 bg-[#150b21] text-[#c7b38b] hover:border-[#b8893c] hover:text-[#f2e8d5]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable 50 Achievements Grid */}
        <div className="crypt-scroll grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto p-3.5 sm:gap-3 sm:p-5 md:grid-cols-2">
          {filtered.map((ach) => {
            const isUnlocked = unlockedSet.has(ach.id);
            const rawVal = ach.getValue(profile);
            const clampedVal = Math.min(ach.target, rawVal);
            const pct = isUnlocked
              ? 100
              : Math.min(100, Math.round((clampedVal / Math.max(1, ach.target)) * 100));

            return (
              <div
                key={ach.id}
                className={`relative flex flex-col justify-between rounded-[3px] p-3.5 ${
                  isUnlocked ? 'gothic-burgundy-card' : 'gothic-velvet-card'
                }`}
              >
                <GothicCornerScroll position="tl" size={10} />
                <GothicCornerScroll position="br" size={10} />

                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${
                      isUnlocked
                        ? 'border-[#e5be6e] bg-[#2a170a] text-[#f2d692]'
                        : 'border-[#6e4e1c]/70 bg-[#100818] text-[#8a7554]'
                    }`}
                  >
                    {isUnlocked ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className={`text-xl leading-tight ${
                          isUnlocked ? 'text-[#f6e0a8]' : 'text-[#f2e8d5]'
                        }`}
                      >
                        {ach.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 font-mono-tabular text-sm whitespace-nowrap shrink-0 ${
                          isUnlocked ? 'text-[#a3d977]' : 'text-[#d6a752]'
                        }`}
                      >
                        {isUnlocked ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Concluída</span>
                          </>
                        ) : (
                          <>
                            <Coins className="h-3.5 w-3.5" />
                            <span>+{ach.rewardGold}</span>
                          </>
                        )}
                      </span>
                    </div>

                    <p className="mt-1 text-sm leading-snug text-[#d4c4a8]">
                      {ach.description}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 flex items-center gap-2.5">
                  <div className="gothic-bar-track h-1.5 flex-1 overflow-hidden rounded-[2px]">
                    <div
                      className={`h-full transition-[width] duration-200 ${
                        isUnlocked
                          ? 'bg-gradient-to-r from-[#b8893c] to-[#f2d692]'
                          : 'bg-[#9b702b]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono-tabular text-xs text-[#c7b38b] whitespace-nowrap">
                    {formatMetric(isUnlocked ? ach.target : clampedVal, ach.unit)}{' '}
                    / {formatMetric(ach.target, ach.unit)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </GothicPanel>
    </div>
  );
}
