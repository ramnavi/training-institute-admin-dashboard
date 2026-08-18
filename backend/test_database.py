from database import engine

print("Database URL:")
print(engine.url)

with engine.connect() as connection:
    result = connection.exec_driver_sql("SELECT DATABASE()")
    print("Connected database:", result.scalar())

    result = connection.exec_driver_sql(
        "SELECT COUNT(*) FROM enquiries"
    )
    print("Number of enquiries:", result.scalar())