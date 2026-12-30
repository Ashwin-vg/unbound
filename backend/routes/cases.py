from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from database import cases_col, progress_col, boards_col, submissions_col
from models.schemas import NotesUpdateRequest, BoardSaveRequest, SubmissionRequest
from services.auth import get_current_user

router = APIRouter(prefix="/api/cases", tags=["cases"])


def _strip_solution(case_doc: dict) -> dict:
    doc = {k: v for k, v in case_doc.items() if k not in ("_id", "solution")}
    return doc


@router.get("")
def list_cases(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    cases = list(cases_col.find({}, {"_id": 0, "solution": 0}))
    prog_map = {
        p["case_id"]: p
        for p in progress_col.find({"user_id": user_id}, {"_id": 0})
    }
    sub_map = {}
    for s in submissions_col.find({"user_id": user_id}, {"_id": 0}).sort("submitted_at", -1):
        if s["case_id"] not in sub_map:
            sub_map[s["case_id"]] = s

    result = []
    for c in cases:
        cid = c["id"]
        prog = prog_map.get(cid, {})
        sub = sub_map.get(cid)
        case_status = "completed" if sub else ("in_progress" if prog else "not_started")
        result.append(
            {
                **c,
                "status": case_status,
                "score": sub["score"] if sub else None,
                "inspected_count": len(prog.get("inspected_evidence_ids", [])),
                "total_evidence": len(c.get("evidence", [])),
            }
        )
    return {"cases": result}


@router.get("/{case_id}")
def get_case(case_id: str, current_user: dict = Depends(get_current_user)):
    case_doc = cases_col.find_one({"id": case_id})
    if not case_doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    user_id = current_user["id"]
    prog = progress_col.find_one({"user_id": user_id, "case_id": case_id}, {"_id": 0})
    board = boards_col.find_one({"user_id": user_id, "case_id": case_id}, {"_id": 0})
    latest_sub = submissions_col.find_one(
        {"user_id": user_id, "case_id": case_id},
        {"_id": 0},
        sort=[("submitted_at", -1)],
    )

    if not board:
        # Build default starter nodes for the evidence board
        nodes = []
        for idx, s in enumerate(case_doc.get("suspects", [])):
            nodes.append(
                {
                    "id": s["id"],
                    "type": "default",
                    "position": {"x": 60, "y": 60 + idx * 120},
                    "data": {"label": f"Suspect: {s['name']}"},
                }
            )
        for idx, ev in enumerate(case_doc.get("evidence", [])):
            nodes.append(
                {
                    "id": ev["id"],
                    "type": "default",
                    "position": {"x": 360, "y": 40 + idx * 100},
                    "data": {"label": f"Evidence: {ev['title']}"},
                }
            )
        board = {"nodes": nodes, "edges": []}

    return {
        "case": _strip_solution(case_doc),
        "progress": prog or {
            "notes": "",
            "inspected_evidence_ids": [],
            "updated_at": None,
        },
        "board": {
            "nodes": board.get("nodes", []),
            "edges": board.get("edges", []),
        },
        "submission": latest_sub,
    }


@router.put("/{case_id}/notes")
def update_notes(
    case_id: str,
    payload: NotesUpdateRequest,
    current_user: dict = Depends(get_current_user),
):
    if not cases_col.find_one({"id": case_id}, {"_id": 1}):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    user_id = current_user["id"]
    now = datetime.now(timezone.utc).isoformat()
    update_fields = {"notes": payload.notes, "updated_at": now}
    if payload.inspected_evidence_ids is not None:
        update_fields["inspected_evidence_ids"] = list(dict.fromkeys(payload.inspected_evidence_ids))

    progress_col.update_one(
        {"user_id": user_id, "case_id": case_id},
        {"$set": update_fields, "$setOnInsert": {"user_id": user_id, "case_id": case_id}},
        upsert=True,
    )
    saved = progress_col.find_one({"user_id": user_id, "case_id": case_id}, {"_id": 0})
    return {"progress": saved}


@router.put("/{case_id}/board")
def save_board(
    case_id: str,
    payload: BoardSaveRequest,
    current_user: dict = Depends(get_current_user),
):
    if not cases_col.find_one({"id": case_id}, {"_id": 1}):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    user_id = current_user["id"]
    now = datetime.now(timezone.utc).isoformat()
    boards_col.update_one(
        {"user_id": user_id, "case_id": case_id},
        {
            "$set": {
                "nodes": payload.nodes,
                "edges": payload.edges,
                "updated_at": now,
            },
            "$setOnInsert": {"user_id": user_id, "case_id": case_id},
        },
        upsert=True,
    )
    return {"status": "saved", "updated_at": now}


@router.post("/{case_id}/submit")
def submit_case(
    case_id: str,
    payload: SubmissionRequest,
    current_user: dict = Depends(get_current_user),
):
    case_doc = cases_col.find_one({"id": case_id})
    if not case_doc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found")

    valid_suspect_ids = {s["id"] for s in case_doc.get("suspects", [])}
    valid_evidence_ids = {e["id"] for e in case_doc.get("evidence", [])}
    if payload.suspect_id not in valid_suspect_ids:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid suspect ID for this case")
    if not set(payload.evidence_ids).issubset(valid_evidence_ids):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid evidence ID(s) for this case")

    solution = case_doc["solution"]
    suspect_correct = payload.suspect_id == solution["culprit_id"]
    required_ev = set(solution["required_evidence_ids"])
    selected_ev = set(payload.evidence_ids)
    matched_ev = required_ev.intersection(selected_ev)

    # Score calculation: 50 pts for culprit, 40 pts for required evidence ratio, 10 pts for detailed conclusion
    suspect_score = 50 if suspect_correct else 0
    evidence_score = round((len(matched_ev) / max(len(required_ev), 1)) * 40)
    conclusion_score = 10 if len(payload.conclusion.strip()) >= 30 else 5
    total_score = min(100, suspect_score + evidence_score + conclusion_score)

    now = datetime.now(timezone.utc).isoformat()
    submission_doc = {
        "user_id": current_user["id"],
        "case_id": case_id,
        "case_title": case_doc["title"],
        "suspect_id": payload.suspect_id,
        "evidence_ids": payload.evidence_ids,
        "conclusion": payload.conclusion.strip(),
        "suspect_correct": suspect_correct,
        "score": total_score,
        "feedback": solution["explanation"],
        "submitted_at": now,
    }
    submissions_col.insert_one(submission_doc)
    submission_doc.pop("_id", None)

    return {"submission": submission_doc}
