import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils/cn';
import './LazyImage.scss';

export interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  /** Optional WebP source rendered via <picture> for modern browsers. */
  webpSrc?: string;
  width?: number;
  height?: number;
  /** CSS aspect-ratio (e.g. "16 / 9") used to reserve space and prevent CLS. */
  aspectRatio?: string;
  /** Skip lazy loading for above-the-fold images. */
  eager?: boolean;
  placeholderColor?: string;
}

/**
 * Image with native lazy loading, IntersectionObserver-gated fetch, a skeleton
 * placeholder, WebP <picture> support, and reserved space to prevent layout
 * shift (CLS). Checklist items: #3 lazy-load, #4 WebP, #10 no layout shift.
 */
export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  webpSrc,
  width,
  height,
  aspectRatio,
  eager = false,
  placeholderColor,
  className,
  style,
  ...rest
}) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const [inView, setInView] = useState(eager);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (eager || inView) return;
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      // No observer available: load on next tick to avoid a synchronous
      // setState during the effect (cascading renders).
      queueMicrotask(() => setInView(true));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [eager, inView]);

  const ratio = aspectRatio ?? (width && height ? `${width} / ${height}` : undefined);

  const boxStyle: React.CSSProperties = {
    ...(ratio ? { aspectRatio: ratio } : {}),
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
    ...(placeholderColor ? { background: placeholderColor } : {}),
    ...style,
  };

  const imgClass = cn('f1-lazy-image__img', loaded && 'is-loaded');

  return (
    <div ref={ref} className={cn('f1-lazy-image', className)} style={boxStyle}>
      {!loaded && !errored && <div className="f1-lazy-image__skeleton animate-pulse" aria-hidden />}
      {errored ? (
        <div className="f1-lazy-image__error" role="img" aria-label={alt}>
          image unavailable
        </div>
      ) : inView ? (
        webpSrc ? (
          <picture>
            <source srcSet={webpSrc} type="image/webp" />
            <img
              src={src}
              alt={alt}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              onLoad={() => setLoaded(true)}
              onError={() => setErrored(true)}
              className={imgClass}
              {...rest}
            />
          </picture>
        ) : (
          <img
            src={src}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setErrored(true)}
            className={imgClass}
            {...rest}
          />
        )
      ) : null}
    </div>
  );
};
