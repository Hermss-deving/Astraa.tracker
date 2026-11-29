/** Preparing and showing pictures. */
const MAX_SIDE = 800; // CUSTOMIZE: largest picture size in pixels.
const urls = new Set();

/** Makes a picture smaller so it does not fill the phone. @param {File} file */
export async function shrinkImage(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This picture could not be read. Try a JPG or PNG.');
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  context.fillStyle = '#0A0A0A';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob(
    (blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be saved.'))),
    'image/jpeg', 0.82));
}

/** Temporary address that lets the page show a stored picture. */
export function imageUrl(blob) {
  const url = URL.createObjectURL(blob);
  urls.add(url);
  return url;
}

export function releaseImageUrls() {
  urls.forEach((url) => URL.revokeObjectURL(url));
  urls.clear();
}
