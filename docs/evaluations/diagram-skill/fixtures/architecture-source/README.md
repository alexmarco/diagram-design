# Queue-backed thumbnail service

This small application accepts image uploads and creates thumbnails asynchronously.

- `src/api.js` accepts uploads, stores the original image, and asks the store to enqueue a thumbnail job.
- `src/worker.js` takes thumbnail jobs, reads the original, creates a thumbnail, and saves it through the store.
- `src/store.js` is the only module that accesses the database and object storage.
- `src/web.js` sends uploads to the API and reads image status from it.

The database stores image metadata, processing status, and the thumbnail job queue. The worker polls that database queue; there is no separate message broker. Object storage holds original images and thumbnails. No other services are part of this application.

These are synthetic source excerpts, not a runnable application. The hosting framework maps `/api/images` to `uploadImage` and `/api/images/:imageId/status` to `readStatus`. The `database`, `objectStorage`, and `createThumbnail` implementations are omitted; their calls define the integration boundaries.
