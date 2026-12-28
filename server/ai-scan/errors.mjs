// #33: one error type for the scan endpoint. `code` is what the browser shows a message for; nothing secret goes in it.
export class ScanError extends Error {
  constructor(code, message, { status = 502, retryAfter = null, detail = null } = {}) {
    super(message);
    this.code = code; this.status = status; this.retryAfter = retryAfter; this.detail = detail;
  }
}
