import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface LightboxImage {
  src: string;
  alt: string;
  plateNo: string;
  caption: string;
}

interface LightboxModalProps {
  image: LightboxImage | null;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({ image, onClose }) => {
  useEffect(() => {
    if (!image) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0E0C0A]/92 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`放大查验档案原片：${image.plateNo}`}
      onClick={onClose}
    >
      <div
        className="relative max-w-5xl w-full bg-[#1C1714] border border-[#5A4835] p-3 sm:p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-[#3D3329]">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="font-mono text-[12px] font-semibold text-brass-bright tracking-[0.12em]">
              {image.plateNo}
            </span>
            <span className="text-[#5A4835]">|</span>
            <span className="font-serif text-[13.5px] text-[#E7DCC6] truncate">
              {image.caption}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭原片预览"
            className="w-8 h-8 shrink-0 border border-[#5A4835] bg-[#26201B] text-[#FAF6ED] hover:bg-vermilion hover:border-vermilion flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-center bg-[#120F0D] max-h-[76vh] overflow-hidden">
          <img
            src={image.src}
            alt={image.alt}
            className="max-h-[74vh] w-auto max-w-full object-contain block"
          />
        </div>
      </div>
    </div>
  );
};
