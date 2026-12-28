// Empty values are stored as SQL NULL. Keep international numbers in canonical form.
export function normalizePhone(value) {
  if (value == null || (typeof value === "string" && !value.trim())) return null;
  if (typeof value !== "string") return undefined;
  let number = value.trim().replace(/[ ()-]/g, "");
  if (/^\d{10}$/.test(number)) number = "+1" + number;
  if (!/^\+[1-9]\d{7,14}$/.test(number)) return undefined;
  if (number.startsWith("+1") && number.length !== 12) return undefined;
  return number;
}

export function displayPhone(value) {
  const number = normalizePhone(value);
  return number?.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "+1 $1-$2-$3") ?? value ?? "";
}
