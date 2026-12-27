import React from 'react';
import { nationalityFlag, initials } from '@/utils/flags';
import { cn } from '@/utils/cn';
import './Avatar.scss';

export interface AvatarProps {
  /** Full name used to derive initials when no image is available. */
  name: string;
  /** Optional nationality for the flag overlay. */
  nationality?: string;
  /** Optional real image URL. Falls back to initials + flag when absent. */
  src?: string;
  alt?: string;
  /** Diameter in pixels. */
  size?: number;
  className?: string;
}

/**
 * Avatar that renders a real photo when one is supplied, otherwise falls back
 * to a generated initials badge with the driver/team nationality flag. The
 * Jolpica/Ergast API exposes no photos, so most drivers and teams will use the
 * initials + flag fallback.
 */
export const Avatar: React.FC<AvatarProps> = ({
  name,
  nationality,
  src,
  alt,
  size = 64,
  className,
}) => {
  const fallback = initials(name);
  const flag = nationality ? nationalityFlag(nationality) : '';

  if (src) {
    return (
      <div className={cn('f1-avatar', className)} style={{ width: size, height: size }}>
        <img
          src={src}
          alt={alt || name}
          loading="lazy"
          decoding="async"
          className="f1-avatar__img"
        />
      </div>
    );
  }

  return (
    <div
      className={cn('f1-avatar f1-avatar--fallback', className)}
      style={{ width: size, height: size }}
      aria-label={name}
      role="img"
    >
      <span className="f1-avatar__initials">{fallback}</span>
      {flag && <span className="f1-avatar__flag">{flag}</span>}
    </div>
  );
};
