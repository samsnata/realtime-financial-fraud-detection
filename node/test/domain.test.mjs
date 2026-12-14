import test from "node:test";
import assert from "node:assert/strict";
import { FraudGate } from "../fraud-gate.mjs";
const tx = { id: "evt-1", accountId: "acct-1", amountMinor: 1_200_000n, currency: "USD" };
test("high-value transaction routes to review", () => {
  assert.deepEqual(new FraudGate().evaluate(tx), { decision: "manual_review", reasons: ["amount_threshold"] });
});
test("event IDs are idempotent", () => {
  const gate = new FraudGate();
  gate.evaluate(tx);
  assert.equal(gate.evaluate(tx).decision, "duplicate");
});
test("invalid monetary values fail closed", () => {
  assert.throws(() => new FraudGate().evaluate({ ...tx, amountMinor: 12.5 }), TypeError);
});
test("low-value event passes", () => {
  assert.equal(new FraudGate().evaluate({ ...tx, amountMinor: 10n }).decision, "pass");
});
