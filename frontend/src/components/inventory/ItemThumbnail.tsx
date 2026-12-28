import { ImageIcon } from "lucide-react";

/** Small item photo for table rows, with a grey box when there is no photo. */
export default function ItemThumbnail({ imageUrl }: { imageUrl?: string }) {
  return (
    <span className="flex h-9 w-14 items-center justify-center overflow-hidden rounded-[5px] bg-slate-100 text-slate-300">
      {imageUrl ? (
        <img src={imageUrl} alt="" className="h-full w-full object-contain" />
      ) : (
        <ImageIcon size={16} aria-hidden="true" />
      )}
    </span>
  );
}
