"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Users,
  Search,
  GitBranch,
  Clock,
  CheckSquare,
  Save,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import AppShell from "../../../components/AppShell";
import EvidenceBoard from "../../../components/EvidenceBoard";
import { api, getToken } from "../../../lib/api";

const TABS = [
  { id: "overview", label: "Overview & Suspects", icon: Users },
  { id: "evidence", label: "Evidence Analyser", icon: Search },
  { id: "board", label: "Evidence Board", icon: GitBranch },
  { id: "timeline", label: "Incident Timeline", icon: Clock },
  { id: "submit", label: "Case Submission", icon: CheckSquare },
];

export default function CaseWorkspacePage() {
  const { id } = useParams();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [caseData, setCaseData] = useState(null);
  const [progress, setProgress] = useState({
    notes: "",
    inspected_evidence_ids: [],
  });
  const [board, setBoard] = useState({ nodes: [], edges: [] });
  const [submission, setSubmission] = useState(null);

  const [activeTab, setActiveTab] = useState("overview");
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [timelineFilter, setTimelineFilter] = useState("all");

  // Notes state
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  // Submission form state
  const [suspectId, setSuspectId] = useState("");
  const [selectedEvIds, setSelectedEvIds] = useState([]);
  const [conclusion, setConclusion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      router.replace("/");
      return;
    }

    async function load() {
      try {
        const [meRes, caseRes] = await Promise.all([
          api.get("/api/auth/me"),
          api.get(`/api/cases/${id}`),
        ]);
        setUser(meRes.data.user);
        setCaseData(caseRes.data.case);
        setProgress(caseRes.data.progress);
        setNotes(caseRes.data.progress?.notes || "");
        setBoard(caseRes.data.board);
        setSubmission(caseRes.data.submission);
        if (caseRes.data.case?.evidence?.length > 0) {
          setSelectedEvidence(caseRes.data.case.evidence[0]);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          router.replace("/");
          return;
        }
        setError("Failed to load case workspace.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  const handleSaveNotes = async (updatedInspected = null) => {
    setSavingNotes(true);
    setNotesSaved(false);
    try {
      const res = await api.put(`/api/cases/${id}/notes`, {
        notes,
        inspected_evidence_ids:
          updatedInspected || progress.inspected_evidence_ids,
      });
      setProgress(res.data.progress);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 2000);
    } finally {
      setSavingNotes(false);
    }
  };

  const handleInspectEvidence = async (ev) => {
    setSelectedEvidence(ev);
    if (!progress.inspected_evidence_ids.includes(ev.id)) {
      const next = [...progress.inspected_evidence_ids, ev.id];
      setProgress((p) => ({ ...p, inspected_evidence_ids: next }));
      await api.put(`/api/cases/${id}/notes`, {
        notes,
        inspected_evidence_ids: next,
      });
    }
  };

  const handleSaveBoard = async (nodes, edges) => {
    await api.put(`/api/cases/${id}/board`, { nodes, edges });
    setBoard({ nodes, edges });
  };

  const toggleEvidenceForSubmit = (evId) => {
    setSelectedEvIds((prev) =>
      prev.includes(evId) ? prev.filter((x) => x !== evId) : [...prev, evId]
    );
  };

  const handleSubmitCase = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!suspectId) {
      setSubmitError("Select a primary suspect.");
      return;
    }
    if (selectedEvIds.length === 0) {
      setSubmitError("Select at least one supporting evidence artifact.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/api/cases/${id}/submit`, {
        suspect_id: suspectId,
        evidence_ids: selectedEvIds,
        conclusion,
      });
      setSubmission(res.data.submission);
    } catch (err) {
      setSubmitError(
        err.response?.data?.detail || "Failed to submit investigation."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppShell user={user}>
        <div className="flex items-center justify-center h-64 text-neutral-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
          <span>Opening case dossier...</span>
        </div>
      </AppShell>
    );
  }

  if (error || !caseData) {
    return (
      <AppShell user={user}>
        <div className="p-4 rounded-lg bg-red-950/40 border border-red-900/60 text-sm text-red-300">
          {error || "Case not found."}
        </div>
      </AppShell>
    );
  }

  const filteredTimeline =
    timelineFilter === "all"
      ? caseData.timeline
      : caseData.timeline.filter((t) => t.severity === timelineFilter);

  return (
    <AppShell user={user}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              href="/cases"
              className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-amber-400 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Case Directory
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-amber-400">
                {caseData.case_number}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-[#1b1d24] text-neutral-300">
                {caseData.difficulty}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-1">
              {caseData.title}
            </h2>
          </div>

          <div className="text-right">
            <p className="text-xs text-neutral-400">
              Evidence Inspected:{" "}
              <span className="text-amber-400 font-semibold">
                {progress.inspected_evidence_ids.length} /{" "}
                {caseData.evidence.length}
              </span>
            </p>
            {submission && (
              <p className="text-xs text-emerald-400 mt-1 font-medium">
                Latest Submission Score: {submission.score}%
              </p>
            )}
          </div>
        </div>

        {/* Workspace Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#24262e] pb-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-amber-600 text-black font-semibold"
                    : "bg-[#121317] text-neutral-400 border border-[#24262e] hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Overview & Suspects */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-400 mb-2">
                  Incident Briefing
                </h3>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  {caseData.briefing}
                </p>

                <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mt-6 mb-3">
                  Investigation Objectives
                </h4>
                <ul className="space-y-2">
                  {caseData.objectives.map((obj, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-neutral-300"
                    >
                      <span className="text-amber-500 font-mono mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300 mb-4">
                  Suspect Profiles
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {caseData.suspects.map((s) => (
                    <div
                      key={s.id}
                      className="p-4 rounded-lg bg-[#0d0e11] border border-[#22242c]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-white">
                          {s.name}
                        </h4>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded uppercase font-semibold ${
                            s.risk_level === "High"
                              ? "bg-red-950/60 text-red-400 border border-red-900/50"
                              : s.risk_level === "Medium"
                              ? "bg-amber-950/60 text-amber-400 border border-amber-900/50"
                              : "bg-neutral-800 text-neutral-400"
                          }`}
                        >
                          {s.risk_level} Risk
                        </span>
                      </div>
                      <p className="text-xs text-amber-500/90 mt-0.5">
                        {s.role} · {s.department}
                      </p>
                      <p className="text-xs text-neutral-400 mt-2">
                        <strong className="text-neutral-300">Alibi:</strong>{" "}
                        {s.alibi}
                      </p>
                      <p className="text-xs text-neutral-500 mt-1">{s.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Investigator Notes */}
            <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  Investigator Notes
                </h3>
                {notesSaved && (
                  <span className="text-[11px] text-emerald-400">Saved</span>
                )}
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={14}
                placeholder="Record findings, IP addresses, timestamps, and hypotheses..."
                className="w-full flex-1 p-3 rounded-lg bg-[#0a0a0c] border border-[#262832] text-xs text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/60 font-mono leading-relaxed"
              />
              <button
                type="button"
                onClick={() => handleSaveNotes()}
                disabled={savingNotes}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-black text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {savingNotes ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Save Notes
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: Evidence Analyser */}
        {activeTab === "evidence" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-2.5">
              {caseData.evidence.map((ev) => {
                const inspected = progress.inspected_evidence_ids.includes(
                  ev.id
                );
                const active = selectedEvidence?.id === ev.id;
                return (
                  <button
                    key={ev.id}
                    onClick={() => handleInspectEvidence(ev)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#171920] border-amber-500/60"
                        : "bg-[#121317] border-[#24262e] hover:border-[#343744]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#0a0a0c] text-amber-400 border border-[#24262e]">
                        {ev.type.replace("_", " ")}
                      </span>
                      {inspected && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-white mt-2">
                      {ev.title}
                    </h4>
                    <p className="text-[11px] text-neutral-500 mt-1">
                      {ev.source}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-2 bg-[#121317] border border-[#24262e] rounded-xl p-6">
              {selectedEvidence ? (
                <div className="space-y-4">
                  <div className="border-b border-[#24262e] pb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-amber-400 uppercase">
                        {selectedEvidence.type.replace("_", " ")}
                      </span>
                      <span className="text-xs font-mono text-neutral-500">
                        {new Date(selectedEvidence.timestamp).toUTCString()}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-1">
                      {selectedEvidence.title}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1">
                      Source: {selectedEvidence.source}
                    </p>
                  </div>

                  <p className="text-xs text-neutral-300 bg-[#0d0e11] p-3 rounded-lg border border-[#22242c]">
                    {selectedEvidence.summary}
                  </p>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">
                      Forensic Artifact Payload
                    </h4>
                    <pre className="p-4 rounded-lg bg-[#08090b] border border-[#22242c] text-xs font-mono text-neutral-200 overflow-x-auto leading-relaxed">
                      {JSON.stringify(selectedEvidence.content, null, 2)}
                    </pre>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-neutral-500">
                  Select an evidence artifact to inspect.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Evidence Board */}
        {activeTab === "board" && (
          <EvidenceBoard
            initialNodes={board.nodes}
            initialEdges={board.edges}
            onSave={handleSaveBoard}
          />
        )}

        {/* TAB 4: Incident Timeline */}
        {activeTab === "timeline" && (
          <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300">
                Chronological Incident Timeline
              </h3>
              <div className="flex gap-2">
                {["all", "critical", "high", "medium"].map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setTimelineFilter(sev)}
                    className={`px-3 py-1 rounded text-xs capitalize cursor-pointer ${
                      timelineFilter === sev
                        ? "bg-amber-600 text-black font-semibold"
                        : "bg-[#0d0e11] text-neutral-400 border border-[#24262e]"
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredTimeline.map((ev) => (
                <div
                  key={ev.id}
                  className="border-l-2 border-amber-500/60 pl-4 py-1"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-amber-400">
                      {new Date(ev.timestamp).toUTCString()}
                    </span>
                    <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-[#1a1c22] text-neutral-300">
                      {ev.category}
                    </span>
                    <span
                      className={`text-[10px] uppercase px-2 py-0.5 rounded font-semibold ${
                        ev.severity === "critical"
                          ? "bg-red-950/70 text-red-400"
                          : ev.severity === "high"
                          ? "bg-amber-950/70 text-amber-400"
                          : "bg-neutral-800 text-neutral-400"
                      }`}
                    >
                      {ev.severity}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">
                    {ev.title}
                  </h4>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    {ev.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Case Submission */}
        {activeTab === "submit" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleSubmitCase}
              className="bg-[#121317] border border-[#24262e] rounded-xl p-6 space-y-5"
            >
              <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300">
                Submit Final Assessment
              </h3>

              {submitError && (
                <div className="p-3 rounded-lg bg-red-950/40 border border-red-900/60 text-xs text-red-300">
                  {submitError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-2">
                  1. Identify Responsible Suspect
                </label>
                <div className="space-y-2">
                  {caseData.suspects.map((s) => (
                    <label
                      key={s.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${
                        suspectId === s.id
                          ? "bg-[#1a1c24] border-amber-500/60"
                          : "bg-[#0d0e11] border-[#22242c]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="suspect"
                        value={s.id}
                        checked={suspectId === s.id}
                        onChange={() => setSuspectId(s.id)}
                        className="accent-amber-500"
                      />
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {s.name}
                        </p>
                        <p className="text-[11px] text-neutral-500">{s.role}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-2">
                  2. Select Supporting Evidence
                </label>
                <div className="space-y-2">
                  {caseData.evidence.map((ev) => (
                    <label
                      key={ev.id}
                      className="flex items-center gap-3 p-2.5 rounded-lg bg-[#0d0e11] border border-[#22242c] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedEvIds.includes(ev.id)}
                        onChange={() => toggleEvidenceForSubmit(ev.id)}
                        className="accent-amber-500"
                      />
                      <span className="text-xs text-neutral-200">
                        {ev.title}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-2">
                  3. Forensic Conclusion
                </label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={conclusion}
                  onChange={(e) => setConclusion(e.target.value)}
                  placeholder="Summarize how the suspect executed the incident and how the evidence proves it..."
                  className="w-full p-3 rounded-lg bg-[#0a0a0c] border border-[#262832] text-xs text-white placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/60"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-black text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {submitting ? "Evaluating Submission..." : "Submit Case Report"}
              </button>
            </form>

            {/* Evaluation Result */}
            <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300 mb-4">
                Evaluation & Feedback
              </h3>
              {submission ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-[#0d0e11] border border-[#22242c] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      {submission.suspect_correct ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      )}
                      <div>
                        <p className="text-xs font-semibold text-white">
                          {submission.suspect_correct
                            ? "Primary Suspect Confirmed"
                            : "Incorrect Suspect Identified"}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          Submitted{" "}
                          {new Date(submission.submitted_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl font-bold text-amber-400">
                      {submission.score}%
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                      Official Forensic Debrief
                    </h4>
                    <p className="text-xs text-neutral-300 leading-relaxed bg-[#0d0e11] p-4 rounded-lg border border-[#22242c]">
                      {submission.feedback}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-neutral-500 py-12 text-center">
                  Submit your case report to receive automated forensic scoring
                  and debriefing.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
