from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    email: str = Field(..., pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(..., min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(..., pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(..., min_length=1)


class NotesUpdateRequest(BaseModel):
    notes: str = Field(default="")
    inspected_evidence_ids: Optional[List[str]] = None


class BoardSaveRequest(BaseModel):
    nodes: List[Dict[str, Any]] = Field(default_factory=list)
    edges: List[Dict[str, Any]] = Field(default_factory=list)


class SubmissionRequest(BaseModel):
    suspect_id: str = Field(..., min_length=1)
    evidence_ids: List[str] = Field(..., min_length=1)
    conclusion: str = Field(..., min_length=10, max_length=3000)
