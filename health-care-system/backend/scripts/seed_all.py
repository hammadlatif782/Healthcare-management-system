"""
Seed dummy data into ALL tables: doctors, appointments, and prescriptions
(patients are seeded separately by seed_patients.py).

Safe-ish to re-run:
  - Doctors: skips any email that already exists.
  - Appointments: only creates them the first time (skipped if any appointment
    already exists in the database, to avoid duplicating demo data).
  - Prescriptions: one per "completed" appointment, skipped if one already exists.

Usage (from backend/ with venv activated):
    python scripts/seed_patients.py   # run this first if you haven't
    python scripts/seed_all.py

All seeded doctors share the password: Password123!
"""

import random
import sys
from datetime import datetime, timedelta
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.db.database import SessionLocal
from app.core.security import hash_password
from app.models.models import (
    User, Doctor, Patient, Appointment, Prescription,
    RoleEnum, AppointmentStatus,
)

DEFAULT_PASSWORD = "Password123!"

DUMMY_DOCTORS = [
    {"full_name": "Dr. Omar Farooq", "email": "dr.omar.farooq@example.com",
     "specialization": "Cardiology", "phone": "0311-1000001"},
    {"full_name": "Dr. Nadia Hussain", "email": "dr.nadia.hussain@example.com",
     "specialization": "Dermatology", "phone": "0311-1000002"},
    {"full_name": "Dr. Kashif Raza", "email": "dr.kashif.raza@example.com",
     "specialization": "Orthopedics", "phone": "0311-1000003"},
    {"full_name": "Dr. Saima Noor", "email": "dr.saima.noor@example.com",
     "specialization": "Pediatrics", "phone": "0311-1000004"},
    {"full_name": "Dr. Adeel Shah", "email": "dr.adeel.shah@example.com",
     "specialization": "General Medicine", "phone": "0311-1000005"},
    {"full_name": "Dr. Mariam Yousuf", "email": "dr.mariam.yousuf@example.com",
     "specialization": "Gynecology", "phone": "0311-1000006"},
    {"full_name": "Dr. Faraz Alam", "email": "dr.faraz.alam@example.com",
     "specialization": "ENT Specialist", "phone": "0311-1000007"},
    {"full_name": "Dr. Lubna Tahir", "email": "dr.lubna.tahir@example.com",
     "specialization": "Psychiatry", "phone": "0311-1000008"},
]

REASONS = [
    "Routine checkup", "Fever and body ache", "Follow-up visit", "Chest pain",
    "Skin rash", "Joint pain", "Headache", "Annual physical exam",
    "Blood pressure check", "Allergy consultation", "Stomach ache", "Cough and cold",
]

NOTES = [
    "Patient advised rest and hydration.", "Prescribed medication for 5 days, follow up if symptoms persist.",
    "Recommended blood tests before next visit.", "Condition stable, continue current medication.",
    "Advised lifestyle changes and a follow-up in 2 weeks.",
]

MEDICINES = [
    "Paracetamol 500mg - twice daily", "Amoxicillin 250mg - 3 times daily for 5 days",
    "Ibuprofen 400mg - as needed for pain", "Cetirizine 10mg - once daily",
    "Omeprazole 20mg - once daily before breakfast",
]


def seed_doctors(db):
    created, skipped = 0, 0
    for entry in DUMMY_DOCTORS:
        existing = db.query(User).filter(User.email == entry["email"]).first()
        if existing:
            skipped += 1
            continue
        user = User(
            full_name=entry["full_name"],
            email=entry["email"],
            hashed_password=hash_password(DEFAULT_PASSWORD),
            role=RoleEnum.doctor,
        )
        db.add(user)
        db.flush()
        doctor = Doctor(user_id=user.id, specialization=entry["specialization"], phone=entry["phone"])
        db.add(doctor)
        created += 1
    db.commit()
    print(f"Doctors: {created} created, {skipped} already existed.")


def seed_appointments_and_prescriptions(db):
    if db.query(Appointment).count() > 0:
        print("Appointments already exist in the database - skipping appointment/prescription seeding.")
        return

    doctors = db.query(Doctor).all()
    patients = db.query(Patient).all()
    if not doctors or not patients:
        print("No doctors or patients found - cannot seed appointments.")
        return

    statuses = [
        AppointmentStatus.pending, AppointmentStatus.confirmed,
        AppointmentStatus.completed, AppointmentStatus.cancelled,
    ]
    rng = random.Random(42)
    created_appointments = 0
    created_prescriptions = 0

    for patient in patients:
        num_appointments = rng.choice([1, 1, 2])
        for _ in range(num_appointments):
            doctor = rng.choice(doctors)
            days_offset = rng.randint(-20, 20)
            appt_date = datetime.utcnow().replace(hour=rng.choice([9, 10, 11, 14, 15, 16]), minute=0, second=0, microsecond=0) + timedelta(days=days_offset)
            status = rng.choices(statuses, weights=[2, 2, 3, 1])[0]

            appointment = Appointment(
                patient_id=patient.id,
                doctor_id=doctor.id,
                appointment_date=appt_date,
                status=status,
                reason=rng.choice(REASONS),
            )
            db.add(appointment)
            db.flush()
            created_appointments += 1

            if status == AppointmentStatus.completed:
                prescription = Prescription(
                    appointment_id=appointment.id,
                    patient_id=patient.id,
                    notes=rng.choice(NOTES),
                    medicines=rng.choice(MEDICINES),
                )
                db.add(prescription)
                created_prescriptions += 1

    db.commit()
    print(f"Appointments: {created_appointments} created.")
    print(f"Prescriptions: {created_prescriptions} created (for completed appointments).")


def seed():
    db = SessionLocal()
    try:
        seed_doctors(db)
        seed_appointments_and_prescriptions(db)
    finally:
        db.close()
    print(f"\nAll seeded doctors share the password: {DEFAULT_PASSWORD}")


if __name__ == "__main__":
    seed()
