import { addDays, isIsoDate } from "./engine.js";

export function outcome(status, explanation, extra = {}) {
  return { status, explanation, deadline: null, closedOn: null, atLeast: false, requirements: [], cites: [], notes: [], ...extra };
}
export const confirm = message => outcome("needs_confirmation", message);
export const denied = message => outcome("not_eligible", message);
export const outside = message => outcome("not_supported", message);
export const afterDays = (date, days) => isIsoDate(date) ? addDays(date,days) : null;

// Each candidate is a possible last day. An unknown date may extend the window.
export function windowResult(candidates, asOf, explanation) {
  const known = candidates.filter(isIsoDate).sort();
  if (!known.length) return confirm(explanation + " Enter the missing date to check the window.");
  const earliest=known[0], latest=known[known.length-1];
  const uncertain = known.length !== candidates.length || earliest !== latest;
  if (asOf <= earliest) return outcome("eligible", explanation, {deadline:earliest, atLeast:uncertain});
  if (asOf > latest && known.length===candidates.length) return outcome("not_eligible",explanation,{closedOn:latest});
  return confirm(explanation + " The remaining details can change whether the window is still open.");
}
export function withHoliday(dates, purchase, start, end, lastDay) {
  if (isIsoDate(purchase) && (purchase < start || purchase > end)) return dates;
  const extended=dates.map(d => d && d>lastDay ? d : lastDay);
  if (!dates.every(isIsoDate)) extended.push(null);
  return isIsoDate(purchase) ? extended : [...dates,...extended];
}
