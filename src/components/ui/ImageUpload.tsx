import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ImageUploadProps {
  label?: string;
  value: string | null;
  onChange: (url: string | null, file?: File) => void;
  accept?: string;
  disabled?: boolean;
  className?: string;
  hint?: string;
  aspect?: 'free' | 'banner' | 'square';
  /** Maximum height for the dropzone (useful for square aspect to prevent oversized areas) */
  maxHeight?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  label,
  value,
  onChange,
  accept = 'image/png,image/jpeg,image/webp,image/gif',
  disabled,
  className,
  hint,
  aspect = 'free',
  maxHeight,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [value, localPreview]);

  const pick = useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  const handleFile = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    setLocalPreview(url);
    onChange(null, file);
  }, [onChange]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (disabled) return;
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  }, [disabled, handleFile]);

  // Aspect classes: banner = wide ratio, square = constrained square, free = fixed height
  const aspectClass = aspect === 'banner'
    ? 'aspect-[3/1]'
    : aspect === 'square'
      ? 'aspect-square'
      : '';

  // Default max-heights per aspect to prevent oversized dropzones
  const defaultMaxHeight = aspect === 'square' ? '160px' : aspect === 'free' ? '120px' : undefined;
  const effectiveMaxHeight = maxHeight || defaultMaxHeight;

  // For 'free' aspect without aspect-ratio, use a min-height instead
  const freeStyle = aspect === 'free' ? { minHeight: '100px' } : {};

  const previewSrc = localPreview || value;

  return (
    <div className={cn('w-full', className)}>
      {label && <p className="text-[0.88rem] font-medium text-[#c1c7de] mb-2">{label}</p>}
      <div
        className={cn(
          'relative w-full rounded-xl border-2 border-dashed border-[#2a2f45] bg-[#0a0d1a]',
          'hover:border-astra-purple/50 transition-colors duration-200 cursor-pointer',
          aspectClass,
        )}
        style={{ 
          ...(effectiveMaxHeight ? { maxHeight: effectiveMaxHeight } : {}),
          ...freeStyle,
        }}
        onClick={pick}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        {previewSrc && !imgError ? (
          <img
            key={previewSrc}
            src={previewSrc}
            alt={label || 'Bild'}
            className="w-full h-full object-contain bg-[#0a0d1a]"
            style={aspect !== 'free' ? { position: 'absolute', inset: 0 } : {}}
            onError={() => setImgError(true)}
            draggable={false}
          />
        ) : (
          <div className={cn(
            'flex flex-col items-center justify-center gap-1.5 text-[#7d84a8] p-3',
            aspect !== 'free' ? 'absolute inset-0' : 'w-full h-full min-h-[80px]',
          )}>
            <Upload className="h-5 w-5 shrink-0" />
            <span className="text-[0.75rem] text-center leading-snug">
              Datei auswählen oder hierher ziehen
            </span>
            {hint && <span className="text-[0.68rem] text-[#99a0c0] text-center leading-snug">{hint}</span>}
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
          disabled={disabled}
        />
      </div>
      {value && !localPreview && (
        <div className="mt-2 text-[0.76rem] text-[#9aa1bf] break-all">Aktuell: {value}</div>
      )}
      {(value || localPreview) && (
        <div className="mt-2">
          <button
            type="button"
            className="text-[0.78rem] text-rose-300 hover:text-rose-200"
            onClick={(e) => { e.preventDefault(); setLocalPreview(null); onChange(null); }}
          >Entfernen</button>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
