from unittest import TestCase

from billing import minutes


class BillingTests(TestCase):
    def test_exact_minutes(self):
        self.assertEqual(minutes(0), 0)
        self.assertEqual(minutes(120), 2)
