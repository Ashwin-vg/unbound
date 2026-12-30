"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderSearch,
  UserCheck,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { clearToken } from "../lib/api";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cases", label: "Case Directory", icon: FolderSearch },
  { href: "/profile", label: "Investigator Profile", icon: UserCheck },
];

export default function AppShell({ children, user }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    clearToken();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#f1f1f3] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#111216] border-b md:border-b-0 md:border-r border-[#24262e] flex flex-col justify-between shrink-0">
        <div>
          <div className="p-6 border-b border-[#24262e]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] tracking-[0.35em] text-neutral-500 uppercase">
                  Unbound Systems
                </p>
                <h1 className="text-lg font-bold tracking-[0.2em] text-white">
                  BLACKBOX
                </h1>
              </div>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                      : "text-neutral-400 hover:text-neutral-100 hover:bg-[#1a1c22]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#24262e]">
          {user && (
            <div className="mb-3 px-2">
              <p className="text-xs font-medium text-neutral-200 truncate">
                {user.name}
              </p>
              <p className="text-[11px] text-neutral-500 truncate">
                {user.email}
              </p>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-neutral-400 hover:text-red-400 hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
