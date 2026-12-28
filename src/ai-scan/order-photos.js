import { decodeImage } from "./image.js";

// Decode each original page once. Keep only the bounded product pixels in the form.
export async function cropOrderPhotos(files, items) {
  for (const [index, file] of files.entries()) {
    const rows = items.filter(item => item.crop?.page === index + 1);
    if (!rows.length) continue;
    let page;
    try {
      page = await decodeImage(file);
      for (const row of rows) {
        const [top,left,bottom,right] = row.crop.box;
        const x = Math.floor(left * page.width / 1000);
        const y = Math.floor(top * page.height / 1000);
        const w = Math.ceil(right * page.width / 1000) - x;
        const h = Math.ceil(bottom * page.height / 1000) - y;
        if (Math.min(w,h) < 12) continue;
        const scale = Math.min(1, 480 / Math.max(w,h));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        canvas.getContext("2d").drawImage(page.img,x,y,w,h,0,0,canvas.width,canvas.height);
        row.thumbnail = canvas.toDataURL("image/png");
      }
    } catch {
      // Photos are optional. The scanned names and dates still populate the form.
    } finally {
      page?.release();
    }
  }
}
