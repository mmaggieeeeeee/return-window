// #33 / D-29: per-tester and preview-wide limits. The call count, scan count and spend are saved to a file (default
// .private/ai-scan-usage.json: a dot-folder, so the test server never serves it, and git-ignored) so a restart
// doesn't reset them. A call is counted before the provider is contacted, so failed calls count too.
// PR #34: the shopper-facing allowance is screenshot scans per day for the whole preview (scansPerDay, default 20):
// each screenshot is one scan, so a batch of 3 uses 3. Days are UTC days. Usage recorded before this change counted
// one scan per call (every call then carried one image), so today's earlier calls are counted as scans.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export class UsageStore {
  constructor(file, { persist = true } = {}) {
    this.file = file; this.persist = persist;
    this.data = { version: 1, calls: 0, reservedUsd: 0, spentUsd: 0, byTesterDay: {} };
    if (persist) { try { this.data = { ...this.data, ...JSON.parse(readFileSync(file, "utf8")) }; } catch { /* first run */ } }
  }
  save() {
    if (!this.persist) return;
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, JSON.stringify(this.data, null, 2));
  }
}

export class Limiter {
  constructor(config, store, now = () => Date.now()) {
    this.c = config; this.store = store; this.now = now;
    this.recent = new Map(); // tester → timestamps in the last minute (memory only)
    this.inFlight = 0;
  }
  day() { return new Date(this.now()).toISOString().slice(0, 10); }
  scansPerDay() { return this.c.scansPerDay === undefined ? 20 : this.c.scansPerDay; }
  // Screenshot scans used today, preview-wide: the sum over testers (byTesterDay counts scans).
  usedToday() {
    const day = this.day();
    return Object.entries(this.store.data.byTesterDay ?? {}).reduce((s, [k, v]) => (k.endsWith(`:${day}`) ? s + v : s), 0);
  }
  allowance() {
    const used = this.usedToday(), per = this.scansPerDay();
    const next = new Date(`${this.day()}T00:00:00.000Z`); next.setUTCDate(next.getUTCDate() + 1);
    return { scansPerDay: per, scansUsedToday: used, scansLeftToday: per === null ? null : Math.max(0, per - used), resetsAt: next.toISOString() };
  }
  // → null if allowed, else { code, status, message, retryAfter }. n = screenshots in this scan.
  check(tester, n = 1) {
    const d = this.store.data, t = this.now();
    if (d.calls >= this.c.maxCalls) return { code: "cap_reached", status: 503, message: "This preview has used its AI scan allowance. Enter the details by hand instead." };
    if (d.spentUsd + d.reservedUsd + n * this.c.worstCaseUsd > this.c.budgetUsd) return { code: "cap_reached", status: 503, message: "This preview has used its AI scan budget. Enter the details by hand instead." };
    const a = this.allowance();
    if (a.scansLeftToday !== null && n > a.scansLeftToday) {
      const retryAfter = Math.ceil((Date.parse(a.resetsAt) - t) / 1000);
      const cut = n - a.scansLeftToday;
      return { code: "allowance", status: 429, retryAfter, message: a.scansLeftToday === 0
        ? `Today's AI scans are used up (${a.scansPerDay} a day). Enter the details by hand, or scan again after the daily reset.`
        : `This batch needs ${n} scans (one per screenshot), but only ${a.scansLeftToday} left today. Remove ${cut} screenshot${cut === 1 ? "" : "s"}, or enter the details by hand.` };
    }
    if (this.inFlight >= this.c.maxInFlight) return { code: "busy", status: 429, retryAfter: 5, message: "Another scan is running. Try again in a few seconds." };
    const minute = (this.recent.get(tester) ?? []).filter((x) => t - x < 60_000);
    if (minute.length >= this.c.perTesterPerMinute) {
      return { code: "rate_limited", status: 429, retryAfter: Math.ceil((60_000 - (t - minute[0])) / 1000), message: "Too many scans in a minute. Wait a moment and try again." };
    }
    const key = `${tester}:${this.day()}`;
    if (this.c.perTesterPerDay != null && (d.byTesterDay[key] ?? 0) + n > this.c.perTesterPerDay) return { code: "rate_limited", status: 429, retryAfter: 3600, message: "You've reached today's AI scan limit for this preview." };
    return null;
  }
  // Count the call (and its n scans) before contacting the provider; reserve the worst-case cost until the real usage is known.
  begin(tester, n = 1) {
    const d = this.store.data, t = this.now();
    this.recent.set(tester, [...(this.recent.get(tester) ?? []).filter((x) => t - x < 60_000), t]);
    const key = `${tester}:${this.day()}`;
    d.byTesterDay[key] = (d.byTesterDay[key] ?? 0) + n;
    d.scans = (d.scans ?? d.calls) + n;
    d.calls += 1;
    d.reservedUsd += n * this.c.worstCaseUsd;
    this.inFlight += 1;
    this.store.save();
  }
  // costUsd: from the provider's reported usage, or the worst case if unknown (e.g. timeout).
  end(costUsd, n = 1) {
    const d = this.store.data;
    d.reservedUsd = Math.max(0, d.reservedUsd - n * this.c.worstCaseUsd);
    d.spentUsd += costUsd ?? n * this.c.worstCaseUsd;
    this.inFlight = Math.max(0, this.inFlight - 1);
    this.store.save();
  }
  // remainingCalls (kept for older scripts): scans left today, or fewer if a lifetime call cap is set lower.
  remaining() {
    const d = this.store.data;
    return { calls: Math.max(0, Math.min(this.c.maxCalls - d.calls, this.allowance().scansLeftToday ?? Infinity)), spentUsd: Math.round(d.spentUsd * 10000) / 10000 };
  }
}
