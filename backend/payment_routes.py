from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Payment, Enquiry
from payment_schemas import (
    PaymentCreate,
    PaymentUpdate
)


router = APIRouter(
    prefix="/api/payments",
    tags=["Payments"]
)


# ==================================================
# DATABASE DEPENDENCY
# ==================================================

def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# ==================================================
# PAYMENT CALCULATION
# ==================================================

def calculate_payment_status(
    total_fee: int,
    amount_paid: int
):
    balance_amount = total_fee - amount_paid

    if amount_paid == 0:
        payment_status = "Pending"

    elif amount_paid < total_fee:
        payment_status = "Partial"

    else:
        payment_status = "Paid"

    return balance_amount, payment_status


# ==================================================
# ADD PAYMENT
# ==================================================

@router.post(
    "",
    status_code=status.HTTP_201_CREATED
)
def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db)
):

    # ----------------------------------------------
    # CHECK ENQUIRY
    # ----------------------------------------------

    enquiry = (
        db.query(Enquiry)
        .filter(
            Enquiry.id == payment_data.enquiry_id
        )
        .first()
    )

    if not enquiry:

        raise HTTPException(
            status_code=404,
            detail="Enquiry not found"
        )


    # ----------------------------------------------
    # CALCULATE PAYMENT
    # ----------------------------------------------

    balance_amount, payment_status = (
        calculate_payment_status(
            payment_data.total_fee,
            payment_data.amount_paid
        )
    )


    # ----------------------------------------------
    # CREATE PAYMENT
    # ----------------------------------------------

    payment = Payment(

        enquiry_id=payment_data.enquiry_id,

        total_fee=payment_data.total_fee,

        amount_paid=payment_data.amount_paid,

        balance_amount=balance_amount,

        payment_status=payment_status,

        payment_method=payment_data.payment_method,

        payment_notes=payment_data.payment_notes
    )


    db.add(payment)

    db.commit()

    db.refresh(payment)


    return {
        "success": True,
        "message": "Payment added successfully",
        "payment": payment
    }


# ==================================================
# LIST PAYMENTS
# ==================================================

@router.get("")
def get_payments(
    db: Session = Depends(get_db)
):

    payments = (
        db.query(Payment)
        .order_by(
            Payment.id.desc()
        )
        .all()
    )


    result = []


    for payment in payments:

        enquiry = (
            db.query(Enquiry)
            .filter(
                Enquiry.id ==
                payment.enquiry_id
            )
            .first()
        )


        result.append({

            "id": payment.id,

            "enquiry_id":
                payment.enquiry_id,

            "student_name":
                enquiry.student_name
                if enquiry
                else "Unknown",

            "total_fee":
                payment.total_fee,

            "amount_paid":
                payment.amount_paid,

            "balance_amount":
                payment.balance_amount,

            "payment_status":
                payment.payment_status,

            "payment_method":
                payment.payment_method,

            "payment_notes":
                payment.payment_notes,

            "payment_date":
                payment.payment_date
        })


    return result


# ==================================================
# GET SINGLE PAYMENT
# ==================================================

@router.get("/{payment_id}")
def get_payment(
    payment_id: int,
    db: Session = Depends(get_db)
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.id == payment_id
        )
        .first()
    )


    if not payment:

        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )


    enquiry = (
        db.query(Enquiry)
        .filter(
            Enquiry.id ==
            payment.enquiry_id
        )
        .first()
    )


    return {

        "id": payment.id,

        "enquiry_id":
            payment.enquiry_id,

        "student_name":
            enquiry.student_name
            if enquiry
            else "Unknown",

        "total_fee":
            payment.total_fee,

        "amount_paid":
            payment.amount_paid,

        "balance_amount":
            payment.balance_amount,

        "payment_status":
            payment.payment_status,

        "payment_method":
            payment.payment_method,

        "payment_notes":
            payment.payment_notes,

        "payment_date":
            payment.payment_date
    }


# ==================================================
# UPDATE PAYMENT
# ==================================================

@router.put("/{payment_id}")
def update_payment(
    payment_id: int,
    payment_data: PaymentUpdate,
    db: Session = Depends(get_db)
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.id == payment_id
        )
        .first()
    )


    if not payment:

        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )


    # ----------------------------------------------
    # UPDATE PROVIDED VALUES
    # ----------------------------------------------

    if payment_data.total_fee is not None:

        payment.total_fee = (
            payment_data.total_fee
        )


    if payment_data.amount_paid is not None:

        payment.amount_paid = (
            payment_data.amount_paid
        )


    if payment_data.payment_method is not None:

        payment.payment_method = (
            payment_data.payment_method
        )


    if payment_data.payment_notes is not None:

        payment.payment_notes = (
            payment_data.payment_notes
        )


    # ----------------------------------------------
    # VALIDATE PAYMENT AMOUNT
    # ----------------------------------------------

    if payment.amount_paid > payment.total_fee:

        raise HTTPException(
            status_code=400,
            detail=(
                "Amount paid cannot be "
                "greater than total fee"
            )
        )


    # ----------------------------------------------
    # RECALCULATE
    # ----------------------------------------------

    (
        payment.balance_amount,
        payment.payment_status
    ) = calculate_payment_status(

        payment.total_fee,

        payment.amount_paid
    )


    db.commit()

    db.refresh(payment)


    return {

        "success": True,

        "message":
            "Payment updated successfully",

        "payment": payment
    }


# ==================================================
# DELETE PAYMENT
# ==================================================

@router.delete("/{payment_id}")
def delete_payment(
    payment_id: int,
    db: Session = Depends(get_db)
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.id == payment_id
        )
        .first()
    )


    if not payment:

        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )


    db.delete(payment)

    db.commit()


    return {

        "success": True,

        "message":
            "Payment deleted successfully",

        "payment_id":
            payment_id
    }