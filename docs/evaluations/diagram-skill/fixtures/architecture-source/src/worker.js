import {
  claimThumbnailJob,
  loadOriginal,
  saveThumbnail,
  markComplete,
} from "./store.js";

export async function processNextThumbnail() {
  const job = await claimThumbnailJob();
  if (!job) return false;

  const original = await loadOriginal(job.imageId);
  const thumbnail = await createThumbnail(original);
  await saveThumbnail(job.imageId, thumbnail);
  await markComplete(job.imageId);
  return true;
}
