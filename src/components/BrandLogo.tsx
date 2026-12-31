import Image from 'next/image';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  subtitle?: string;
}

export default function BrandLogo({
  variant = 'light',
  compact = false,
  subtitle = 'Shipping Containers',
}: BrandLogoProps) {
  const isDarkSurface = variant === 'dark';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-3 shrink-0 group">
      <span
        className={`relative shrink-0 overflow-hidden border transition-colors ${
          compact ? 'w-9 h-9' : 'w-9 h-9 sm:w-11 sm:h-11'
        } ${
          isDarkSurface
            ? 'border-[#C89D6C]/45 bg-[#141C18] group-hover:border-[#C89D6C]'
            : 'border-[#141C18]/20 bg-[#141C18] group-hover:border-[#A67C52]'
        }`}
      >
        <Image
          src="/images/boxmate-emblem.jpg"
          alt="Box Mate Shipping Containers emblem"
          fill
          sizes="48px"
          referrerPolicy="no-referrer"
          className="object-cover scale-110"
        />
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-semibold uppercase tracking-[0.12em] whitespace-nowrap transition-colors ${
            compact ? 'text-xl' : 'text-lg sm:text-2xl'
          } ${
            isDarkSurface
              ? 'text-white group-hover:text-[#D7B184]'
              : 'text-[#141C18] group-hover:text-[#A67C52]'
          }`}
        >
          Box Mate
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[9px] font-sans font-semibold uppercase tracking-[0.26em] whitespace-nowrap hidden sm:block ${
              isDarkSurface ? 'text-[#C89D6C]' : 'text-[#8C6843]'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
