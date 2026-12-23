from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_roles, get_current_user
from app.db.database import get_db
from app.models.models import Patient, RoleEnum, User
from app.schemas.schemas import PatientOut, PatientUpdate, PatientAdminUpdate

router = APIRouter(prefix="/api/patients", tags=["patients"])


@router.get("", response_model=list[PatientOut])
def list_patients(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.admin, RoleEnum.doctor)),
):
    return db.query(Patient).all()


@router.get("/me", response_model=PatientOut)
def get_my_profile(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.patient)),
):
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
    return patient


@router.put("/me", response_model=PatientOut)
def update_my_profile(
    payload: PatientUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.patient)),
):
    patient = db.query(Patient).filter(Patient.user_id == user.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(patient, field, value)
    db.commit()
    db.refresh(patient)
    return patient


@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.admin, RoleEnum.doctor)),
):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@router.put("/{patient_id}", response_model=PatientOut)
def admin_update_patient(
    patient_id: int,
    payload: PatientAdminUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.admin)),
):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    data = payload.model_dump(exclude_unset=True)
    if "full_name" in data:
        patient.user.full_name = data.pop("full_name")
    for field, value in data.items():
        setattr(patient, field, value)

    db.commit()
    db.refresh(patient)
    return patient


@router.delete("/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.admin)),
):
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    linked_user = patient.user
    db.delete(patient)
    db.commit()
    if linked_user:
        db.delete(linked_user)
        db.commit()
