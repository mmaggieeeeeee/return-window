import { addDays, isIsoDate } from "./engine.js";
import { REASONS, WARRANTY } from "./rules/the-north-face.js";

const HOLIDAY_END = "2027-01-31";
function unit(status, kind, id, cites, more = {}) {
  return { status, reason: { kind, id }, cites, deadline: null, closedOn: null, a1: false, atLeast: false, requirements: [], notes: [], ...more };
}
const confirm = (id, cites) => unit("needs_confirmation", "policy_ambiguity", id, cites);
const denied = (id, cites) => unit("not_eligible", "rule", id, cites);
const missing = (field) => unit("needs_confirmation", "missing_input", null, ["TNFI1"], { reason: { kind: "missing_input", fields: [field] } });

function evaluateReturn(receipt, item, asOf, inStore) {
  if (inStore && receipt.mobilePay === "yes") return denied("payment", ["TNF-R07", "TNFI5"]);
  if (item.washed === "yes" || (item.used === "yes" && receipt.member === "no")) return denied("condition", ["TNF-R02", "TNFI6"]);
  if (receipt.proof !== "yes") return confirm(inStore ? "detailsStore" : "detailsMail", [inStore ? "TNF-R08" : "TNF-R11", "TNFI9"]);
  if (item.used === "yes") return confirm("fieldTest", ["TNF-R02", "TNF-R14", "TNFI6"]);
  if (item.washed !== "no" || item.used !== "no") return confirm("uncertainCondition", ["TNF-R02", "TNFI6"]);
  if (inStore && receipt.mobilePay !== "no") return confirm("uncertainPayment", ["TNF-R07", "TNFI5"]);
  if (!isIsoDate(receipt.orderDate) || receipt.orderDate > asOf) return missing("orderDate");

  const holiday = receipt.orderDate >= "2026-11-01" && receipt.orderDate <= HOLIDAY_END;
  const standard = addDays(receipt.orderDate, 30);
  const holidayExtended = holiday && standard < HOLIDAY_END;
  const deadline = inStore && !holidayExtended ? standard : HOLIDAY_END;
  if (inStore && asOf > deadline) return unit("not_eligible", "window_closed", null, ["TNF-R03", ...(holiday ? ["TNF-R01", "TNFI3"] : []), "TNFA1"], { closedOn: deadline, a1: !holidayExtended });
  if (!inStore && (!holiday || asOf > HOLIDAY_END)) return confirm("mail", ["TNF-R01", "TNFI2"]);
  if (item.finalSale !== "no") return confirm("finalSale", ["TNFI8"]);
  const requirements = [];
  if (inStore && receipt.giftCard !== "yes") requirements.push("TNF-R09:card");
  if (receipt.giftCard === "yes") requirements.push("TNF-R10:gift");
  return unit("eligible", "rule", inStore ? (holiday ? "holidayStore" : "standard") : "holidayMail",
    [...(inStore ? ["TNF-R03", "TNFA1"] : []), ...(holiday ? ["TNF-R01", "TNFI3"] : [])], {
      deadline, atLeast: !inStore, a1: inStore && !holidayExtended, giftCard: receipt.giftCard, requirements,
    });
}

export function evaluateNorthFaceItem(receipt, item, asOf) {
  if (!receipt.channel) return { return: missing("channel"), mail: missing("channel"), exchange: missing("channel") };
  if (!["online_gap", "online"].includes(receipt.channel)) {
    const outside = () => unit("not_supported", "not_supported", "scope", ["TNFI11"]);
    return { return: outside(), mail: outside(), exchange: outside() };
  }
  const store = evaluateReturn(receipt, item, asOf, true);
  const mail = evaluateReturn(receipt, item, asOf, false);
  for (const route of [store, mail]) if (item.defective === "yes" && route.status === "not_eligible") route.notes.push(WARRANTY);
  const exchange = confirm("exchange", ["TNF-R04", "TNF-R05", "TNFI4"]);
  if (receipt.mobilePay !== "no") exchange.notes.push(receipt.mobilePay === "yes" ? REASONS.payment : REASONS.uncertainPayment);
  if (receipt.proof !== "yes") exchange.notes.push(REASONS.detailsStore);
  if (item.used === "yes") exchange.notes.push(receipt.member === "no" ? REASONS.condition : REASONS.fieldTest);
  if (item.finalSale !== "no") exchange.notes.push(REASONS.finalSale);
  return { return: store, mail, exchange };
}

export function evaluateNorthFaceReceipt(receipt, asOf) {
  if (!isIsoDate(asOf)) throw new Error("asOf must be an ISO date");
  return { asOf, items: (receipt.items ?? []).map(item => ({ id: item.id, name: item.name ?? "", ...evaluateNorthFaceItem(receipt, item, asOf) })) };
}

