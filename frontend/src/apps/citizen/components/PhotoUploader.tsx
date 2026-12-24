import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Camera, ImagePlus, Trash2 } from 'lucide-react';
import { Button } from '../../../shared/ui';
import { validatePhoto } from '../lib/validatePhoto';

export interface PhotoUploaderProps {
  file: File | null;
  // eslint-disable-next-line no-unused-vars
  onChange: (_file: File | null) => void;
}

export function PhotoUploader({ file, onChange }: PhotoUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const errorId = 'sos-photo-error';

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      setPreviewFailed(false);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setPreviewFailed(false);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = '';
    if (!selected) return;

    const validationError = validatePhoto(selected);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onChange(selected);
  };

  const handleRemove = () => {
    setError(null);
    onChange(null);
  };

  return (
    <div className="flex flex-col gap-2 rounded-panel border border-rk-line bg-rk-surface p-3">
      <span className="text-sm font-medium text-rk-text">
        Optional Photo (JPG, PNG, WEBP, max 5MB)
      </span>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileChange}
        aria-describedby={error ? errorId : undefined}
        className="sr-only"
        aria-label="Take photo"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        aria-describedby={error ? errorId : undefined}
        className="sr-only"
        aria-label="Choose from gallery"
      />

      {!file ? (
        <div className="flex flex-col items-center gap-3 rounded-panel border border-dashed border-rk-line bg-rk-bg p-4 text-center">
          <span className="text-xs text-rk-muted">Tap to upload</span>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant="secondary"
              onClick={() => cameraInputRef.current?.click()}
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Take photo</span>
            </Button>
            <Button
              variant="secondary"
              onClick={() => galleryInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              <span>Choose from gallery</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-control border border-rk-line bg-rk-bg p-3">
          {previewUrl && !previewFailed ? (
            <img
              src={previewUrl}
              alt={`Selected emergency photo: ${file.name}`}
              onError={() => setPreviewFailed(true)}
              className="max-h-48 w-full rounded-control object-cover"
            />
          ) : (
            <p className="text-xs text-sev-medium">
              Preview unavailable for {file.name}.
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-rk-muted">
              Photo is not sent with your report yet.
            </span>
            <Button
              variant="secondary"
              aria-label="Remove photo"
              onClick={handleRemove}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Remove</span>
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs text-sev-critical">
          {error}
        </p>
      )}
    </div>
  );
}
