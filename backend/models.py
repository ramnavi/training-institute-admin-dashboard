from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, text
from sqlalchemy.orm import declarative_base

Base = declarative_base()


class Enquiry(Base):
    __tablename__ = "enquiries"

    id = Column(Integer, primary_key=True, autoincrement=True)

    student_name = Column(String(100), nullable=False)

    age = Column(Integer, nullable=False)

    phone = Column(String(15), nullable=False)

    parent_name = Column(String(100), nullable=False)

    batch = Column(String(20), nullable=False)

    experience = Column(String(50), nullable=False)

    message = Column(Text)

    status = Column(
        String,
        default="New",
        nullable=False
    )

    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    follow_up_date = Column(
        TIMESTAMP,
        nullable=True
    )

    admin_notes = Column(
        Text,
        nullable=True
    )


class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, autoincrement=True)

    username = Column(
        String(100),
        unique=True,
        nullable=False
    )

    password_hash = Column(
        String(255),
        nullable=False
    )

    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==================================================
# PAYMENT MODEL
# ==================================================

class Payment(Base):
    __tablename__ = "payments"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    enquiry_id = Column(
        Integer,
        nullable=False
    )

    student_name = Column(
        String(100),
        nullable=False
    )

    total_fee = Column(
        Integer,
        nullable=False
    )

    amount_paid = Column(
        Integer,
        default=0,
        nullable=False
    )

    balance = Column(
        Integer,
        nullable=False
    )

    payment_status = Column(
        String(30),
        default="Pending",
        nullable=False
    )

    payment_method = Column(
        String(50),
        nullable=True
    )

    payment_date = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    notes = Column(
        Text,
        nullable=True
    )

