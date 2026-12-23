from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import require_roles, get_current_user
from app.core.security import hash_password
from app.db.database import get_db
from app.models.models import Doctor, RoleEnum, User
from app.schemas.schemas import DoctorOut, DoctorCreate, DoctorAdminCreate, DoctorAdminUpdate

router = APIRouter(prefix="/api/doctors", tags=["doctors"])


@router.get("", response_model=list[DoctorOut])
def list_doctors(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Doctor).all()


@router.get("/{doctor_id}", response_model=DoctorOut)
def get_doctor(doctor_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor


@router.put("/me", response_model=DoctorOut)
def update_my_profile(
    payload: DoctorCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.doctor)),
):
    doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    doctor.specialization = payload.specialization
    doctor.phone = payload.phone
    db.commit()
    db.refresh(doctor)
    return doctor


@router.post("", response_model=DoctorOut, status_code=status.HTTP_201_CREATED)
def admin_create_doctor(
    payload: DoctorAdminCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.admin)),
):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        full_name=payload.full_name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role=RoleEnum.doctor,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    doctor = Doctor(user_id=new_user.id, specialization=payload.specialization, phone=payload.phone)
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    return doctor


@router.put("/{doctor_id}", response_model=DoctorOut)
def admin_update_doctor(
    doctor_id: int,
    payload: DoctorAdminUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.admin)),
):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    if payload.full_name is not None:
        doctor.user.full_name = payload.full_name
    if payload.specialization is not None:
        doctor.specialization = payload.specialization
    if payload.phone is not None:
        doctor.phone = payload.phone

    db.commit()
    db.refresh(doctor)
    return doctor


@router.delete("/{doctor_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_doctor(
    doctor_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(RoleEnum.admin)),
):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    linked_user = doctor.user
    db.delete(doctor)
    db.commit()
    if linked_user:
        db.delete(linked_user)
        db.commit()
