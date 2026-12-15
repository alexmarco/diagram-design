export async function saveOriginal(file) {
  const objectKey = await objectStorage.put(file);
  return database.insertImage({ objectKey, status: "queued" });
}

export async function enqueueThumbnail(job) {
  return database.enqueue("thumbnail-jobs", job);
}

export async function claimThumbnailJob() {
  return database.claim("thumbnail-jobs");
}

export async function loadOriginal(imageId) {
  const image = await database.getImage(imageId);
  return objectStorage.get(image.objectKey);
}

export async function saveThumbnail(imageId, thumbnail) {
  const objectKey = await objectStorage.put(thumbnail);
  return database.updateThumbnail(imageId, objectKey);
}

export async function markComplete(imageId) {
  return database.updateStatus(imageId, "complete");
}

export async function getImageStatus(imageId) {
  return database.getStatus(imageId);
}
