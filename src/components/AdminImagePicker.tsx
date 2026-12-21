import { useState, type ChangeEvent } from 'react';
import { Upload } from 'lucide-react';
import { uploadProductImage } from '../lib/firebase.ts';
import { STUDIO_ASSET_OPTIONS } from '../data/defaults.ts';
import { LIMITS } from '../types.ts';

interface AdminImagePickerProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
}

export function AdminImagePicker({
  value,
  onChange,
  folder = 'catalog',
  label = 'Image URL or Upload',
}: AdminImagePickerProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Please keep images under 5 MB.');
      return;
    }
    setUploadError(null);
    setUploading(true);
    try {
      const url = await uploadProductImage(file, folder);
      onChange(url);
    } catch {
      setUploadError(
        'Direct storage upload is not enabled yet. You can paste an HTTPS image URL or choose one of the built-in studio visuals below.',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#102B50]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          maxLength={LIMITS.URL_MAX}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or /src/assets/images/..."
          className="flex-1 px-3 py-2 text-sm border border-[#E2E6EC] bg-white focus:border-[#102B50]"
        />
        <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#102B50] bg-[#F5F6F8] border border-[#E2E6EC] hover:bg-[#E2E6EC] cursor-pointer whitespace-nowrap shrink-0">
          <Upload className="w-3.5 h-3.5" />
          {uploading ? 'Uploading…' : 'Upload File'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STUDIO_ASSET_OPTIONS.map((opt) => (
          <button
            key={opt.url}
            type="button"
            onClick={() => onChange(opt.url)}
            className={`px-2 py-1 text-[11px] border transition-colors ${
              value === opt.url
                ? 'border-[#102B50] bg-[#102B50] text-white'
                : 'border-[#E2E6EC] bg-white text-[#526074] hover:text-[#102B50]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {uploadError && <p className="text-xs text-amber-800">{uploadError}</p>}
    </div>
  );
}
