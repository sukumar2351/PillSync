from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.refill_models import RefillPrediction
from app.models.dosage_analysis_models import DosageAnalysisResult, AdherenceMetric
from app.models.user_models import Notification, User, PatientProfile, CaregiverProfile
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api", tags=["Milestone-3 APIs"])

def verify_patient_access(db: Session, current_user: User, patient_id: Optional[int]) -> int:
    """Helper to verify and return the target user ID based on role-based access control."""
    if not patient_id:
        return current_user.id

    if current_user.role.name == "patient":
        if patient_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Patients can only access their own data."
            )
        return current_user.id

    elif current_user.role.name == "caregiver":
        cg_profile = db.query(CaregiverProfile).filter(CaregiverProfile.user_id == current_user.id).first()
        if not cg_profile:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Caregiver profile not found.")
        
        patient_profile = db.query(PatientProfile).filter(
            PatientProfile.user_id == patient_id,
            PatientProfile.caregiver_id == cg_profile.id
        ).first()
        
        if not patient_profile:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. This patient is not assigned to you."
            )
        return patient_id

    elif current_user.role.name == "admin":
        return patient_id

    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Unauthorized role access.")

@router.get("/refill/predictions")
def get_refill_predictions(
    patient_id: Optional[int] = None,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Return all refill predictions for the targeted patient."""
    target_user_id = verify_patient_access(db, current_user, patient_id)
    results = db.query(RefillPrediction).filter(RefillPrediction.user_id == target_user_id).all()
    return {"predictions": [
        {
            "id": r.id,
            "user_id": r.user_id,
            "medicine_id": r.medicine_id,
            "remaining_quantity": r.remaining_quantity,
            "expected_finish_date": r.expected_finish_date,
            "predicted_refill_date": r.predicted_refill_date,
        } for r in results
    ]}

@router.get("/dosage-analysis")
def get_dosage_analysis(
    patient_id: Optional[int] = None,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Return all dosage analysis results for the targeted patient."""
    target_user_id = verify_patient_access(db, current_user, patient_id)
    results = db.query(DosageAnalysisResult).filter(DosageAnalysisResult.user_id == target_user_id).all()
    return {"analysis_results": [
        {
            "id": r.id,
            "user_id": r.user_id,
            "medicine_id": r.medicine_id,
            "severity": r.severity,
            "issue": r.issue,
            "details": r.details,
        } for r in results
    ]}

@router.get("/analytics/adherence")
def get_adherence_analytics(
    patient_id: Optional[int] = None,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Return historical adherence metrics for the targeted patient."""
    target_user_id = verify_patient_access(db, current_user, patient_id)
    metrics = db.query(AdherenceMetric).filter(AdherenceMetric.user_id == target_user_id).first()
    if not metrics:
        return {"adherence": []}
        
    return {"adherence": [
        {
            "id": metrics.id,
            "user_id": metrics.user_id,
            "total_doses": metrics.total_doses,
            "taken": metrics.taken,
            "missed": metrics.missed,
            "late": metrics.late,
            "adherence_pct": metrics.adherence_pct,
            "current_streak": metrics.current_streak,
            "longest_streak": metrics.longest_streak,
            "calculated_at": metrics.calculated_at
        }
    ]}

