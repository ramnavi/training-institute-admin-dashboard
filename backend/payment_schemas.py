from typing import Optional

from pydantic import BaseModel, Field, field_validator


class PaymentCreate(BaseModel):
    enquiry_id: int = Field(..., gt=0)

    total_fee: int = Field(..., gt=0)

    amount_paid: int = Field(
        default=0,
        ge=0
    )

    payment_method: Optional[str] = Field(
        default=None,
        max_length=50
    )

    payment_notes: Optional[str] = Field(
        default=None,
        max_length=1000
    )

    @field_validator("payment_method")
    @classmethod
    def validate_payment_method(cls, value):
        if value is None or value.strip() == "":
            return None

        allowed_methods = {
            "Cash",
            "UPI",
            "Card",
            "Bank Transfer"
        }

        if value not in allowed_methods:
            raise ValueError(
                "Invalid payment method"
            )

        return value

    @field_validator("amount_paid")
    @classmethod
    def validate_amount_paid(cls, value, info):
        total_fee = info.data.get("total_fee")

        if total_fee is not None and value > total_fee:
            raise ValueError(
                "Amount paid cannot be greater than total fee"
            )

        return value


class PaymentUpdate(BaseModel):
    total_fee: Optional[int] = Field(
        default=None,
        gt=0
    )

    amount_paid: Optional[int] = Field(
        default=None,
        ge=0
    )

    payment_method: Optional[str] = Field(
        default=None,
        max_length=50
    )

    payment_notes: Optional[str] = Field(
        default=None,
        max_length=1000
    )

    @field_validator("payment_method")
    @classmethod
    def validate_payment_method(cls, value):
        if value is None or value.strip() == "":
            return None

        allowed_methods = {
            "Cash",
            "UPI",
            "Card",
            "Bank Transfer"
        }

        if value not in allowed_methods:
            raise ValueError(
                "Invalid payment method"
            )

        return value


class PaymentResponse(BaseModel):
    id: int
    enquiry_id: int
    total_fee: int
    amount_paid: int
    balance_amount: int
    payment_status: str
    payment_method: Optional[str]
    payment_notes: Optional[str]
    payment_date: Optional[str]

    class Config:
        from_attributes = True