import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';

/* Delicate baroque antique-gold corner scroll ornament */
export function GothicCornerScroll({
  position,
  size = 18,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  size?: number;
}) {
  const transforms: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
    tl: 'top-1 left-1',
    tr: 'top-1 right-1 -scale-x-100',
    bl: 'bottom-1 left-1 -scale-y-100',
    br: 'bottom-1 right-1 -scale-x-100 -scale-y-100',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${transforms[position]}`}
    >
      <path
        d="M2 16V4C2 2.9 2.9 2 4 2H16"
        stroke="#c59442"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M5 12C5 7.8 7.8 5 12 5"
        stroke="#9b702b"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="5.5" cy="5.5" r="1.4" fill="#e5be6e" />
      <path
        d="M15 2.5C17 2.5 18 4 17 5.3C16.2 6.2 14.8 5.6 15.2 4.6"
        stroke="#c59442"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M2.5 15C2.5 17 4 18 5.3 17C6.2 16.2 5.6 14.8 4.6 15.2"
        stroke="#c59442"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Ornamental antique-gold horizontal divider (Protótipo B emblem accent) */
export function GothicDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex w-full items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 280 22"
        fill="none"
        className="h-5 w-full max-w-[260px]"
      >
        <path
          d="M8 11L40 9.5L116 11L40 12.5L8 11Z"
          fill="url(#goldFadeL)"
        />
        <path
          d="M272 11L240 9.5L164 11L240 12.5L272 11Z"
          fill="url(#goldFadeR)"
        />
        <path
          d="M140 3L146 11L140 19L134 11L140 3Z"
          fill="#d6a752"
          stroke="#6b4b19"
          strokeWidth="1"
        />
        <path
          d="M118 11C124 4.5 131 5 133 9.5M162 11C156 4.5 149 5 147 9.5"
          stroke="#c59442"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M122 12.5C126 16.5 131 16 133.5 13M158 12.5C154 16.5 149 16 146.5 13"
          stroke="#9c712c"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="110" cy="11" r="1.6" fill="#d6a752" />
        <circle cx="170" cy="11" r="1.6" fill="#d6a752" />
        <defs>
          <linearGradient id="goldFadeL" x1="8" y1="11" x2="116" y2="11">
            <stop stopColor="#8a601f" stopOpacity="0.15" />
            <stop offset="1" stopColor="#d6a752" />
          </linearGradient>
          <linearGradient id="goldFadeR" x1="272" y1="11" x2="164" y2="11">
            <stop stopColor="#8a601f" stopOpacity="0.15" />
            <stop offset="1" stopColor="#d6a752" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/* Sleek baroque rectangular button with antique-gold double border & diamond tips */
export type GothicButtonVariant = 'velvet' | 'burgundy' | 'antique-gold';

interface GothicButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GothicButtonVariant;
  compact?: boolean;
  children: ReactNode;
}

export function GothicButton({
  variant = 'velvet',
  compact = false,
  className = '',
  disabled,
  children,
  ...rest
}: GothicButtonProps) {
  const styles: Record<GothicButtonVariant, string> = {
    velvet:
      'bg-gradient-to-b from-[#1a0f28] to-[#11081c] border-[#b8893c] text-[#e7c47a] hover:from-[#241538] hover:to-[#180c26] hover:border-[#dfb25f]',
    burgundy:
      'bg-gradient-to-b from-[#3d0f1d] to-[#260811] border-[#b8893c] text-[#f3ead8] hover:from-[#4f1426] hover:to-[#320a16] hover:border-[#dfb25f]',
    'antique-gold':
      'bg-gradient-to-b from-[#3c2a0f] to-[#231707] border-[#d6a752] text-[#f6e0a8] hover:from-[#4e3714] hover:to-[#2e1f09] hover:border-[#efd085]',
  };

  return (
    <button
      type="button"
      disabled={disabled}
      className={`group relative inline-flex items-center justify-center rounded-[3px] border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a752] ${
        compact ? 'min-h-[44px] px-4 py-1.5' : 'min-h-[54px] px-6 py-2'
      } ${
        disabled
          ? 'cursor-not-allowed border-[#4a3922]/60 bg-[#140d1a]/80 text-[#6e6274]'
          : `${styles[variant]} shadow-[inset_0_0_0_1px_rgba(214,167,82,0.22),0_8px_20px_rgba(0,0,0,0.62)] active:scale-[0.985] active:brightness-90`
      } ${className}`}
      {...rest}
    >
      {/* Inner hairline filigree frame */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[3px] rounded-[2px] border ${
          disabled ? 'border-[#4a3922]/30' : 'border-[#b8893c]/45'
        }`}
      />

      {/* Corner scrolls */}
      {!disabled && (
        <>
          <GothicCornerScroll position="tl" size={compact ? 11 : 14} />
          <GothicCornerScroll position="tr" size={compact ? 11 : 14} />
          <GothicCornerScroll position="bl" size={compact ? 11 : 14} />
          <GothicCornerScroll position="br" size={compact ? 11 : 14} />
        </>
      )}

      {/* Left & Right pointed diamond end-caps */}
      {!compact && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -left-[6px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border ${
              disabled
                ? 'border-[#4a3922]/60 bg-[#140d1a]'
                : 'border-[#c99b49] bg-[#1a0f26]'
            }`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -right-[6px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border ${
              disabled
                ? 'border-[#4a3922]/60 bg-[#140d1a]'
                : 'border-[#c99b49] bg-[#1a0f26]'
            }`}
          />
        </>
      )}

      <span className="relative z-10 inline-flex items-center justify-center gap-2.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
        {children}
      </span>
    </button>
  );
}

