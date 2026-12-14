"""Fraud stream baseline with idempotency and review-first handling."""
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation
from enum import Enum

class Outcome(str, Enum):
    REVIEW = "manual_review"
    ACCEPT = "accepted"
    DUPLICATE = "duplicate"

@dataclass(frozen=True)
class Transaction:
    event_id: str
    account_id: str
    amount: str
    currency: str
    country: str

@dataclass
class FraudGate:
    threshold: Decimal = Decimal("10000")
    seen: set[str] = field(default_factory=set)
    def ingest(self, transaction: Transaction) -> Outcome:
        if not all((transaction.event_id.strip(), transaction.account_id.strip(),
                    transaction.currency.strip(), transaction.country.strip())):
            raise ValueError("Missing transaction fields")
        try:
            amount = Decimal(transaction.amount)
        except InvalidOperation as exc:
            raise ValueError("Invalid amount") from exc
        if not amount.is_finite() or amount < 0 or not self.threshold.is_finite() or self.threshold <= 0:
            raise ValueError("Invalid amount or threshold")
        if transaction.event_id in self.seen:
            return Outcome.DUPLICATE
        self.seen.add(transaction.event_id)
        return Outcome.REVIEW if amount >= self.threshold else Outcome.ACCEPT
