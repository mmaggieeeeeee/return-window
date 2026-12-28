export function photoControl(store, readItem) {
  if (document.documentElement.hasAttribute("data-portable")) return document.createDocumentFragment();
  const box = document.createElement("div");
  const button = document.createElement("button");
  button.type = "button"; button.className = "secondary"; button.textContent = "Search online for a product photo";
  const status = document.createElement("p"); status.setAttribute("role","status");
  box.append(button,status);
  button.addEventListener("click", async () => {
    const item = readItem();
    if (!item.name && !item.sku) {
      status.textContent = "Enter an item name or SKU to look for its photo.";
      return;
    }
    button.disabled = true; status.textContent = "Looking for a retailer photo…";
    const fallback = "We couldn’t find a reliable photo for this item. You can still check its return window.";
    try {
      const query = new URLSearchParams({store:store.id, name:item.name || "", sku:item.sku || "", visual:item.visual || ""});
      const res = await fetch("api/product-photo?" + query, {headers:{"X-Photo-Lookup":"1"}});
      if (res.status === 503) {status.textContent = "To search for photos, add BRAVE_SEARCH_API_KEY to .env.local and restart the app."; return;}
      if (!res.ok) throw Error();
      const {photo} = await res.json();
      if (!photo) {status.textContent = fallback; return;}
      const image = document.createElement("img");
      image.alt = "Retailer photo match for " + item.name; image.referrerPolicy = "no-referrer";
      image.style.cssText = "display:block;max-width:100%;width:18rem;height:auto;border-radius:12px";
      const link = document.createElement("a");
      link.href = photo.page; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "View item at " + store.store;
      image.onerror = () => {status.textContent = fallback;button.disabled=false;};
      status.replaceChildren(image,link); image.src = photo.image;
    } catch {status.textContent = "Photo search is unavailable right now. You can try again.";}
    finally {if (!status.querySelector("img")) button.disabled = false;}
  });
  return box;
}