/* Baroque footer medallion button (Protótipo B bottom dock) */
interface GothicMedallionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  badge?: string;
  children: ReactNode;
}

export function GothicMedallion({
  label,
  badge,
  className = '',
  children,
  ...rest
}: GothicMedallionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`group flex flex-col items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d6a752] ${className}`}
      {...rest}
    >
      <span className="relative flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-[#b8893c] bg-gradient-to-b from-[#1a0e29] to-[#0e0717] text-[#d6a752] shadow-[inset_0_0_0_3px_rgba(18,9,27,0.95),inset_0_0_0_4px_rgba(184,137,60,0.55),0_8px_18px_rgba(0,0,0,0.72)] transition-all duration-150 group-hover:border-[#e6be70] group-hover:text-[#f2d692] group-active:scale-95">
        {/* Outer ornamental diamond frame accent */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[3px] rounded-2xl border border-[#b8893c]/45"
        />
        <span className="relative z-10">{children}</span>
        {badge && (
          <span className="font-mono-tabular absolute -bottom-1.5 -right-1.5 rounded-sm border border-[#b8893c] bg-[#1b0d26] px-1.5 py-0.5 text-xs leading-none text-[#f2e8d5] shadow">
            {badge}
          </span>
        )}
      </span>
      <span className="gothic-subtitle-shadow text-sm text-[#e6c98a] group-hover:text-[#f6e4b4]">
        {label}
      </span>
    </button>
  );
}

/* Baroque dark-velvet modal container with antique-gold border & corner scrolls */
interface GothicPanelProps {
  title: string;
  subtitle?: string;
  onClose?: () => void;
  closeLabel?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function GothicPanel({
  title,
  subtitle,
  onClose,
  closeLabel = 'Fechar',
  maxWidthClass = 'max-w-4xl',
  children,
}: GothicPanelProps) {
  return (
    <div
      className={`animate-modal-reveal gothic-lattice relative flex max-h-[92dvh] w-full flex-col rounded-[4px] border-2 border-[#b8893c] shadow-[inset_0_0_0_4px_rgba(18,9,27,0.95),inset_0_0_0_5px_rgba(184,137,60,0.4),0_22px_50px_rgba(0,0,0,0.85)] ${maxWidthClass}`}
    >
      <GothicCornerScroll position="tl" size={24} />
      <GothicCornerScroll position="tr" size={24} />
      <GothicCornerScroll position="bl" size={24} />
      <GothicCornerScroll position="br" size={24} />

      {/* Header */}
      <div className="relative flex flex-col items-center border-b border-[#b8893c]/35 px-12 pb-3 pt-4 text-center sm:px-14">
        <h2 className="gothic-gold-title text-3xl leading-none sm:text-4xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-[#d4c4a8] sm:text-base">{subtitle}</p>
        )}
        <GothicDivider className="mt-1.5" />

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-[3px] border border-[#b8893c] bg-gradient-to-b from-[#3b0e1c] to-[#230710] text-[#f2e8d5] shadow-[inset_0_0_0_1px_rgba(214,167,82,0.2)] transition-all hover:border-[#e6be70] hover:brightness-115 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {children}
    </div>
  );
}
