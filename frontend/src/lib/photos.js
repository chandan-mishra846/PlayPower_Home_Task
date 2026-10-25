/** Stable gallery id. Matches the file stem stored on each listing photo. */
export function galleryPhotoId(photo, index = 0) {
  if (photo?.id) return String(photo.id);
  const file = String(photo?.src || "").split("?")[0].split("/").pop() || "";
  const stem = file.replace(/\.[^.]+$/, "");
  return stem || `photo-${index + 1}`;
}
