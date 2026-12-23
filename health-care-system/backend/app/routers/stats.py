from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.db.database import get_db
from app.models.models import Appointment, AppointmentStatus, Doctor, Patient, Prescription, RoleEnum, User
from app.schemas.schemas import AdminStats

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats", response_model=AdminStats)
def get_stats(db: Session = Depends(get_db), user: User = Depends(require_roles(RoleEnum.admin))):
    return AdminStats(
        total_doctors=db.query(Doctor).count(),
        total_patients=db.query(Patient).count(),
        total_appointments=db.query(Appointment).count(),
        pending_appointments=db.query(Appointment).filter(Appointment.status == AppointmentStatus.pending).count(),
        confirmed_appointments=db.query(Appointment).filter(Appointment.status == AppointmentStatus.confirmed).count(),
        completed_appointments=db.query(Appointment).filter(Appointment.status == AppointmentStatus.completed).count(),
        cancelled_appointments=db.query(Appointment).filter(Appointment.status == AppointmentStatus.cancelled).count(),
        total_prescriptions=db.query(Prescription).count(),
    )
