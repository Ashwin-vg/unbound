import urllib.request
import urllib.error
import json
import uuid

BASE = "http://127.0.0.1:8000"


def req(method, path, body=None, token=None):
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    r = urllib.request.Request(f"{BASE}{path}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=5) as resp:
            return resp.status, json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())


def run_tests():
    # 1. Health
    code, data = req("GET", "/api/health")
    assert code == 200 and data["database"] == "connected", f"Health failed: {code} {data}"

    # 2. Unauthorized access
    code, _ = req("GET", "/api/dashboard")
    assert code == 401, f"Expected 401, got {code}"

    # 3. Register User A & duplicate check
    email_a = f"qa_a_{uuid.uuid4().hex[:6]}@blackbox.local"
    code, data_a = req("POST", "/api/auth/register", {"name": "QA Agent A", "email": email_a, "password": "Password123!"})
    assert code == 201, f"Register A failed: {code} {data_a}"
    token_a = data_a["access_token"]

    code, _ = req("POST", "/api/auth/register", {"name": "QA Agent A", "email": email_a, "password": "Password123!"})
    assert code == 409, f"Expected 409 duplicate, got {code}"

    # 4. Invalid login
    code, _ = req("POST", "/api/auth/login", {"email": email_a, "password": "WrongPassword"})
    assert code == 401, f"Expected 401 invalid login, got {code}"

    # 5. Cases & no solution exposure
    code, cases_res = req("GET", "/api/cases", token=token_a)
    assert code == 200 and len(cases_res["cases"]) == 3
    for c in cases_res["cases"]:
        assert "solution" not in c, "Solution leaked in list_cases!"

    code, case_detail = req("GET", "/api/cases/case-01", token=token_a)
    assert code == 200 and "solution" not in case_detail["case"], "Solution leaked in get_case!"

    # 6. Notes & Board persistence + User B isolation
    code, _ = req("PUT", "/api/cases/case-01/notes", {"notes": "Secret QA note", "inspected_evidence_ids": ["ev-01-1"]}, token=token_a)
    assert code == 200

    email_b = f"qa_b_{uuid.uuid4().hex[:6]}@blackbox.local"
    code, data_b = req("POST", "/api/auth/register", {"name": "QA Agent B", "email": email_b, "password": "Password123!"})
    assert code == 201
    token_b = data_b["access_token"]

    code, case_b = req("GET", "/api/cases/case-01", token=token_b)
    assert code == 200 and case_b["progress"]["notes"] == "", "IDOR: User B saw User A's notes!"

    # 7. Invalid suspect ID rejected
    code, _ = req("POST", "/api/cases/case-01/submit", {"suspect_id": "fake-id", "evidence_ids": ["ev-01-2"], "conclusion": "Test conclusion over 10 chars."}, token=token_a)
    assert code == 400, f"Expected 400 for invalid suspect_id, got {code}"

    # 8. Valid submission & backend scoring
    code, sub = req("POST", "/api/cases/case-01/submit", {
        "suspect_id": "susp-01-c",
        "evidence_ids": ["ev-01-2", "ev-01-3"],
        "conclusion": "Devon Brooks issued an unauthorized MFA bypass at 02:06 UTC enabling the TOR VPN login."
    }, token=token_a)
    assert code == 200 and sub["submission"]["score"] == 100 and sub["submission"]["suspect_correct"] is True

    print("ALL 8 API & SECURITY REGRESSION TESTS PASSED")


if __name__ == "__main__":
    run_tests()
