export async function findProductPhoto(store, {name, sku, visual}, key, fetchImpl = fetch) {
  const url = new URL("https://api.search.brave.com/res/v1/images/search");
  url.search = new URLSearchParams({q: ["site:" + store.officialDomain, store.store, name, sku, visual].filter(Boolean).join(" "), country:"US",search_lang:"en",safesearch:"strict",count:"15"});
  const response = await fetchImpl(url, {headers:{"X-Subscription-Token":key,Accept:"application/json"},signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw new Error("Search unavailable");
  const words = text => String(text).toLowerCase().match(/[a-z0-9]+/g) || [];
  const terms = words(name).filter(word => word.length > 1);
  let best = null, bestScore = 0;
  for (const hit of (await response.json()).results ?? []) {
    let page, image;
    try {page = new URL(hit.url); image = new URL(hit.thumbnail.src);} catch {continue;}
    const domain = store.officialDomain;
    if (page.protocol !== "https:" || !(page.hostname === domain || page.hostname.endsWith("." + domain))) continue;
    if (image.protocol !== "https:" || !image.hostname.endsWith(".brave.com")) continue;
    const tokens = new Set(words(hit.title + " " + page.pathname + " " + page.search));
    const skuMatch = sku && words(sku).every(word => tokens.has(word)) && words(sku).length;
    const matched = terms.filter(word => tokens.has(word)).length;
    if (!skuMatch && (matched < 2 || matched / terms.length < 0.75)) continue;
    const score = (skuMatch ? 100 : 0) + matched * 2 + words(visual).filter(word => tokens.has(word)).length;
    if (score > bestScore) {bestScore = score; best = {page:page.href,image:image.href};}
  }
  return best;
}
