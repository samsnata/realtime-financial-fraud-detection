/**
 * Review-first streaming baseline. Input amount is in integer minor units,
 * avoiding binary floating point errors for monetary thresholds.
 * No account blocking or production fraud claims.
 */
const ISO_CURRENCY = /^[A-Z]{3}$/;
export class FraudGate {
  #seen = new Set();
  constructor({ reviewThresholdMinor = 1_000_000n } = {}) {
    if (typeof reviewThresholdMinor !== "bigint" || reviewThresholdMinor <= 0n) {
      throw new TypeError("Threshold must be a positive bigint");
    }
    this.threshold = reviewThresholdMinor;
  }
  evaluate(event) {
    if (!event || typeof event.id !== "string" || !event.id.trim() ||
        typeof event.accountId !== "string" || !event.accountId.trim() ||
        typeof event.amountMinor !== "bigint" || event.amountMinor < 0n ||
        typeof event.currency !== "string" || !ISO_CURRENCY.test(event.currency)) {
      throw new TypeError("Malformed transaction");
    }
    if (this.#seen.has(event.id)) return { decision: "duplicate", reasons: ["duplicate_event"] };
    this.#seen.add(event.id);
    if (event.amountMinor >= this.threshold) {
      return { decision: "manual_review", reasons: ["amount_threshold"] };
    }
    return { decision: "pass", reasons: [] };
  }
}
