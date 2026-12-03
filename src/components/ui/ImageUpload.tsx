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

  const aspectClass = aspect === 'banner'
    ? 'aspect-[3/1]'
    : aspect === 'square'
      ? 'aspect-square max-h-[160px]'
      : 'h-[120px]';

  const previewSrc = localPreview || value;

  return (
    <div className={cn('w-full', className)}>
      {label && <p className="text-[0.88rem] font-medium text-[#c1c7de] mb-2">{label}</p>}
      <div
        className={cn(
          'relative w-full rounded-xl border-2 border-dashed border-[#2a2f45] bg-[#0a0d1a] overflow-hidden',
          'hover:border-astra-purple/50 transition-colors duration-200 cursor-pointer',
          aspectClass,
        )}
        style={maxHeight ? { maxHeight } : undefined}
        onClick={pick}
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        {previewSrc && !imgError ? (
          <img
            key={previewSrc}
            src={previewSrc}
            alt={label || 'Bild'}
            className="absolute inset-0 w-full h-full object-contain bg-[#0a0d1a]"
            onError={() => setImgError(true)}
            draggable={false}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#7d84a8]">
            <Upload className="h-5 w-5" />
            <span className="text-[0.75rem]">Datei auswählen oder hierher ziehen</span>
            {hint && <span className="text-[0.72rem] text-[#99a0c0]">{hint}</span>}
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
