from database import cases_col

SEED_CASES = [
    {
        "id": "case-01",
        "case_number": "BB-2026-01",
        "title": "Operation Glass Ledger",
        "difficulty": "Beginner",
        "category": "Credential Compromise & Exfiltration",
        "estimated_time": "20 min",
        "summary": "Unauthorized export of Q3 settlement ledgers from Vanguard Clearing Corp after an off-hours VPN session.",
        "briefing": (
            "At 02:14 UTC on November 12, Vanguard Clearing Corp's DLP sensor flagged a 412 MB archive "
            "leaving the internal finance enclave. The session originated from a valid corporate VPN account, "
            "but the account owner claims they were asleep. Analyse the authentication logs, internal emails, "
            "chat messages, and file metadata to identify the responsible party and the supporting evidence."
        ),
        "objectives": [
            "Identify which account was used for the 02:14 UTC VPN session.",
            "Determine how the attacker obtained or abused the credentials.",
            "Locate the exfiltrated archive metadata and destination.",
            "Correlate the timeline and submit the responsible suspect with supporting evidence."
        ],
        "suspects": [
            {
                "id": "susp-01-a",
                "name": "Marcus Vance",
                "role": "Senior Financial Analyst",
                "department": "Treasury Operations",
                "risk_level": "Medium",
                "alibi": "Claims he logged off at 18:30 UTC and left his laptop in his home office.",
                "notes": "Received a suspicious password-reset email 6 hours before the incident."
            },
            {
                "id": "susp-01-b",
                "name": "Elena Rostova",
                "role": "Database Administrator",
                "department": "Core Infrastructure",
                "risk_level": "Low",
                "alibi": "On scheduled PTO in Lisbon; no VPN activity recorded on her hardware token.",
                "notes": "Maintains the PostgreSQL cluster where Q3 ledgers reside."
            },
            {
                "id": "susp-01-c",
                "name": "Devon Brooks",
                "role": "IT Helpdesk Contractor",
                "department": "IT Operations",
                "risk_level": "High",
                "alibi": "Claims he was handling routine ticket queue from 01:00 to 03:00 UTC.",
                "notes": "Has administrative access to reset temporary MFA bypass tokens."
            }
        ],
        "evidence": [
            {
                "id": "ev-01-1",
                "title": "Urgent: MFA Token Re-sync Required",
                "type": "email",
                "timestamp": "2026-11-11T20:05:00Z",
                "source": "Mail Gateway (mx01.vanguard.local)",
                "summary": "Phishing email sent to Marcus Vance spoofing IT Helpdesk.",
                "is_critical": True,
                "content": {
                    "from": "it-support@vanguard-clearing-help.com",
                    "to": "m.vance@vanguard.local",
                    "subject": "Urgent: MFA Token Re-sync Required",
                    "body": "Your hardware token has fallen out of sync. Please verify your current session at https://vanguard-clearing-help.com/mfa-sync within 2 hours to avoid lockout.",
                    "headers": "Return-Path: <bounce@vanguard-clearing-help.com> | SPF: FAIL | DKIM: NONE"
                }
            },
            {
                "id": "ev-01-2",
                "title": "VPN & SSO Authentication Log",
                "type": "auth_log",
                "timestamp": "2026-11-12T02:11:00Z",
                "source": "Okta / Cisco AnyConnect",
                "summary": "Successful VPN login for m.vance@vanguard.local from an unrecognized residential IP.",
                "is_critical": True,
                "content": {
                    "user": "m.vance@vanguard.local",
                    "source_ip": "185.220.101.44",
                    "geo": "Bucharest, RO (TOR Exit)",
                    "mfa_method": "Temporary Bypass Code (Issued by: d.brooks)",
                    "status": "SUCCESS"
                }
            },
            {
                "id": "ev-01-3",
                "title": "Helpdesk Slack Channel Export",
                "type": "message",
                "timestamp": "2026-11-12T02:08:00Z",
                "source": "Slack #it-ops-night",
                "summary": "Devon Brooks issued an emergency MFA bypass without a ticket number.",
                "is_critical": True,
                "content": {
                    "channel": "#it-ops-night",
                    "messages": [
                        {"sender": "d.brooks", "time": "02:06 UTC", "text": "Generating 15-min MFA bypass for m.vance, he's locked out."},
                        {"sender": "automod-bot", "time": "02:07 UTC", "text": "Warning: No Zendesk ticket linked to MFA bypass for m.vance."},
                        {"sender": "d.brooks", "time": "02:08 UTC", "text": "Override confirmed. Will log ticket in the morning."}
                    ]
                }
            },
            {
                "id": "ev-01-4",
                "title": "q3_settlement_export.tar.gz Metadata",
                "type": "file_metadata",
                "timestamp": "2026-11-12T02:14:00Z",
                "source": "Finance File Server (fs-fin-02)",
                "summary": "Archive created 3 minutes after VPN login.",
                "is_critical": False,
                "content": {
                    "filename": "q3_settlement_export.tar.gz",
                    "size_bytes": 432013312,
                    "sha256": "8f4e2a91c0b7d3e1129a4f8b6c7d2e1a9f0b3c4d5e6f7a8b9c0d1e2f3a4b5c6d",
                    "created_by": "m.vance",
                    "path": "/mnt/finance/exports/q3_settlement_export.tar.gz"
                }
            },
            {
                "id": "ev-01-5",
                "title": "Outbound Firewall Flow",
                "type": "network_log",
                "timestamp": "2026-11-12T02:16:00Z",
                "source": "Palo Alto Edge FW",
                "summary": "412 MB HTTPS POST to external cloud bucket.",
                "is_critical": False,
                "content": {
                    "src_ip": "10.24.8.19 (fs-fin-02)",
                    "dst_ip": "104.21.48.209",
                    "dst_domain": "files-drop.anon-storage.net",
                    "bytes_sent": 432015000,
                    "protocol": "TLSv1.3 / 443"
                }
            }
        ],
        "timeline": [
            {
                "id": "tl-01-1",
                "timestamp": "2026-11-11T20:05:00Z",
                "title": "Phishing Email Delivered",
                "description": "Spoofed IT Helpdesk email delivered to Marcus Vance's inbox.",
                "category": "Initial Access",
                "severity": "medium",
                "evidence_ids": ["ev-01-1"]
            },
            {
                "id": "tl-01-2",
                "timestamp": "2026-11-12T02:06:00Z",
                "title": "Unauthorized MFA Bypass Issued",
                "description": "Devon Brooks generated a 15-minute MFA bypass for m.vance without a ticket.",
                "category": "Privilege Abuse",
                "severity": "high",
                "evidence_ids": ["ev-01-3"]
            },
            {
                "id": "tl-01-3",
                "timestamp": "2026-11-12T02:11:00Z",
                "title": "Suspicious VPN Login",
                "description": "VPN session established from TOR exit node using m.vance + MFA bypass.",
                "category": "Access",
                "severity": "critical",
                "evidence_ids": ["ev-01-2"]
            },
            {
                "id": "tl-01-4",
                "timestamp": "2026-11-12T02:14:00Z",
                "title": "Ledger Archive Created",
                "description": "412 MB archive q3_settlement_export.tar.gz staged on fs-fin-02.",
                "category": "Collection",
                "severity": "high",
                "evidence_ids": ["ev-01-4"]
            },
            {
                "id": "tl-01-5",
                "timestamp": "2026-11-12T02:16:00Z",
                "title": "External Exfiltration",
                "description": "Archive uploaded over TLS to files-drop.anon-storage.net.",
                "category": "Exfiltration",
                "severity": "critical",
                "evidence_ids": ["ev-01-5"]
            }
        ],
        "solution": {
            "culprit_id": "susp-01-c",
            "required_evidence_ids": ["ev-01-2", "ev-01-3"],
            "explanation": (
                "Devon Brooks abused his IT Helpdesk privileges to issue an unverified MFA bypass code "
                "for Marcus Vance's account at 02:06 UTC, enabling the 02:11 UTC TOR-based VPN login and subsequent exfiltration."
            )
        }
    },
    {
        "id": "case-02",
        "case_number": "BB-2026-02",
        "title": "Meridian Ransomware",
        "difficulty": "Intermediate",
        "category": "Lateral Movement & Malware",
        "estimated_time": "30 min",
        "summary": "Staged ransomware deployment across Meridian Health Systems' radiology imaging servers.",
        "briefing": (
            "Meridian Health Systems experienced partial encryption of its radiology PACS cluster at 04:40 UTC. "
            "Endpoint detection isolated a workstation before full domain-wide encryption occurred. "
            "Trace the lateral movement path, identify the patient-zero host, and determine which insider or external "
            "actor's credentials were used to deploy the payload."
        ),
        "objectives": [
            "Identify the initial execution host and malicious binary.",
            "Trace lateral movement via SMB/RDP logs.",
            "Determine whose administrative credentials executed the payload.",
            "Submit the responsible suspect and critical forensic artifacts."
        ],
        "suspects": [
            {
                "id": "susp-02-a",
                "name": "Dr. Priya Nair",
                "role": "Chief Radiologist",
                "department": "Radiology",
                "risk_level": "Low",
                "alibi": "In surgery consultation; workstation was locked.",
                "notes": "Reported slowness on PACS viewer the previous afternoon."
            },
            {
                "id": "susp-02-b",
                "name": "Kyle Mercer",
                "role": "Systems Engineer",
                "department": "Infrastructure",
                "risk_level": "High",
                "alibi": "Claims he was asleep; his jump-host session remained active overnight.",
                "notes": "Recently reprimanded for disabling EDR exclusions on staging servers."
            },
            {
                "id": "susp-02-c",
                "name": "Sonia Alvarez",
                "role": "Vendor Support (MedTech)",
                "department": "External Contractor",
                "risk_level": "Medium",
                "alibi": "Scheduled maintenance window ended at 22:00 UTC.",
                "notes": "Uses shared vendor VPN with certificate auth."
            }
        ],
        "evidence": [
            {
                "id": "ev-02-1",
                "title": "EDR Process Tree Alert",
                "type": "file_metadata",
                "timestamp": "2026-11-18T04:12:00Z",
                "source": "CrowdStrike Falcon (WS-ENG-14)",
                "summary": "Unsigned binary svchost_upd.exe spawned from PowerShell on Kyle Mercer's workstation.",
                "is_critical": True,
                "content": {
                    "host": "WS-ENG-14",
                    "user": "MERIDIAN\\k.mercer",
                    "parent_process": "powershell.exe -EncodedCommand JAB...",
                    "child_process": "C:\\ProgramData\\svchost_upd.exe",
                    "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
                }
            },
            {
                "id": "ev-02-2",
                "title": "Windows Security Event 4624/4648",
                "type": "auth_log",
                "timestamp": "2026-11-18T04:25:00Z",
                "source": "DC-01 Security Log",
                "summary": "Explicit credential logon from WS-ENG-14 to PACS-SRV-01.",
                "is_critical": True,
                "content": {
                    "event_id": 4648,
                    "account": "MERIDIAN\\k.mercer",
                    "source_host": "WS-ENG-14 (10.12.4.88)",
                    "target_host": "PACS-SRV-01 (10.12.90.15)",
                    "logon_type": "3 (Network / SMB)"
                }
            },
            {
                "id": "ev-02-3",
                "title": "Internal Email: EDR Exclusion Request",
                "type": "email",
                "timestamp": "2026-11-16T15:30:00Z",
                "source": "Exchange Server",
                "summary": "Kyle Mercer requested disabling real-time scanning on C:\\ProgramData.",
                "is_critical": False,
                "content": {
                    "from": "k.mercer@meridian.org",
                    "to": "secops@meridian.org",
                    "subject": "Re: EDR Exclusion for PACS staging",
                    "body": "I've temporarily added C:\\ProgramData to the local exclusion list on WS-ENG-14 for testing."
                }
            },
            {
                "id": "ev-02-4",
                "title": "C2 Beacon Network Telemetry",
                "type": "network_log",
                "timestamp": "2026-11-18T04:30:00Z",
                "source": "Core Switch NetFlow",
                "summary": "Periodic 60-second HTTPS beacons to 91.215.85.142.",
                "is_critical": True,
                "content": {
                    "src_ip": "10.12.90.15 (PACS-SRV-01)",
                    "dst_ip": "91.215.85.142",
                    "port": 443,
                    "ja3_hash": "72a589da586844d7f0818ce684948eea",
                    "bytes_out": 18432
                }
            }
        ],
        "timeline": [
            {
                "id": "tl-02-1",
                "timestamp": "2026-11-16T15:30:00Z",
                "title": "EDR Exclusion Added",
                "description": "Kyle Mercer excluded C:\\ProgramData on WS-ENG-14.",
                "category": "Defense Evasion",
                "severity": "medium",
                "evidence_ids": ["ev-02-3"]
            },
            {
                "id": "tl-02-2",
                "timestamp": "2026-11-18T04:12:00Z",
                "title": "Payload Staged on WS-ENG-14",
                "description": "Encoded PowerShell dropped svchost_upd.exe into excluded folder.",
                "category": "Execution",
                "severity": "high",
                "evidence_ids": ["ev-02-1"]
            },
            {
                "id": "tl-02-3",
                "timestamp": "2026-11-18T04:25:00Z",
                "title": "Lateral Movement to PACS-SRV-01",
                "description": "SMB logon using k.mercer credentials.",
                "category": "Lateral Movement",
                "severity": "critical",
                "evidence_ids": ["ev-02-2"]
            },
            {
                "id": "tl-02-4",
                "timestamp": "2026-11-18T04:30:00Z",
                "title": "C2 Beacon Established",
                "description": "PACS-SRV-01 initiated outbound C2 beaconing.",
                "category": "Command & Control",
                "severity": "critical",
                "evidence_ids": ["ev-02-4"]
            }
        ],
        "solution": {
            "culprit_id": "susp-02-b",
            "required_evidence_ids": ["ev-02-1", "ev-02-2"],
            "explanation": (
                "Kyle Mercer's workstation WS-ENG-14 (where he had disabled EDR scanning for C:\\ProgramData) "
                "was the patient-zero host, and his credentials were used for lateral movement to PACS-SRV-01."
            )
        }
    },
    {
        "id": "case-03",
        "case_number": "BB-2026-03",
        "title": "Phantom Telemetry",
        "difficulty": "Advanced",
        "category": "Insider Threat & API Abuse",
        "estimated_time": "35 min",
        "summary": "Clandestine exfiltration of satellite propulsion telemetry via abused service-account API keys.",
        "briefing": (
            "Aether Orbital detected anomalous read spikes on its proprietary propulsion telemetry API. "
            "No external intrusion was found on the perimeter, suggesting an insider or compromised CI/CD token. "
            "Correlate API gateway logs, Git commit metadata, and encrypted chat messages to uncover the perpetrator."
        ),
        "objectives": [
            "Identify the service account token used for bulk telemetry reads.",
            "Trace who had access to the token in CI/CD or local environments.",
            "Correlate the exfiltration window with developer activity.",
            "Submit the responsible suspect and supporting evidence."
        ],
        "suspects": [
            {
                "id": "susp-03-a",
                "name": "Liam O'Connor",
                "role": "Lead Propulsion Engineer",
                "department": "Flight Systems",
                "risk_level": "Low",
                "alibi": "Presenting at aerospace symposium in Zurich.",
                "notes": "Authored the telemetry schema."
            },
            {
                "id": "susp-03-b",
                "name": "Nadia Chen",
                "role": "DevSecOps Engineer",
                "department": "Platform Engineering",
                "risk_level": "High",
                "alibi": "Claims she was rotating expired secrets.",
                "notes": "Recently accepted an offer at a competing launch provider."
            },
            {
                "id": "susp-03-c",
                "name": "Victor Solis",
                "role": "QA Automation Engineer",
                "department": "Flight Systems",
                "risk_level": "Medium",
                "alibi": "Running nightly regression suite.",
                "notes": "Uses read-only sandbox tokens."
            }
        ],
        "evidence": [
            {
                "id": "ev-03-1",
                "title": "API Gateway Audit Log",
                "type": "network_log",
                "timestamp": "2026-11-22T23:40:00Z",
                "source": "Kong API Gateway",
                "summary": "14,200 GET /v2/telemetry/propulsion requests using svc-ci-prod token.",
                "is_critical": True,
                "content": {
                    "token_id": "tok_svc_ci_prod_991a",
                    "endpoint": "/v2/telemetry/propulsion?range=full",
                    "request_count": 14200,
                    "source_ip": "172.16.40.12 (dev-bastion-03)",
                    "status": "200 OK"
                }
            },
            {
                "id": "ev-03-2",
                "title": "Vault Secret Access Log",
                "type": "auth_log",
                "timestamp": "2026-11-22T23:32:00Z",
                "source": "HashiCorp Vault",
                "summary": "tok_svc_ci_prod_991a read by n.chen@aether.space.",
                "is_critical": True,
                "content": {
                    "actor": "n.chen@aether.space",
                    "action": "secret/read",
                    "path": "kv/prod/ci/svc_ci_prod",
                    "client_ip": "172.16.40.12"
                }
            },
            {
                "id": "ev-03-3",
                "title": "Signal / Mattermost DM",
                "type": "message",
                "timestamp": "2026-11-22T23:55:00Z",
                "source": "Mattermost Direct Message",
                "summary": "Nadia Chen confirming archive transfer.",
                "is_critical": True,
                "content": {
                    "channel": "DM: n.chen <-> external_recruiter",
                    "messages": [
                        {"sender": "n.chen", "time": "23:55 UTC", "text": "Telemetry dump is complete. Uploading to the private drive now."}
                    ]
                }
            }
        ],
        "timeline": [
            {
                "id": "tl-03-1",
                "timestamp": "2026-11-22T23:32:00Z",
                "title": "Production Token Accessed",
                "description": "Nadia Chen read svc_ci_prod secret from HashiCorp Vault.",
                "category": "Credential Access",
                "severity": "high",
                "evidence_ids": ["ev-03-2"]
            },
            {
                "id": "tl-03-2",
                "timestamp": "2026-11-22T23:40:00Z",
                "title": "Bulk Telemetry Extraction",
                "description": "14,200 API calls executed from dev-bastion-03.",
                "category": "Collection",
                "severity": "critical",
                "evidence_ids": ["ev-03-1"]
            },
            {
                "id": "tl-03-3",
                "timestamp": "2026-11-22T23:55:00Z",
                "title": "Exfiltration Confirmed",
                "description": "Direct message confirms telemetry dump completion.",
                "category": "Exfiltration",
                "severity": "critical",
                "evidence_ids": ["ev-03-3"]
            }
        ],
        "solution": {
            "culprit_id": "susp-03-b",
            "required_evidence_ids": ["ev-03-1", "ev-03-2"],
            "explanation": (
                "Nadia Chen accessed the production CI token in HashiCorp Vault at 23:32 UTC and used it "
                "from dev-bastion-03 to bulk-extract propulsion telemetry."
            )
        }
    }
]


def seed_cases():
    if cases_col.count_documents({}) == 0:
        cases_col.insert_many(SEED_CASES)
