import React, { useState } from 'react';
import { getImageUrl } from '../../utils/imageUrl.js';

interface BrandLogoProps {
  logoUrl?: string | null;
  title?: string;
  subtitle?: string;
  variant?: 'full' | 'icon';
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Renders the official MASTER DESK brand logo without distortion,
 * falling back to the crisp vector emblem when no custom logo is uploaded.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoUrl,
  title = 'MASTER DESK',
  subtitle = 'SCHOOL MANAGEMENT SYSTEM',
  variant = 'full',
  theme = 'light',
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const titleSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
  };

  const subSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-[11px]',
  };

  const showCustomImage = Boolean(logoUrl) && !imgFailed;

  const iconNode = showCustomImage ? (
    <img
      src={getImageUrl(logoUrl)}
      alt={title}
      onError={() => setImgFailed(true)}
      className={`${iconSizes[size]} rounded-xl object-contain bg-white p-0.5 border border-[#0B4F7A]/20 shadow-sm shrink-0`}
    />
  ) : (
    <img
      src="/favicon.svg"
      alt="MASTER DESK Emblem"
      className={`${iconSizes[size]} rounded-xl object-contain shrink-0 shadow-sm`}
    />
  );

  if (variant === 'icon') {
    return <div className={`inline-flex items-center shrink-0 ${className}`}>{iconNode}</div>;
  }

  return (
    <div className={`inline-flex items-center gap-3 min-w-0 ${className}`}>
      {iconNode}
      <div className="min-w-0 leading-tight">
        <div
          className={`font-extrabold tracking-tight truncate ${titleSizes[size]} ${
            theme === 'dark' ? 'text-white' : 'text-[#07365B]'
          }`}
        >
          {title.toUpperCase() === 'MASTER DESK' ? (
            <>
              MASTER <span className="text-[#F58220]">DESK</span>
            </>
          ) : (
            title
          )}
        </div>
        <div
          className={`font-bold uppercase tracking-[0.14em] truncate ${subSizes[size]} ${
            theme === 'dark' ? 'text-[#FF9B38]' : 'text-[#0B4F7A]'
          }`}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
};
