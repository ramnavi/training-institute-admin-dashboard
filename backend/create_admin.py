from database import SessionLocal
from models import Admin
from passlib.context import CryptContext


pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


db = SessionLocal()

try:

    username = "admin"
    password = "Thunder@123"

    password_hash = pwd_context.hash(password)

    admin = Admin(
        username=username,
        password_hash=password_hash
    )

    db.add(admin)
    db.commit()
    db.refresh(admin)

    print("Admin created successfully!")
    print("Username:", admin.username)
    print("Admin ID:", admin.id)

except Exception as e:

    db.rollback()
    print("Error:", e)

finally:

    db.close()