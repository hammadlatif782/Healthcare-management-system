"""
Seed the database with 20 dummy patient accounts for demo/testing purposes.
Safe to re-run: skips any email that already exists.

Usage (from backend/ with venv activated):
    python scripts/seed_patients.py

All seeded patients share the password: Password123!
"""

import sys
from datetime import datetime
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.db.database import SessionLocal
from app.core.security import hash_password
from app.models.models import User, Patient, RoleEnum

DEFAULT_PASSWORD = "Password123!"

DUMMY_PATIENTS = [
    {"full_name": "Ayesha Khan", "email": "ayesha.khan@example.com", "gender": "female",
     "phone": "0301-1234501", "address": "House 12, Street 5, Lahore",
     "dob": "1990-03-14", "history": "Mild asthma, uses inhaler occasionally."},
    {"full_name": "Bilal Ahmed", "email": "bilal.ahmed@example.com", "gender": "male",
     "phone": "0301-1234502", "address": "Flat 3B, Model Town, Lahore",
     "dob": "1985-07-22", "history": "Type 2 diabetes, on metformin."},
    {"full_name": "Sara Malik", "email": "sara.malik@example.com", "gender": "female",
     "phone": "0301-1234503", "address": "House 45, DHA Phase 2, Karachi",
     "dob": "1995-11-02", "history": "No known chronic conditions."},
    {"full_name": "Usman Tariq", "email": "usman.tariq@example.com", "gender": "male",
     "phone": "0301-1234504", "address": "Street 9, G-10, Islamabad",
     "dob": "1988-01-30", "history": "Hypertension, monitored monthly."},
    {"full_name": "Fatima Siddiqui", "email": "fatima.siddiqui@example.com", "gender": "female",
     "phone": "0301-1234505", "address": "House 7, Satellite Town, Rawalpindi",
     "dob": "2000-05-18", "history": "Seasonal allergies."},
    {"full_name": "Hamza Sheikh", "email": "hamza.sheikh@example.com", "gender": "male",
     "phone": "0301-1234506", "address": "Flat 12, Gulshan-e-Iqbal, Karachi",
     "dob": "1993-09-09", "history": "Previous fracture in left arm, fully healed."},
    {"full_name": "Zainab Raza", "email": "zainab.raza@example.com", "gender": "female",
     "phone": "0301-1234507", "address": "House 22, Johar Town, Lahore",
     "dob": "1998-12-25", "history": "No known chronic conditions."},
    {"full_name": "Ali Hassan", "email": "ali.hassan@example.com", "gender": "male",
     "phone": "0301-1234508", "address": "Street 14, F-8, Islamabad",
     "dob": "1982-04-11", "history": "High cholesterol, dietary management."},
    {"full_name": "Mehwish Iqbal", "email": "mehwish.iqbal@example.com", "gender": "female",
     "phone": "0301-1234509", "address": "House 3, Bahadurabad, Karachi",
     "dob": "1991-06-07", "history": "Migraine, occasional episodes."},
    {"full_name": "Tariq Javed", "email": "tariq.javed@example.com", "gender": "male",
     "phone": "0301-1234510", "address": "Street 2, Township, Lahore",
     "dob": "1979-02-20", "history": "Arthritis in knees."},
    {"full_name": "Hina Aslam", "email": "hina.aslam@example.com", "gender": "female",
     "phone": "0301-1234511", "address": "House 18, Clifton, Karachi",
     "dob": "1996-10-15", "history": "No known chronic conditions."},
    {"full_name": "Kamran Yousaf", "email": "kamran.yousaf@example.com", "gender": "male",
     "phone": "0301-1234512", "address": "Street 6, Wapda Town, Lahore",
     "dob": "1987-08-03", "history": "Mild lower back pain."},
    {"full_name": "Nadia Pervez", "email": "nadia.pervez@example.com", "gender": "female",
     "phone": "0301-1234513", "address": "House 9, Bani Gala, Islamabad",
     "dob": "1994-01-28", "history": "Iron deficiency anemia."},
    {"full_name": "Imran Qureshi", "email": "imran.qureshi@example.com", "gender": "male",
     "phone": "0301-1234514", "address": "Flat 5, North Nazimabad, Karachi",
     "dob": "1983-03-17", "history": "No known chronic conditions."},
    {"full_name": "Sana Farooq", "email": "sana.farooq@example.com", "gender": "female",
     "phone": "0301-1234515", "address": "House 31, Cantt, Lahore",
     "dob": "1999-07-24", "history": "Lactose intolerance."},
    {"full_name": "Waqas Butt", "email": "waqas.butt@example.com", "gender": "male",
     "phone": "0301-1234516", "address": "Street 11, I-8, Islamabad",
     "dob": "1986-11-12", "history": "Smoker, advised to quit."},
    {"full_name": "Rabia Shahid", "email": "rabia.shahid@example.com", "gender": "female",
     "phone": "0301-1234517", "address": "House 27, PECHS, Karachi",
     "dob": "1992-05-05", "history": "No known chronic conditions."},
    {"full_name": "Faisal Mahmood", "email": "faisal.mahmood@example.com", "gender": "male",
     "phone": "0301-1234518", "address": "Street 4, Faisal Town, Lahore",
     "dob": "1980-09-29", "history": "Controlled hypertension."},
    {"full_name": "Amna Riaz", "email": "amna.riaz@example.com", "gender": "female",
     "phone": "0301-1234519", "address": "House 16, E-11, Islamabad",
     "dob": "1997-02-14", "history": "No known chronic conditions."},
    {"full_name": "Shahzad Anwar", "email": "shahzad.anwar@example.com", "gender": "male",
     "phone": "0301-1234520", "address": "Flat 8, Malir, Karachi",
     "dob": "1984-12-01", "history": "Mild gastritis, on antacids as needed."},
]


def seed():
    db = SessionLocal()
    created, skipped = 0, 0
    try:
        for entry in DUMMY_PATIENTS:
            existing = db.query(User).filter(User.email == entry["email"]).first()
            if existing:
                skipped += 1
                continue

            user = User(
                full_name=entry["full_name"],
                email=entry["email"],
                hashed_password=hash_password(DEFAULT_PASSWORD),
                role=RoleEnum.patient,
            )
            db.add(user)
            db.flush()

            patient = Patient(
                user_id=user.id,
                date_of_birth=datetime.strptime(entry["dob"], "%Y-%m-%d"),
                gender=entry["gender"],
                phone=entry["phone"],
                address=entry["address"],
                medical_history=entry["history"],
            )
            db.add(patient)
            created += 1

        db.commit()
    finally:
        db.close()

    print(f"Seeded {created} new patient(s), skipped {skipped} already-existing email(s).")
    if created:
        print(f"All seeded patients share the password: {DEFAULT_PASSWORD}")


if __name__ == "__main__":
    seed()
