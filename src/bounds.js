// Lower and upper bounds of a deadline when some inputs or readings are still open (SPEC D-43). Pure, no DOM.
// Holds no store rule: each engine passes its own "dimensions" (open inputs or readings) and a deadline function
// built only from its own policy record.
//
// A dimension: { id, kind: "missing" | "ambiguity", field?, options: [...] } — options[0] is the base choice.
// deadlineOf(choice) → ISO date, or OPEN (no known end, e.g. a start date that could be later).
// Result:
//   asOf ≤ L            → eligible, deadline L; atLeast when U ≠ L (a lower bound: no reminder)
//   L < asOf ≤ U        → needs_confirmation, naming the dimension(s) that still decide it
//   asOf > U            → not_eligible; closedOn only when every reading closes on the same day
export const OPEN = "9999-12-31";

function* product(dims) {
  if (!dims.length) { yield []; return; }
  const [first, ...rest] = dims;
  for (const opt of first.options) for (const tail of product(rest)) yield [opt, ...tail];
}

export function bounds(dims, deadlineOf, asOf, priority = []) {
  const live = dims.filter((d) => d.options.length > 1);
  const values = [...product(live)].map((choice) => deadlineOf(Object.fromEntries(live.map((d, i) => [d.id, choice[i]]))));
  const L = values.reduce((a, b) => (b < a ? b : a));
  const U = values.reduce((a, b) => (b > a ? b : a));
  // Each dimension on its own (the others at their base choice): how far can it push the deadline?
  const base = Object.fromEntries(live.map((d) => [d.id, d.options[0]]));
  const reach = Object.fromEntries(live.map((d) => [d.id, d.options.map((o) => deadlineOf({ ...base, [d.id]: o })).reduce((a, b) => (b > a ? b : a))]));
  const rank = (d) => { const i = priority.indexOf(d.id); return (d.kind === "missing" ? 0 : 1000) + (i < 0 ? 999 : i); };
  const open = live.filter((d) => new Set(d.options.map((o) => deadlineOf({ ...base, [d.id]: o }))).size > 1 || reach[d.id] > L).sort((a, b) => rank(a) - rank(b));
  const firstOpen = open[0] ?? [...live].sort((a, b) => rank(a) - rank(b))[0];

  if (asOf <= L) return { status: "eligible", deadline: L, lower: L, upper: U, atLeast: U !== L, mayExtend: open.map((d) => d.id) };
  if (asOf <= U) {
    const deciding = open.filter((d) => reach[d.id] >= asOf);
    const pick = deciding.length ? deciding : open.length ? [open[0]] : [firstOpen];
    const missing = pick.filter((d) => d.kind === "missing");
    return missing.length
      ? { status: "needs_confirmation", kind: "missing", fields: [...new Set(missing.map((d) => d.field))], lower: L, upper: U }
      : { status: "needs_confirmation", kind: "ambiguity", id: pick[0].id, lower: L, upper: U };
  }
  const distinct = new Set(values);
  if (distinct.size === 1) return { status: "not_eligible", closedOn: L, lower: L, upper: U };
  return { status: "not_eligible", closedOn: null, basis: (open[0] ?? firstOpen).id, lower: L, upper: U };
}
