from database import engine
from models import Enquiry

print("Database engine:", engine)
print("Model loaded:", Enquiry.__tablename__)
print("Database model setup successful!")