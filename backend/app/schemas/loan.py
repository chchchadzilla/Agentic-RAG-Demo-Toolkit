from pydantic import BaseModel, Field


class LoanRequest(BaseModel):
    principal: float = Field(..., gt=0)
    annual_interest_rate: float = Field(..., gt=0, description="APR in percent e.g. 6.5")
    term_years: int = Field(..., gt=0)


class LoanResponse(BaseModel):
    monthly_payment: float
    total_paid: float
    total_interest: float
