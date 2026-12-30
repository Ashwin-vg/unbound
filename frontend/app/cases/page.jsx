"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderSearch, ArrowRight, Loader2, Shield } from "lucide-react";
import AppShell from "../../components/AppShell";
import { api, getToken } from "../../lib/api";

export default function CasesDirectoryPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [cases, setCases] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      router.replace("/");
      return;
    }

    async function load() {
      try {
        const [meRes, casesRes] = await Promise.all([
          api.get("/api/auth/me"),
          api.get("/api/cases"),
        ]);
        setUser(meRes.data.user);
        setCases(casesRes.data.cases || []);
      } catch (err) {
        if (err.response?.status === 401) {
          router.replace("/");
          return;
        }
        setError("Failed to load case directory.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  const filtered =
    filter === "All" ? cases : cases.filter((c) => c.difficulty === filter);

  return (
    <AppShell user={user}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-amber-500 font-semibold">
              Incident Archive
            </p>
            <h2 className="text-2xl font-bold text-white mt-1 flex items-center gap-2">
              <FolderSearch className="w-6 h-6 text-amber-500" />
              Case Directory
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {["All", "Beginner", "Intermediate", "Advanced"].map((lvl) => (
              <button
                key={lvl}
                onClick={() => setFilter(lvl)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  filter === lvl
                    ? "bg-amber-600 text-black font-semibold"
                    : "bg-[#121317] text-neutral-400 border border-[#24262e] hover:text-white"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64 text-neutral-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
            <span>Loading cases...</span>
          </div>
        ) : error ? (
          <div className="p-4 rounded-lg bg-red-950/40 border border-red-900/60 text-sm text-red-300">
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 rounded-xl bg-[#121317] border border-[#24262e] text-center text-sm text-neutral-400">
            No cases match the selected difficulty filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="bg-[#121317] border border-[#24262e] rounded-xl p-6 flex flex-col justify-between hover:border-amber-500/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono text-amber-400">
                      {c.case_number}
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded bg-[#1b1d24] text-neutral-300 border border-[#2a2d37]">
                      {c.difficulty}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{c.title}</h3>
                  <p className="text-xs text-amber-500/90 mt-1 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    {c.category}
                  </p>
                  <p className="text-xs text-neutral-400 mt-3 leading-relaxed">
                    {c.summary}
                  </p>

                  <div className="mt-4 pt-4 border-t border-[#20222a] text-[11px] text-neutral-500 flex justify-between">
                    <span>
                      Evidence: {c.inspected_count}/{c.total_evidence} inspected
                    </span>
                    <span>Est. {c.estimated_time}</span>
                  </div>
                </div>

                <Link
                  href={`/cases/${c.id}`}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1a1c22] hover:bg-amber-600 hover:text-black text-neutral-200 text-xs font-semibold border border-[#2a2d37] transition-colors"
                >
                  {c.status === "completed"
                    ? `Review Case (${c.score}%)`
                    : c.status === "in_progress"
                    ? "Resume Investigation"
                    : "Open Investigation"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
