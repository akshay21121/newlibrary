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

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoUrl,
  title = 'MASTER DESK',
  subtitle = 'MANAGEMENT PORTAL',
  variant = 'full',
  theme = 'light',
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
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
      className={`${iconSizes[size]} rounded-xl object-contain bg-white p-0.5 border border-slate-200 shadow-sm shrink-0`}
    />
  ) : (
    <img
      src="/favicon.svg"
      alt="MASTER DESK"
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
            theme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}
        >
          {title.toUpperCase() === 'MASTER DESK' ? (
            <>
              MASTER <span className={theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}>DESK</span>
            </>
          ) : (
            title
          )}
        </div>
        <div
          className={`font-semibold uppercase tracking-[0.14em] truncate ${subSizes[size]} ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
};
