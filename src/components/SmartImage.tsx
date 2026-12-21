import { useState } from 'react';
import { Package } from 'lucide-react';
import { safeExternalUrl } from '../data/defaults.ts';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  fallbackLabel?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  fallbackLabel,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = safeExternalUrl(src);

  if (!safeSrc || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-gradient-to-br from-[#F5F6F8] to-[#E6EBF2] flex flex-col items-center justify-center gap-2 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-8 h-8 text-[#102B50]/45" aria-hidden="true" />
        <span className="text-xs font-medium text-[#526074] max-w-[20ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#F5F6F8]`}>
      <img
        src={safeSrc}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    </div>
  );
}
