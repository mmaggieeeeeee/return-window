// #33: prepare a receipt image in the browser. Browser-only (Image, canvas).
// - Decoding goes through <img>, which applies the photo's EXIF orientation (a phone photo taken upright stays
//   upright), so the pixels sent or read are the right way up.
// - Large images are scaled down in halving steps with high-quality smoothing, so small receipt text stays legible.
//   Never scaled up.
export class ImageDecodeError extends Error {
  constructor() { super("This image couldn't be opened on this device. Try a JPEG or PNG photo, or a screenshot."); this.code = "decode"; }
}

export async function decodeImage(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  try {
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw new Error("empty");
    return { img, width: img.naturalWidth, height: img.naturalHeight, release: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    throw new ImageDecodeError();
  }
}

const toBlob = (canvas, type, quality) => new Promise((resolve, reject) =>
  canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The image couldn't be prepared."))), type, quality));

// → { blob, type, width, height, originalWidth, originalHeight }
export async function prepareImage(file, { maxEdge = 2048, type = "image/jpeg", quality = 0.9, maxBytes = Infinity } = {}) {
  const { img, width, height, release } = await decodeImage(file);
  try {
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
    let src = img, sw = width, sh = height;
    while (sw / 2 >= w * 1.5 && sh / 2 >= h * 1.5) { // halving steps keep thin strokes from disappearing
      const c = document.createElement("canvas"); c.width = Math.round(sw / 2); c.height = Math.round(sh / 2);
      const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, c.width, c.height);
      src = c; sw = c.width; sh = c.height;
    }
    const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
    const g = canvas.getContext("2d");
    if (type === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); } // transparent PNGs → white, not black
    g.imageSmoothingQuality = "high";
    g.drawImage(src, 0, 0, w, h);
    let q = quality, blob = await toBlob(canvas, type, q);
    while (type === "image/jpeg" && blob.size > maxBytes && q > 0.5) { q -= 0.1; blob = await toBlob(canvas, type, q); }
    return { blob, type, width: w, height: h, originalWidth: width, originalHeight: height };
  } finally {
    release();
  }
}
