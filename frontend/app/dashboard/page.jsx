"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  CheckCircle2,
  Clock,
  FileSearch,
  FolderOpen,
  ArrowRight,
  Loader2,
} from "lucide-react";
import AppShell from "../../components/AppShell";
import { api, getToken } from "../../lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      router.replace("/");
      return;
    }

    async function load() {
      try {
        const [meRes, dashRes, casesRes] = await Promise.all([
          api.get("/api/auth/me"),
          api.get("/api/dashboard"),
          api.get("/api/cases"),
        ]);
        setUser(meRes.data.user);
        setStats(dashRes.data.stats);
        setActivity(dashRes.data.recent_activity || []);
        setCases(casesRes.data.cases || []);
      } catch (err) {
        if (err.response?.status === 401) {
          router.replace("/");
          return;
        }
        setError("Failed to load dashboard telemetry.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  if (loading) {
    return (
      <AppShell user={user}>
        <div className="flex items-center justify-center h-64 text-neutral-400 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
          <span>Loading forensic workstation...</span>
        </div>
      </AppShell>
    );
  }

  const completionPct =
    stats && stats.total_cases > 0
      ? Math.round((stats.completed_cases / stats.total_cases) * 100)
      : 0;

  return (
    <AppShell user={user}>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-amber-500 font-semibold">
              Command Center
            </p>
            <h2 className="text-2xl font-bold text-white mt-1">
              Investigation Dashboard
            </h2>
          </div>
          <Link
            href="/cases"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-black text-sm font-semibold transition-colors"
          >
            <FolderOpen className="w-4 h-4" />
            Browse Case Directory
          </Link>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-red-950/40 border border-red-900/60 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#121317] border border-[#24262e] rounded-xl p-5">
              <div className="flex items-center justify-between text-neutral-400 text-xs uppercase tracking-wider">
                <span>Active Cases</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-3xl font-bold text-white mt-3">
                {stats.active_cases}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                In-progress investigations
              </p>
            </div>

            <div className="bg-[#121317] border border-[#24262e] rounded-xl p-5">
              <div className="flex items-center justify-between text-neutral-400 text-xs uppercase tracking-wider">
                <span>Completed Cases</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-3xl font-bold text-white mt-3">
                {stats.completed_cases}{" "}
                <span className="text-sm font-normal text-neutral-500">
                  / {stats.total_cases}
                </span>
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                {completionPct}% dossier completion
              </p>
            </div>

            <div className="bg-[#121317] border border-[#24262e] rounded-xl p-5">
              <div className="flex items-center justify-between text-neutral-400 text-xs uppercase tracking-wider">
                <span>Average Accuracy</span>
                <Activity className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-3xl font-bold text-white mt-3">
                {stats.average_accuracy}%
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                Across submitted conclusions
              </p>
            </div>

            <div className="bg-[#121317] border border-[#24262e] rounded-xl p-5">
              <div className="flex items-center justify-between text-neutral-400 text-xs uppercase tracking-wider">
                <span>Artifacts Inspected</span>
                <FileSearch className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-3xl font-bold text-white mt-3">
                {stats.evidence_inspected}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                Logs, emails & metadata
              </p>
            </div>
          </div>
        )}

        {/* Investigator Progress + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-[#121317] border border-[#24262e] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300">
                Active & Available Cases
              </h3>
              <Link
                href="/cases"
                className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {cases.map((c) => (
                <Link
                  key={c.id}
                  href={`/cases/${c.id}`}
                  className="block p-4 rounded-lg bg-[#0d0e11] border border-[#22242c] hover:border-amber-500/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-amber-400">
                          {c.case_number}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded bg-[#1b1d24] text-neutral-300">
                          {c.difficulty}
                        </span>
                      </div>
                      <h4 className="text-base font-semibold text-white mt-1">
                        {c.title}
                      </h4>
                      <p className="text-xs text-neutral-400 mt-1 line-clamp-1">
                        {c.summary}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block text-[11px] font-medium px-2.5 py-1 rounded-full ${
                          c.status === "completed"
                            ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/50"
                            : c.status === "in_progress"
                            ? "bg-amber-950/60 text-amber-400 border border-amber-800/50"
                            : "bg-neutral-800 text-neutral-400"
                        }`}
                      >
                        {c.status === "completed"
                          ? `Solved (${c.score}%)`
                          : c.status === "in_progress"
                          ? "In Progress"
                          : "Unopened"}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300 mb-4">
              Recent Activity
            </h3>
            {activity.length === 0 ? (
              <p className="text-xs text-neutral-500 py-8 text-center">
                No investigation activity recorded yet. Open a case to begin.
              </p>
            ) : (
              <div className="space-y-4">
                {activity.map((item, idx) => (
                  <div
                    key={idx}
                    className="border-l-2 border-amber-500/50 pl-3 py-0.5"
                  >
                    <p className="text-xs font-medium text-neutral-200">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-amber-400 mt-0.5">
                      {item.detail}
                    </p>
                    <p className="text-[10px] text-neutral-500 mt-0.5">
                      {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
