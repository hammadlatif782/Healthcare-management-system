from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_roles, get_current_user
from app.db.database import get_db
from app.models.models import Appointment, Doctor, Patient, Prescription, RoleEnum, User
from app.schemas.schemas import PrescriptionCreate, PrescriptionOut

router = APIRouter(prefix="/api/prescriptions", tags=["prescriptions"])


@router.post("", response_model=PrescriptionOut)
def create_prescription(
    payload: PrescriptionCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.doctor)),
):
    appointment = db.query(Appointment).filter(Appointment.id == payload.appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
    if appointment.doctor_id != doctor.id:
        raise HTTPException(status_code=403, detail="Not your appointment")

    prescription = Prescription(
        appointment_id=appointment.id,
        patient_id=appointment.patient_id,
        notes=payload.notes,
        medicines=payload.medicines,
    )
    db.add(prescription)
    db.commit()
    db.refresh(prescription)
    return prescription


@router.get("", response_model=list[PrescriptionOut])
def list_prescriptions(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role == RoleEnum.patient:
        patient = db.query(Patient).filter(Patient.user_id == user.id).first()
        return db.query(Prescription).filter(Prescription.patient_id == patient.id).all()
    if user.role == RoleEnum.doctor:
        doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
        appointment_ids = [a.id for a in doctor.appointments]
        return db.query(Prescription).filter(Prescription.appointment_id.in_(appointment_ids)).all()
    return db.query(Prescription).all()


@router.delete("/{prescription_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prescription(
    prescription_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.admin)),
):
    prescription = db.query(Prescription).filter(Prescription.id == prescription_id).first()
    if not prescription:
        raise HTTPException(status_code=404, detail="Prescription not found")
    db.delete(prescription)
    db.commit()
