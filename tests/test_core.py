import unittest
from src.core import FraudGate,Transaction,Outcome
class Tests(unittest.TestCase):
    def test_idempotency_and_review(self):
        gate=FraudGate(); tx=Transaction("evt1","acct1","20000","USD","US")
        self.assertEqual(gate.ingest(tx),Outcome.REVIEW)
        self.assertEqual(gate.ingest(tx),Outcome.DUPLICATE)
    def test_bad_input(self):
        with self.assertRaises(ValueError): FraudGate().ingest(Transaction("evt","acc","NaN","USD","US"))
if __name__=="__main__": unittest.main()
