from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr

from app.models.models import RoleEnum, AppointmentStatus


# ---------- Auth ----------
class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: RoleEnum = RoleEnum.patient


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: RoleEnum

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Doctor ----------
class DoctorCreate(BaseModel):
    specialization: str
    phone: Optional[str] = None


class DoctorAdminCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    specialization: str
    phone: Optional[str] = None


class DoctorAdminUpdate(BaseModel):
    full_name: Optional[str] = None
    specialization: Optional[str] = None
    phone: Optional[str] = None


class DoctorOut(BaseModel):
    id: int
    specialization: str
    phone: Optional[str]
    user: UserOut

    class Config:
        from_attributes = True


# ---------- Patient ----------
class PatientUpdate(BaseModel):
    date_of_birth: Optional[datetime] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    medical_history: Optional[str] = None


class PatientAdminUpdate(BaseModel):
    full_name: Optional[str] = None
    date_of_birth: Optional[datetime] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    medical_history: Optional[str] = None


class PatientOut(BaseModel):
    id: int
    date_of_birth: Optional[datetime]
    gender: Optional[str]
    phone: Optional[str]
    address: Optional[str]
    medical_history: Optional[str]
    user: UserOut

    class Config:
        from_attributes = True


# ---------- Appointment ----------
class AppointmentCreate(BaseModel):
    doctor_id: int
    appointment_date: datetime
    reason: Optional[str] = None


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus


class AppointmentAdminUpdate(BaseModel):
    doctor_id: Optional[int] = None
    appointment_date: Optional[datetime] = None
    reason: Optional[str] = None
    status: Optional[AppointmentStatus] = None


class AppointmentOut(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    appointment_date: datetime
    status: AppointmentStatus
    reason: Optional[str]
    patient_name: Optional[str] = None
    doctor_name: Optional[str] = None

    class Config:
        from_attributes = True


# ---------- Prescription ----------
class PrescriptionCreate(BaseModel):
    appointment_id: int
    notes: str
    medicines: Optional[str] = None


class PrescriptionOut(BaseModel):
    id: int
    appointment_id: int
    patient_id: int
    notes: str
    medicines: Optional[str]
    created_at: datetime
    patient_name: Optional[str] = None
    doctor_name: Optional[str] = None

    class Config:
        from_attributes = True


# ---------- Admin stats ----------
class AdminStats(BaseModel):
    total_doctors: int
    total_patients: int
    total_appointments: int
    pending_appointments: int
    confirmed_appointments: int
    completed_appointments: int
    cancelled_appointments: int
    total_prescriptions: int
