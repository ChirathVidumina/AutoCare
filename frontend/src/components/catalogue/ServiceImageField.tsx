import { useState, type ChangeEvent } from "react";
import { ImagePlus } from "lucide-react";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export interface ServiceImageFieldProps {
  imageUrl?: string;
  onChange: (imageUrl: string | undefined) => void;
}

/** Photo upload box for a service or package. */
export default function ServiceImageField({ imageUrl, onChange }: ServiceImageFieldProps) {
  const [error, setError] = useState<string>();

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Choose a PNG or JPG image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Photo must be 5 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onChange(String(reader.result));
      setError(undefined);
    };
    reader.onerror = () => setError("Could not read this photo.");
    reader.readAsDataURL(file);
  }

  return (
    <div>
      <label className="relative flex h-40 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-slate-300 text-[#6b7280] focus-within:border-[#1e3a8a] hover:border-[#1e3a8a]">
        {imageUrl && (
          <img
            src={imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-contain opacity-30"
          />
        )}
        <ImagePlus size={28} aria-hidden="true" className="relative" />
        <span className="relative text-xs font-semibold">
          {imageUrl ? "Upload New Photo" : "Upload Photo"}
        </span>
        <span className="relative text-xs">PNG or JPG, up to 5 MB</span>
        <input
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleFile}
          className="sr-only"
        />
      </label>
      {imageUrl && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="mt-2 text-xs font-semibold text-[#e42d2d] hover:underline"
        >
          Remove photo
        </button>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
