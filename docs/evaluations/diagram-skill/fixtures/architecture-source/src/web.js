// Browser-side requests. The API is the only service called by the web app.
export async function uploadImage(file) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/images", { method: "POST", body });
  return response.json();
}

export async function readStatus(imageId) {
  const response = await fetch(`/api/images/${imageId}/status`);
  return response.json();
}
