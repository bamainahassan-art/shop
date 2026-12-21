interface BrandMarkProps {
  inverted?: boolean;
  compact?: boolean;
}

export function BrandMark({ inverted = false, compact = false }: BrandMarkProps) {
  const textColor = inverted ? 'text-white' : 'text-[#102B50]';
  const strokeMain = inverted ? '#FFFFFF' : '#102B50';
  const accent = '#D4AF37';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="4"
          stroke={accent}
          strokeWidth="1.5"
          fill={inverted ? 'rgba(212,175,55,0.10)' : '#102B50'}
        />
        <path
          d="M18 7L27 25H23.2L18 14.3L12.8 25H9L18 7Z"
          fill={inverted ? '#FFFFFF' : '#FFFFFF'}
        />
        <rect x="11" y="25.5" width="14" height="2" rx="1" fill={accent} />
        <path
          d="M15.2 21.2H20.8"
          stroke={inverted ? strokeMain : accent}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className={`font-display text-lg font-semibold tracking-tight ${textColor}`}>
        {compact ? 'Ahlul Bait' : 'Ahlul Bait Shopping Complex'}
      </span>
    </span>
  );
}
