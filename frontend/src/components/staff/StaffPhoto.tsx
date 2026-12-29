import { useState, type ChangeEvent } from "react";
import { Camera, UserRound } from "lucide-react";

export interface StaffPhotoProps {
  imageUrl?: string;
  /** Person's name, used as the image description. */
  name?: string;
  shape: "round" | "square";
  onChange: (imageUrl: string) => void;
}

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** Profile photo with a camera button to choose a new one. */
export default function StaffPhoto({ imageUrl, name, shape, onChange }: StaffPhotoProps) {
  const [error, setError] = useState("");

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Choose an image file.");
    if (file.size > MAX_IMAGE_BYTES) return setError("Photo must be 2 MB or smaller.");

    const reader = new FileReader();
    reader.onload = () => {
      setError("");
      onChange(String(reader.result));
    };
    reader.onerror = () => setError("Could not read this photo.");
    reader.readAsDataURL(file);
  }

  const frame =
    shape === "round" ? "h-[172px] w-[150px] rounded-[75px]" : "h-[142px] w-[123px] rounded-md";

  return (
    <div className="flex w-[150px] flex-col items-center">
      <div className="relative">
        <div
          className={`flex items-center justify-center overflow-hidden bg-[#e8eefb] text-[#1e3a8a] ${frame}`}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name ? `${name}, profile photo` : "Profile photo"}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <UserRound size={56} aria-hidden="true" />
          )}
        </div>
        <label className="absolute -bottom-1 right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#1e3a8a] shadow focus-within:ring-2 focus-within:ring-[#1e3a8a] hover:bg-blue-50">
          <Camera size={20} aria-hidden="true" />
          <span className="sr-only">Choose profile photo</span>
          <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
        </label>
      </div>
      <p className="mt-3 text-sm font-medium text-[#6b7280]">Profile Photo</p>
      {error && (
        <p role="alert" className="mt-1 text-center text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
