import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Star, X } from "lucide-react";
import { imgUrl, useAuthedApi, errorText } from "../../lib/api";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTOS = 12;

// Large photos are resized in the browser so uploads stay quick.
const shrink = async (file) => {
  if (file.size < 700_000) return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.86));
  return new File([blob], `${file.name.replace(/\.\w+$/, "")}.jpg`, { type: "image/jpeg" });
};

export const PhotoPicker = ({ images, onChange, onBusy }) => {
  const call = useAuthedApi();
  const input = useRef(null);
  const [progress, setProgress] = useState("");

  // `onChange` takes an updater, so a photo removed or starred mid-upload is not brought back.
  const add = async (e) => {
    const files = [...e.target.files].slice(0, MAX_PHOTOS - images.length);
    e.target.value = "";
    onBusy(true);
    for (const [i, file] of files.entries()) {
      if (!TYPES.includes(file.type)) { toast.error(`${file.name} was skipped: photos must be JPG, PNG or WebP.`); continue; }
      setProgress(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const body = new FormData();
        body.append("file", await shrink(file));
        const record = await call("post", "/admin/upload", body);
        onChange((current) => (current.length < MAX_PHOTOS ? [...current, record.storage_path] : current));
      } catch (err) {
        toast.error(errorText(err, `${file.name} could not be uploaded. Try again.`));
      }
    }
    setProgress("");
    onBusy(false);
  };

  const cover = (img) => onChange((current) => [img, ...current.filter((x) => x !== img)]);

  return (
    <div data-testid="photo-picker">
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {images.map((img, i) => (
          <div key={img} data-testid={`photo-${i}`} className="relative aspect-square bg-[#EFEBE3] overflow-hidden group">
            <img src={imgUrl(img)} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            {i === 0 && <span className="absolute bottom-0 inset-x-0 bg-[#141413]/80 text-[#F5F2EB] text-[10px] uppercase tracking-[0.18em] text-center py-1">Cover</span>}
            <button type="button" data-testid={`photo-remove-${i}`} onClick={() => onChange((current) => current.filter((x) => x !== img))} aria-label={`Remove photo ${i + 1}`} className="absolute top-1 right-1 w-7 h-7 grid place-items-center bg-[#FAF8F5]/90 hover:bg-[#8C2220] hover:text-white transition-colors duration-200">
              <X className="w-3.5 h-3.5" />
            </button>
            {i > 0 && (
              <button type="button" data-testid={`photo-cover-${i}`} onClick={() => cover(img)} aria-label={`Use photo ${i + 1} as cover`} className="absolute top-1 left-1 w-7 h-7 grid place-items-center bg-[#FAF8F5]/90 hover:bg-[#B89658] transition-colors duration-200">
                <Star className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
        {images.length < MAX_PHOTOS && (
          <button type="button" data-testid="photo-add-btn" disabled={!!progress} onClick={() => input.current.click()} className="aspect-square border border-dashed border-[#141413]/30 grid place-items-center text-stone-600 hover:border-[#141413] hover:text-[#141413] disabled:opacity-50 transition-colors duration-300">
            <span className="grid place-items-center gap-2 text-[11px] uppercase tracking-[0.16em] px-2 text-center"><ImagePlus className="w-5 h-5" />{progress || "Add photos"}</span>
          </button>
        )}
      </div>
      <input ref={input} data-testid="photo-file-input" type="file" accept={TYPES.join(",")} multiple hidden onChange={add} />
      <p className="mt-2 text-xs text-stone-500">Up to {MAX_PHOTOS} photos, JPG, PNG or WebP. The first photo is the cover; tap the star to change it.</p>
    </div>
  );
};
