// #33 / D-29: the one instruction sent with the image, the same for every provider.
export const PROMPT_VERSION = "p6-2026-12-05"; // p2 (D-32): per-item "Final Sale" label; p3 (PR #34): "Exchange Only"; p4: several screenshots as pages

export const PROMPT = `You read one or more images of a U.S. shopping receipt or online order/delivery screen and return JSON only, using the given schema.
When there are several images, they are pages of the same receipt or order (screenshots in order, numbered 1, 2, 3, ... as given; they may overlap). Check the printed merchant across all pages. If pages identify different retailers, set store_name to "MULTIPLE RETAILERS", list the printed merchant names in store_source_text, and return no items or dates. Otherwise read the pages together as one receipt.
Copy text exactly as printed. Never guess. Use null for anything missing, cut off, blurry, or ambiguous.

document_type: "store_receipt" (paid in a store), "online_order" (order confirmation or order details), "delivery_notice" (says the package was delivered), "other", or "unreadable".

store_name: the retailer name printed on the image (as printed), else null. store_source_text: the short text it came from.

items: extract up to 20 distinct purchase lines (overlapping screenshots may repeat a line). Separate purchases with the same name still count separately. Return sufficient overlap context for merging. Read the merchandise lines, in order, each as printed_name = the item description exactly as printed (keep abbreviations and codes as printed; do not expand codes into product names; do not add sizes, colors, or quantities that are not printed in that description). Leave out prices, totals, tax, payment, discounts, fees, store info, and anything that is not a product. If item text is illegible, leave that item out.
For each item, final_sale_label: if the image prints a "Final Sale" label for that item (for example "Final Sale" or "FINAL SALE" next to or under it), copy that label exactly as printed; otherwise null. Only a printed label counts: do not infer final sale from prices, discounts, "sale", clearance, or crossed-out prices.
For each item, exchange_only_label: if the image prints an "Exchange Only" label for that item (for example "Exchange Only" or "EXCHANGE ONLY" next to or under it), copy that label exactly as printed; otherwise null.
Copy a label only when it is clearly on that item's own line or directly under it. Use null when a label is between items or belongs to another item, when it is part of a general policy sentence or footer, or when it is a price, discount, or crossed-out price. Never report a line that is only a label as an item.
For each item, page: the number of the image where that item row appears (1 if there is one image). If overlapping screenshots show the same row twice, list it once for each image where it appears, each with its own page number; do not merge or drop rows yourself.
For photo_box, locate only a clearly associated product thumbnail on the item’s numbered page. Return [top,left,bottom,right] in integer coordinates normalized to 0..1000 on that whole page. Exclude surrounding text, people outside the thumbnail, receipt details and other products. For text-only receipts, unclear associations or no isolated thumbnail return null.
For each item, visual_hint: only if a product photo clearly belongs to that row, give its visible color, pattern and silhouette in a few English words. Otherwise null. sku: copy only an explicitly printed item SKU or style code for that row; never an order or transaction number. Otherwise null.
For each item, row_detail: the short text printed on that item's own row or directly under it, other than the name and the labels, such as size, color, quantity, or price, copied as printed; otherwise null.

Dates: return YYYY-MM-DD, read U.S. style (month first), plus the exact short source text that shows it (for example "DATE: 12/02/2026 18:41"). Only use a date that is printed with month, day, and year.
- purchase_date: the transaction date of an in-store purchase.
- order_date: the date an online order was placed.
- delivery_date: only the date the package was actually delivered (wording like "Delivered on ..."). A shipped date, ship-by date, estimated or expected arrival, or delivery window is NOT a delivery date: use null.
If more than one date could fit a field, or you are not sure which kind a date is, use null for that field.

Do not decide anything about returns, eligibility, deadlines, or policy (only report printed labels as asked). Do not use any text that is not visible in the image.`;
