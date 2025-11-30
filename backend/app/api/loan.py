from fastapi import APIRouter

from app.schemas.loan import LoanRequest, LoanResponse
from app.services.loan_calculator import calculate_monthly_payment

router = APIRouter(prefix="/loan", tags=["loan"])


@router.post("", response_model=LoanResponse)
async def calculate(req: LoanRequest) -> LoanResponse:
    breakdown = calculate_monthly_payment(req.principal, req.annual_interest_rate, req.term_years)
    return LoanResponse(
        monthly_payment=breakdown.monthly_payment,
        total_paid=breakdown.total_paid,
        total_interest=breakdown.total_interest,
    )
