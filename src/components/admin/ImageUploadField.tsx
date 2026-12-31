import { useRef, useState, type DragEvent } from 'react';
import { Check, FolderOpen, Loader2, Trash2, Upload, X } from 'lucide-react';
import {
  buildMediaRef,
  compressImageFile,
  formatBytes,
  isMediaRef,
  resolveMediaSrc,
} from '../../lib/mediaUtils';
import { uploadMediaAsset, type MediaAsset } from '../../lib/portfolioStore';
import { ResilientImage } from '../ResilientImage';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextVal: string) => void;
  media: MediaAsset[];
  onUploaded: (asset: MediaAsset) => void;
  required?: boolean;
  maxDim?: number;
  preserveTransparency?: boolean;
  placeholder?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  media,
  onUploaded,
  required = false,
  maxDim = 1280,
  preserveTransparency = false,
  placeholder = 'https://... or /assets/habib/...',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const resolvedPreview = resolveMediaSrc(value);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setStatus(null);
    try {
      const compressed = await compressImageFile(file, { maxDim, preserveTransparency });
      const saved = await uploadMediaAsset(compressed);
      onUploaded(saved);
      onChange(buildMediaRef(saved.id));
      setStatus({
        kind: 'ok',
        text: `Uploaded · ${formatBytes(saved.sizeBytes)} · ${saved.width}×${saved.height}`,
      });
    } catch (err) {
      setStatus({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Image upload failed.',
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs font-semibold text-slate-300">{label}</label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex flex-col gap-3 rounded-2xl border border-dashed p-3 transition-colors sm:flex-row sm:items-center ${
          dragOver
            ? 'border-cyan-400 bg-cyan-500/10'
            : 'border-white/20 bg-[#040915]/80 hover:border-cyan-400/45'
        }`}
      >
        {/* Preview Thumbnail */}
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#02050e]">
          {resolvedPreview ? (
            <ResilientImage
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[11px] font-medium text-slate-500">
              No image
            </div>
          )}
        </div>

        {/* Upload Actions */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm cursor-pointer disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPickerOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 cursor-pointer"
            >
              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Library ({media.length})</span>
            </button>

            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setStatus(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:border-rose-400 cursor-pointer"
                aria-label="Clear image"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <input
            required={required}
            placeholder={placeholder}
            value={isMediaRef(value) ? value : value}
            onChange={(e) => {
              onChange(e.target.value);
              setStatus(null);
            }}
            className="w-full rounded-xl border border-white/12 bg-[#02050e] px-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />

          {status && (
            <p
              className={`text-[11px] font-medium ${
                status.kind === 'ok' ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {status.text}
            </p>
          )}
        </div>
      </div>

      {/* Inline Media Library Picker */}
      {pickerOpen && (
        <div className="rounded-2xl border border-cyan-400/30 bg-[#071022] p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-cyan-300">
              Select from Uploaded Images
            </span>
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          {media.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">
              No uploaded images yet. Click &ldquo;Upload Image&rdquo; above to add your first photo.
            </p>
          ) : (
            <div className="grid max-h-52 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
              {media.map((item) => {
                const ref = buildMediaRef(item.id);
                const selected = value === ref;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(ref);
                      setPickerOpen(false);
                      setStatus({
                        kind: 'ok',
                        text: `Selected · ${item.title} (${formatBytes(item.sizeBytes)})`,
                      });
                    }}
                    className={`group relative overflow-hidden rounded-xl border text-left cursor-pointer ${
                      selected
                        ? 'border-cyan-400 ring-1 ring-cyan-400'
                        : 'border-white/12 hover:border-cyan-400/60'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#02050e]">
                      <img
                        src={item.dataUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {selected && (
                      <span className="absolute top-1 right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <p className="truncate px-1.5 py-1 text-[10px] font-medium text-slate-300">
                      {item.title}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
