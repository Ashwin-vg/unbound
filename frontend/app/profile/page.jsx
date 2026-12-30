"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, Loader2, UserCheck } from "lucide-react";
import AppShell from "../../components/AppShell";
import { api, getToken } from "../../lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      router.replace("/");
      return;
    }

    async function load() {
      try {
        const res = await api.get("/api/profile");
        setProfile(res.data);
      } catch (err) {
        if (err.response?.status === 401) {
          router.replace("/");
          return;
        }
        setError("Failed to load investigator profile.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  return (
    <AppShell user={profile?.user}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-amber-500 font-semibold">
            Personnel Dossier
          </p>
          <h2 className="text-2xl font-bold text-white mt-1 flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-amber-500" />
            Investigator Profile
          </h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64 text-neutral-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
            <span>Loading dossier...</span>
          </div>
        ) : error ? (
          <div className="p-4 rounded-lg bg-red-950/40 border border-red-900/60 text-sm text-red-300">
            {error}
          </div>
        ) : (
          profile && (
            <>
              {/* Identity & Stats */}
              <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    {profile.user.name}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    {profile.user.email} · {profile.user.role}
                  </p>
                </div>
                <div className="flex gap-6">
                  <div>
                    <p className="text-[11px] uppercase text-neutral-500">
                      Completed
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {profile.stats.completed_cases}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-neutral-500">
                      Accuracy
                    </p>
                    <p className="text-2xl font-bold text-amber-400">
                      {profile.stats.average_accuracy}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-neutral-500">
                      Submissions
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {profile.stats.total_submissions}
                    </p>
                  </div>
                </div>
              </div>

              {/* Achievements */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300 mb-3">
                  Achievements
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {profile.achievements.map((ach) => (
                    <div
                      key={ach.id}
                      className={`p-5 rounded-xl border ${
                        ach.unlocked
                          ? "bg-[#14161b] border-amber-500/40"
                          : "bg-[#0e0f12] border-[#1f2128] opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Award
                          className={`w-4 h-4 ${
                            ach.unlocked ? "text-amber-400" : "text-neutral-600"
                          }`}
                        />
                        <h4 className="text-sm font-semibold text-white">
                          {ach.title}
                        </h4>
                      </div>
                      <p className="text-xs text-neutral-400">
                        {ach.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submission History */}
              <div className="bg-[#121317] border border-[#24262e] rounded-xl p-6">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300 mb-4">
                  Investigation History
                </h3>
                {profile.history.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-6 text-center">
                    No cases submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {profile.history.map((h, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-lg bg-[#0d0e11] border border-[#22242c] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <CheckCircle2
                              className={`w-4 h-4 ${
                                h.suspect_correct
                                  ? "text-emerald-400"
                                  : "text-amber-400"
                              }`}
                            />
                            <span className="text-sm font-semibold text-white">
                              {h.case_title}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-400 mt-1">
                            {h.conclusion}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-bold text-amber-400">
                            {h.score}%
                          </span>
                          <p className="text-[10px] text-neutral-500">
                            {new Date(h.submitted_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )
        )}
      </div>
    </AppShell>
  );
}
