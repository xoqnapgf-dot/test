import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface LightboxImage {
  src: string;
  alt: string;
  plateNo: string;
  caption: string;
}

interface ImageLightboxProps {
  image: LightboxImage | null;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({ image, onClose }) => {
  useEffect(() => {
    if (!image) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-60 bg-[#0B0A09]/94 flex flex-col items-center justify-center p-4 sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={image.plateNo}
    >
      <div
        className="relative max-w-5xl w-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between gap-3 mb-3 text-[#F2EBD9]">
          <span className="font-mono-code text-xs sm:text-sm font-bold text-[#E6B93D]">
            {image.plateNo}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#F2EBD9]/40 text-xs font-mono-code hover:border-[#E6B93D]"
          >
            <X className="w-4 h-4" />
            <span>关闭 (ESC)</span>
          </button>
        </div>

        <div className="border-2 border-[#F2EBD9]/35 bg-[#12100E] w-full overflow-hidden">
          <img
            src={image.src}
            alt={image.alt}
            className="w-full max-h-[76vh] object-contain mx-auto block"
          />
        </div>

        <p className="mt-3 text-xs sm:text-sm text-[#D6CBB4] text-center max-w-2xl">
          {image.caption}
        </p>
      </div>
    </div>
  );
};
