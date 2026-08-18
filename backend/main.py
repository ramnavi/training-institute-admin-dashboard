from datetime import datetime

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from database import SessionLocal
from models import Enquiry, Admin, Payment
from payment_routes import router as payment_router


app = FastAPI()


# ==================================================
# JWT SETTINGS
# ==================================================

SECRET_KEY = "thunder-sports-club-development-secret"

ALGORITHM = "HS256"


# ==================================================
# PASSWORD HASHING
# ==================================================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# ==================================================
# HTTP BEARER SECURITY
# ==================================================

security = HTTPBearer()


# ==================================================
# CORS CONFIGURATION
# ==================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5193",
        "http://localhost:5193"
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# ==================================================
# DATABASE SESSION
# ==================================================

def get_db():

    db = SessionLocal()

    try:

        yield db

    finally:

        db.close()


# ==================================================
# ENQUIRY REQUEST MODEL
# ==================================================

class EnquiryCreate(BaseModel):
    student_name: str
    age: int
    phone: str
    parent_name: str
    batch: str
    experience: str
    message: str = ""


# ==================================================
# STATUS UPDATE REQUEST MODEL
# ==================================================

class EnquiryStatusUpdate(BaseModel):

    status: str


# ==================================================
# FOLLOW-UP UPDATE REQUEST MODEL
# ==================================================

class EnquiryFollowUpUpdate(BaseModel):

    follow_up_date: datetime | None = None

    admin_notes: str | None = None


# ==================================================
# ADMIN LOGIN REQUEST MODEL
# ==================================================

class AdminLogin(BaseModel):

    username: str

    password: str


# ==================================================
# ADMIN CREATE REQUEST MODEL
# ==================================================

class AdminCreate(BaseModel):

    username: str

    password: str

# ==================================================
# PHASE 5 - PAYMENT REQUEST MODELS
# ==================================================

class PaymentCreate(BaseModel):

    enquiry_id: int

    total_fee: int

    amount_paid: int = 0

    payment_method: str | None = None

    notes: str | None = None


class PaymentUpdate(BaseModel):

    total_fee: int | None = None

    amount_paid: int | None = None

    payment_method: str | None = None

    notes: str | None = None


# ==================================================
# HOME API
# ==================================================

@app.get("/")
def home():

    return {
        "message": "Thunder Sports Club API is running"
    }


# ==================================================
# CREATE ENQUIRY
# ==================================================

@app.post("/api/enquiries")
def create_enquiry(

    enquiry: EnquiryCreate,

    db: Session = Depends(get_db)

):

    new_enquiry = Enquiry(

        student_name=enquiry.student_name,

        age=enquiry.age,

        phone=enquiry.phone,

        parent_name=enquiry.parent_name,

        batch=enquiry.batch,

        experience=enquiry.experience,

        message=enquiry.message

    )

    db.add(new_enquiry)

    db.commit()

    db.refresh(new_enquiry)

    return {

        "message": "Enquiry submitted successfully",

        "enquiry_id": new_enquiry.id,

        "status": new_enquiry.status

    }


# ==================================================
# VERIFY JWT TOKEN
# ==================================================

def verify_token(

    credentials: HTTPAuthorizationCredentials = Depends(security)

):

    token = credentials.credentials

    try:

        payload = jwt.decode(

            token,

            SECRET_KEY,

            algorithms=[ALGORITHM]

        )

        return payload

    except Exception:

        raise HTTPException(

            status_code=401,

            detail="Invalid or expired token"

        )


# ==================================================
# GET ENQUIRIES
# ADMIN ONLY
# ==================================================

