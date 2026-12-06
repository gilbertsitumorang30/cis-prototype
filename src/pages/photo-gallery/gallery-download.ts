import { toast } from "sonner";
import type { GalleryPhoto } from "./gallery-data.ts";

export const photoFileName = (photo: GalleryPhoto) =>
  `${photo.container.replace(/\s+/g, "")}-${photo.category.toLowerCase()}-${photo.id}.jpg`;

export const downloadPhoto = (photo: GalleryPhoto) => {
  const link = document.createElement("a");
  link.href = photo.src;
  link.download = photoFileName(photo);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

/**
 * Prototype bulk download: the browser saves one file per photo because
 * there is no backend yet. A real implementation should return a ZIP.
 */
export const downloadSurveyPhotos = (photos: GalleryPhoto[]) => {
  if (photos.length === 0) return;

  const container = photos[0]?.container ?? "survey";

  toast.success(
    `Downloading ${photos.length} ${photos.length === 1 ? "photo" : "photos"} from ${container}`,
  );

  photos.forEach((photo, index) => {
    window.setTimeout(() => downloadPhoto(photo), index * 400);
  });
};
