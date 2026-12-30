from fastapi import APIRouter, Depends
from database import cases_col, progress_col, submissions_col
from services.auth import get_current_user

router = APIRouter(prefix="/api", tags=["dashboard"])


@router.get("/dashboard")
def get_dashboard(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    total_cases = cases_col.count_documents({})
    submissions = list(
        submissions_col.find({"user_id": user_id}, {"_id": 0}).sort("submitted_at", -1)
    )
    progress_list = list(progress_col.find({"user_id": user_id}, {"_id": 0}))

    completed_case_ids = {s["case_id"] for s in submissions}
    active_case_ids = {
        p["case_id"] for p in progress_list if p["case_id"] not in completed_case_ids
    }

    avg_score = (
        round(sum(s["score"] for s in submissions) / len(submissions))
        if submissions
        else 0
    )
    inspected_total = sum(
        len(p.get("inspected_evidence_ids", [])) for p in progress_list
    )

    recent_activity = []
    for s in submissions[:5]:
        recent_activity.append(
            {
                "type": "submission",
                "case_id": s["case_id"],
                "title": f"Submitted {s['case_title']}",
                "detail": f"Score: {s['score']}%",
                "timestamp": s["submitted_at"],
            }
        )
    for p in progress_list[:5]:
        if p.get("updated_at"):
            recent_activity.append(
                {
                    "type": "notes",
                    "case_id": p["case_id"],
                    "title": f"Updated case notes ({p['case_id']})",
                    "detail": f"{len(p.get('inspected_evidence_ids', []))} artifacts inspected",
                    "timestamp": p["updated_at"],
                }
            )
    recent_activity.sort(key=lambda x: x["timestamp"], reverse=True)

    return {
        "stats": {
            "total_cases": total_cases,
            "active_cases": len(active_case_ids),
            "completed_cases": len(completed_case_ids),
            "average_accuracy": avg_score,
            "evidence_inspected": inspected_total,
        },
        "recent_activity": recent_activity[:6],
    }


@router.get("/profile")
def get_profile(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    submissions = list(
        submissions_col.find({"user_id": user_id}, {"_id": 0}).sort("submitted_at", -1)
    )
    completed_ids = {s["case_id"] for s in submissions}
    avg_accuracy = (
        round(sum(s["score"] for s in submissions) / len(submissions))
        if submissions
        else 0
    )

    achievements = [
        {
            "id": "first-case",
            "title": "First Trace",
            "description": "Complete your first digital forensic investigation.",
            "unlocked": len(completed_ids) >= 1,
        },
        {
            "id": "high-accuracy",
            "title": "Precision Analyst",
            "description": "Achieve 90% or higher on any case submission.",
            "unlocked": any(s["score"] >= 90 for s in submissions),
        },
        {
            "id": "all-cases",
            "title": "Lead Investigator",
            "description": "Complete all 3 BLACKBOX cases.",
            "unlocked": len(completed_ids) >= 3,
        },
    ]

    return {
        "user": current_user,
        "stats": {
            "completed_cases": len(completed_ids),
            "total_submissions": len(submissions),
            "average_accuracy": avg_accuracy,
        },
        "achievements": achievements,
        "history": submissions,
    }
