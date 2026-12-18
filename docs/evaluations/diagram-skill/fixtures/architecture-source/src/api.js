import { saveOriginal, enqueueThumbnail, getImageStatus } from "./store.js";

export async function uploadImage(request) {
  const image = await saveOriginal(request.file);
  await enqueueThumbnail({ imageId: image.id });
  return { imageId: image.id, status: "queued" };
}

export async function readStatus(imageId) {
  return getImageStatus(imageId);
}