@app.get("/api/enquiries")
def get_enquiries(

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    enquiries = (

        db.query(Enquiry)

        .order_by(
            Enquiry.created_at.desc()
        )

        .all()

    )

    return enquiries


# ==================================================
# UPDATE ENQUIRY STATUS
# ADMIN ONLY
# ==================================================

@app.put("/api/enquiries/{enquiry_id}/status")
def update_enquiry_status(

    enquiry_id: int,

    status_data: EnquiryStatusUpdate,

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    # ----------------------------------------------
    # FIND ENQUIRY
    # ----------------------------------------------

    enquiry = (

        db.query(Enquiry)

        .filter(
            Enquiry.id == enquiry_id
        )

        .first()

    )

    # ----------------------------------------------
    # ENQUIRY NOT FOUND
    # ----------------------------------------------

    if not enquiry:

        raise HTTPException(

            status_code=404,

            detail="Enquiry not found"

        )

    # ----------------------------------------------
    # NORMALIZE STATUS
    # ----------------------------------------------

    new_status = (

        status_data.status

        .strip()

        .lower()

    )

    # ----------------------------------------------
    # ALLOWED STATUSES
    # ----------------------------------------------

    allowed_statuses = {

        "new": "New",

        "contacted": "Contacted",

        "converted": "Converted",

        "closed": "Closed"

    }

    # ----------------------------------------------
    # VALIDATE STATUS
    # ----------------------------------------------

    if new_status not in allowed_statuses:

        raise HTTPException(

            status_code=400,

            detail=(
                "Invalid status. Allowed statuses: "
                "New, Contacted, Converted, Closed"
            )

        )

    # ----------------------------------------------
    # UPDATE STATUS
    # ----------------------------------------------

    enquiry.status = allowed_statuses[new_status]

    db.commit()

    db.refresh(enquiry)

    # ----------------------------------------------
    # SUCCESS RESPONSE
    # ----------------------------------------------

    return {

        "success": True,

        "message": "Enquiry status updated successfully",

        "enquiry_id": enquiry.id,

        "status": enquiry.status

    }


# ==================================================
# UPDATE ENQUIRY FOLLOW-UP
# ADMIN ONLY
# ==================================================

@app.put("/api/enquiries/{enquiry_id}/follow-up")
def update_enquiry_follow_up(

    enquiry_id: int,

    follow_up_data: EnquiryFollowUpUpdate,

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    # ----------------------------------------------
    # FIND ENQUIRY
    # ----------------------------------------------

    enquiry = (

        db.query(Enquiry)

        .filter(
            Enquiry.id == enquiry_id
        )

        .first()

    )

    # ----------------------------------------------
    # ENQUIRY NOT FOUND
    # ----------------------------------------------

    if not enquiry:

        raise HTTPException(

            status_code=404,

            detail="Enquiry not found"

        )

    # ----------------------------------------------
    # UPDATE FOLLOW-UP DATE
    # ----------------------------------------------

    enquiry.follow_up_date = follow_up_data.follow_up_date

    # ----------------------------------------------
    # UPDATE ADMIN NOTES
    # ----------------------------------------------

    enquiry.admin_notes = follow_up_data.admin_notes

    # ----------------------------------------------
    # SAVE CHANGES
    # ----------------------------------------------

    try:

        db.commit()

        db.refresh(enquiry)

    except Exception:

        db.rollback()

        raise HTTPException(

            status_code=500,

            detail="Failed to save follow-up information"

        )

    # ----------------------------------------------
    # SUCCESS RESPONSE
    # ----------------------------------------------

    return {

        "success": True,

        "message": "Follow-up information updated successfully",

        "enquiry_id": enquiry.id,

        "follow_up_date": enquiry.follow_up_date,

        "admin_notes": enquiry.admin_notes

    }


# ==================================================
# DELETE ENQUIRY
# ADMIN ONLY
# ==================================================

@app.delete("/api/enquiries/{enquiry_id}")
def delete_enquiry(

    enquiry_id: int,

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    # ----------------------------------------------
    # FIND ENQUIRY
    # ----------------------------------------------

    enquiry = (

        db.query(Enquiry)

        .filter(
            Enquiry.id == enquiry_id
        )

        .first()

    )

    # ----------------------------------------------
    # ENQUIRY NOT FOUND
    # ----------------------------------------------

    if not enquiry:

        raise HTTPException(

            status_code=404,

            detail="Enquiry not found"

        )

    # ----------------------------------------------
    # DELETE
    # ----------------------------------------------

    db.delete(enquiry)

    db.commit()

    # ----------------------------------------------
    # SUCCESS RESPONSE
    # ----------------------------------------------

    return {

        "success": True,

        "message": "Enquiry deleted successfully",

        "enquiry_id": enquiry_id

    }


# ==================================================
# CREATE NEW ADMIN
# ADMIN ONLY
# ==================================================

@app.post("/api/admin/signup")
def create_admin(

    admin_data: AdminCreate,

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    # ----------------------------------------------
    # VERIFY CURRENT ADMIN
    # ----------------------------------------------

    admin_id = token_data.get("admin_id")

    if not admin_id:

        raise HTTPException(
            status_code=401,
            detail="Invalid admin token"
        )


    # ----------------------------------------------
    # CHECK ADMIN EXISTS
    # ----------------------------------------------

    current_admin = (

        db.query(Admin)

        .filter(
            Admin.id == admin_id
        )

        .first()

    )


    if not current_admin:

        raise HTTPException(
            status_code=401,
            detail="Admin account no longer exists"
        )


    # ----------------------------------------------
    # CLEAN USERNAME
    # ----------------------------------------------

    username = admin_data.username.strip()


    # ----------------------------------------------
    # VALIDATE USERNAME
    # ----------------------------------------------

    if len(username) < 3:

        raise HTTPException(
            status_code=400,
            detail="Username must contain at least 3 characters"
        )


    # ----------------------------------------------
    # VALIDATE PASSWORD
    # ----------------------------------------------

    if len(admin_data.password) < 6:

        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 6 characters"
        )


    # ----------------------------------------------
    # CHECK DUPLICATE USERNAME
    # ----------------------------------------------

    existing_admin = (

        db.query(Admin)

        .filter(
            Admin.username == username
        )

        .first()

    )


    if existing_admin:

        raise HTTPException(
            status_code=409,
            detail="Username already exists"
        )


    # ----------------------------------------------
    # HASH PASSWORD
    # ----------------------------------------------

    password_hash = pwd_context.hash(
        admin_data.password
    )


    # ----------------------------------------------
    # CREATE ADMIN
    # ----------------------------------------------

    new_admin = Admin(

        username=username,

        password_hash=password_hash

    )


    db.add(new_admin)


    # ----------------------------------------------
    # SAVE TO DATABASE
    # ----------------------------------------------

    try:

        db.commit()

        db.refresh(new_admin)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to create admin account"
        )


    # ----------------------------------------------
    # SUCCESS RESPONSE
    # ----------------------------------------------

    return {

        "success": True,

        "message": "Admin account created successfully",

        "admin_id": new_admin.id,

        "username": new_admin.username

    }


# ==================================================
# ADMIN LOGIN
# ==================================================

@app.post("/api/admin/login")
def admin_login(

    login: AdminLogin,

    db: Session = Depends(get_db)

):

    # ----------------------------------------------
    # FIND ADMIN
    # ----------------------------------------------

    admin = (

        db.query(Admin)

        .filter(
            Admin.username == login.username
        )

        .first()

    )

    # ----------------------------------------------
    # USERNAME DOES NOT EXIST
    # ----------------------------------------------

    if not admin:

        return {

            "success": False,

            "message": "Invalid username or password"

        }

    # ----------------------------------------------
    # VERIFY PASSWORD
    # ----------------------------------------------

    password_correct = pwd_context.verify(

        login.password,

        admin.password_hash

    )

    # ----------------------------------------------
    # PASSWORD INCORRECT
    # ----------------------------------------------

    if not password_correct:

        return {

            "success": False,

            "message": "Invalid username or password"

        }

    # ----------------------------------------------
    # CREATE JWT TOKEN
    # ----------------------------------------------

    token = jwt.encode(

        {

            "admin_id": admin.id,

            "username": admin.username

        },

        SECRET_KEY,

        algorithm=ALGORITHM

    )

    # ----------------------------------------------
    # LOGIN SUCCESS
    # ----------------------------------------------

    return {

        "success": True,

        "message": "Login successful",

        "access_token": token,

        "token_type": "bearer"

    }


# ==================================================
# CREATE PAYMENT
# ADMIN ONLY
# ==================================================

@app.post("/api/payments")
def create_payment(

    payment_data: PaymentCreate,

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    # ----------------------------------------------
    # FIND STUDENT ENQUIRY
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
            detail="Student enquiry not found"
        )


    # ----------------------------------------------
    # VALIDATE AMOUNTS
    # ----------------------------------------------

    if payment_data.total_fee <= 0:

        raise HTTPException(
            status_code=400,
            detail="Total fee must be greater than 0"
        )


    if payment_data.amount_paid < 0:

        raise HTTPException(
            status_code=400,
            detail="Amount paid cannot be negative"
        )


    if payment_data.amount_paid > payment_data.total_fee:

        raise HTTPException(
            status_code=400,
            detail="Amount paid cannot exceed total fee"
        )


    # ----------------------------------------------
    # CALCULATE BALANCE
    # ----------------------------------------------

    balance = (
        payment_data.total_fee -
        payment_data.amount_paid
    )


    # ----------------------------------------------
    # DETERMINE PAYMENT STATUS
    # ----------------------------------------------

    if payment_data.amount_paid == 0:

        payment_status = "Pending"

    elif payment_data.amount_paid < payment_data.total_fee:

        payment_status = "Partial"

    else:

        payment_status = "Paid"


    # ----------------------------------------------
    # CREATE PAYMENT
    # ----------------------------------------------

    new_payment = Payment(

        enquiry_id=payment_data.enquiry_id,

        student_name=enquiry.student_name,

        total_fee=payment_data.total_fee,

        amount_paid=payment_data.amount_paid,

        balance=balance,

        payment_status=payment_status,

        payment_method=payment_data.payment_method,

        notes=payment_data.notes

    )


    db.add(new_payment)


    # ----------------------------------------------
    # SAVE
    # ----------------------------------------------

    try:

        db.commit()

        db.refresh(new_payment)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to create payment"
        )


    # ----------------------------------------------
    # SUCCESS
    # ----------------------------------------------

    return {

        "success": True,

        "message": "Payment created successfully",

        "payment_id": new_payment.id,

        "student_name": new_payment.student_name,

        "total_fee": new_payment.total_fee,

        "amount_paid": new_payment.amount_paid,

        "balance": new_payment.balance,

        "payment_status": new_payment.payment_status

    }


# ==================================================
# GET PAYMENTS
# ADMIN ONLY
# ==================================================

@app.get("/api/payments")
def get_payments(

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    payments = (

        db.query(Payment)

        .order_by(
            Payment.payment_date.desc()
        )

        .all()

    )

    return payments

# ==================================================
# PHASE 5 - PAYMENT STATISTICS
# ADMIN ONLY
# ==================================================

@app.get("/api/payments/statistics")
def get_payment_statistics(

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    payments = (
        db.query(Payment)
        .all()
    )

    total_fee = sum(
        payment.total_fee
        for payment in payments
    )

    total_collected = sum(
        payment.amount_paid
        for payment in payments
    )

    total_pending = sum(
        payment.balance
        for payment in payments
    )

    total_records = len(payments)

    return {

        "success": True,

        "total_fee": total_fee,

        "total_collected": total_collected,

        "total_pending": total_pending,

        "total_payment_records": total_records

    }

# ==================================================
# UPDATE PAYMENT
# ADMIN ONLY
# ==================================================

@app.put("/api/payments/{payment_id}")
def update_payment(

    payment_id: int,

    payment_data: PaymentUpdate,

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

):

    # ----------------------------------------------
    # FIND PAYMENT
    # ----------------------------------------------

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
    # USE EXISTING VALUES IF NOT PROVIDED
    # ----------------------------------------------

    total_fee = (
        payment_data.total_fee
        if payment_data.total_fee is not None
        else payment.total_fee
    )

    amount_paid = (
        payment_data.amount_paid
        if payment_data.amount_paid is not None
        else payment.amount_paid
    )


    # ----------------------------------------------
    # VALIDATE TOTAL FEE
    # ----------------------------------------------

    if total_fee <= 0:

        raise HTTPException(
            status_code=400,
            detail="Total fee must be greater than 0"
        )


    # ----------------------------------------------
    # VALIDATE AMOUNT PAID
    # ----------------------------------------------

    if amount_paid < 0:

        raise HTTPException(
            status_code=400,
            detail="Amount paid cannot be negative"
        )


    # ----------------------------------------------
    # PREVENT OVERPAYMENT
    # ----------------------------------------------

    if amount_paid > total_fee:

        raise HTTPException(
            status_code=400,
            detail="Amount paid cannot exceed total fee"
        )


    # ----------------------------------------------
    # CALCULATE BALANCE
    # ----------------------------------------------

    balance = total_fee - amount_paid


    # ----------------------------------------------
    # DETERMINE PAYMENT STATUS
    # ----------------------------------------------

    if amount_paid == 0:

        payment_status = "Pending"

    elif amount_paid < total_fee:

        payment_status = "Partial"

    else:

        payment_status = "Paid"


    # ----------------------------------------------
    # UPDATE PAYMENT
    # ----------------------------------------------

    payment.total_fee = total_fee

    payment.amount_paid = amount_paid

    payment.balance = balance

    payment.payment_status = payment_status


    # ----------------------------------------------
    # UPDATE OPTIONAL FIELDS
    # ----------------------------------------------

    if payment_data.payment_method is not None:

        payment.payment_method = (
            payment_data.payment_method
        )


    if payment_data.notes is not None:

        payment.notes = payment_data.notes


    # ----------------------------------------------
    # SAVE CHANGES
    # ----------------------------------------------

    try:

        db.commit()

        db.refresh(payment)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to update payment"
        )


    # ----------------------------------------------
    # SUCCESS RESPONSE
    # ----------------------------------------------

    return {

        "success": True,

        "message": "Payment updated successfully",

        "payment_id": payment.id,

        "student_name": payment.student_name,

        "total_fee": payment.total_fee,

        "amount_paid": payment.amount_paid,

        "balance": payment.balance,

        "payment_status": payment.payment_status,

        "payment_method": payment.payment_method,

        "notes": payment.notes

    }


# ==================================================
# DELETE PAYMENT
# ADMIN ONLY
# ==================================================

@app.delete("/api/payments/{payment_id}")
def delete_payment(

    payment_id: int,

    db: Session = Depends(get_db),

    token_data: dict = Depends(verify_token)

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


    try:

        db.commit()

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to delete payment"
        )


    return {

        "success": True,

        "message": "Payment deleted successfully",

        "payment_id": payment_id

    }

