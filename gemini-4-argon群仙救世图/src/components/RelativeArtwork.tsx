import React from 'react';
import { resolveRelativeImage } from '../data/inlinedAssets';

interface RelativeArtworkProps {
  relPath: string; // e.g. "./images/earth-taishan.jpg"
  alt: string;
  className?: string;
  eager?: boolean;
}

export const RelativeArtwork: React.FC<RelativeArtworkProps> = ({
  relPath,
  alt,
  className = '',
  eager = false
}) => {
  const src = resolveRelativeImage(relPath);
  return (
    <img
      src={src}
      data-relative-path={relPath}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      className={className}
    />
  );
};
