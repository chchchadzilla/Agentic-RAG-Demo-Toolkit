from __future__ import annotations

from dataclasses import dataclass


@dataclass(slots=True)
class LoanBreakdown:
    monthly_payment: float
    total_paid: float
    total_interest: float


def calculate_monthly_payment(principal: float, annual_interest_rate: float, term_years: int) -> LoanBreakdown:
    """Return amortization snapshot using standard fixed-rate formula."""
    monthly_rate = (annual_interest_rate / 100) / 12
    total_payments = term_years * 12

    if monthly_rate == 0:
        payment = principal / total_payments
    else:
        payment = principal * (monthly_rate * (1 + monthly_rate) ** total_payments) / ((1 + monthly_rate) ** total_payments - 1)

    total_paid = payment * total_payments
    total_interest = total_paid - principal
    return LoanBreakdown(
        monthly_payment=round(payment, 2),
        total_paid=round(total_paid, 2),
        total_interest=round(total_interest, 2),
    )
