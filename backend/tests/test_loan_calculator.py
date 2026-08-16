from app.services.loan_calculator import calculate_monthly_payment


def test_calculate_monthly_payment():
    result = calculate_monthly_payment(10000, 5.0, 5)
    assert round(result.monthly_payment, 2) == result.monthly_payment
    assert result.total_paid > 10000
    assert result.total_interest > 0
