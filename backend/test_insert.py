from database import SessionLocal
from models import Enquiry

db = SessionLocal()

try:
    test_enquiry = Enquiry(
        student_name="Python Test",
        age=15,
        phone="9999999999",
        parent_name="Test Parent",
        batch="Morning",
        experience="Beginner",
        message="Testing direct database insertion"
    )

    db.add(test_enquiry)
    db.commit()
    db.refresh(test_enquiry)

    print("INSERT SUCCESSFUL")
    print("New ID:", test_enquiry.id)
    print("Created at:", test_enquiry.created_at)

except Exception as e:
    db.rollback()
    print("INSERT FAILED")
    print(e)

finally:
    db.close()