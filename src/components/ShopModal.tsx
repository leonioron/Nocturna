import { Coins, RotateCcw } from 'lucide-react';
import {
  getMetaUpgradeCost,
  getTotalInvestedInUpgrades,
  META_UPGRADES,
} from '../game/data';
import type { MetaUpgradeId, SaveProfile } from '../game/types';
import {
  GothicButton,
  GothicCornerScroll,
  GothicPanel,
} from './GothicOrnament';

interface ShopModalProps {
  profile: SaveProfile;
  onBuyUpgrade: (id: MetaUpgradeId) => void;
  onRefundAll: () => void;
  onClose: () => void;
}

export function ShopModal({
  profile,
  onBuyUpgrade,
  onRefundAll,
  onClose,
}: ShopModalProps) {
  const totalInvested = getTotalInvestedInUpgrades(profile.upgrades);

  return (
    <div className="safe-pt safe-pb safe-px fixed inset-0 z-30 flex items-center justify-center bg-[#07040b]/86 p-3 backdrop-blur-sm sm:p-5">
      <GothicPanel
        title="Melhorias"
        subtitle="Fortaleça todos os seus caçadores permanentemente"
        onClose={onClose}
        closeLabel="Fechar loja de melhorias"
      >
        {/* Subheader: Gold Balance + Refund */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#b8893c]/25 px-4 py-2.5 sm:px-6">
          <div className="gothic-velvet-card flex items-center gap-2 rounded-[3px] px-3.5 py-1 font-mono-tabular text-xl text-[#e5be6e] whitespace-nowrap shrink-0">
            <Coins className="h-4 w-4 text-[#d6a752]" />
            <span>{profile.gold} Ouro</span>
          </div>

          {totalInvested > 0 && (
            <GothicButton
              compact
              variant="burgundy"
              onClick={onRefundAll}
              className="text-base whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4 text-[#d6a752]" />
              <span>Reembolsar ({totalInvested})</span>
            </GothicButton>
          )}
        </div>

        {/* Upgrades Grid */}
        <div className="crypt-scroll grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-3.5 sm:gap-4 sm:p-5 md:grid-cols-2">
          {META_UPGRADES.map((def) => {
            const level = profile.upgrades[def.id] || 0;
            const isMax = level >= def.maxLevel;
            const cost = getMetaUpgradeCost(def, level);
            const canAfford = profile.gold >= cost;

            return (
              <div
                key={def.id}
                className="gothic-velvet-card relative flex flex-col justify-between rounded-[3px] p-4"
              >
                <GothicCornerScroll position="tl" size={12} />
                <GothicCornerScroll position="br" size={12} />

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-2xl leading-tight text-[#f2e8d5]">
                      {def.name}
                    </h3>
                    <span className="font-mono-tabular text-base text-[#d6a752]">
                      Nv. {level}/{def.maxLevel}
                    </span>
                  </div>

                  {/* Antique-gold level pips */}
                  <div className="mt-2.5 flex gap-1.5">
                    {Array.from({ length: def.maxLevel }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-2 flex-1 rounded-[1px] border ${
                          i < level
                            ? 'border-[#e5be6e] bg-[#b8893c]'
                            : 'border-[#5a421f]/50 bg-[#1a0f26]'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="mt-2.5 text-sm leading-snug text-[#d4c4a8]">
                    {def.description}
                  </p>
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#b8893c]/25 pt-3">
                  <span className="text-base text-[#e8d9bc]">
                    {def.bonusPerLevelLabel}
                  </span>

                  {isMax ? (
                    <span className="font-mono-tabular text-lg text-[#a3d977]">
                      Máximo
                    </span>
                  ) : (
                    <GothicButton
                      compact
                      variant="antique-gold"
                      disabled={!canAfford}
                      onClick={() => onBuyUpgrade(def.id)}
                      className="text-lg whitespace-nowrap shrink-0"
                    >
                      <Coins className="h-4 w-4" />
                      <span className="font-mono-tabular">{cost}</span>
                    </GothicButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </GothicPanel>
    </div>
  );
}
