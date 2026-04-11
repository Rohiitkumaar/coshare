"use client";

import { useEffect, useState } from "react";
import { getAllUsersAdmin, getAllGistsAdmin, getAdminStats } from "@/app/actions/admin";
import { deleteGist } from "@/app/actions/gist";
import { deleteGist as removeGist } from "@/app/actions/gist";
import { Users, Trash2, AlertTriangle,  Code2, Clock, TrendingUp, Shield } from "lucide-react";
import { toast } from "react-toastify";

// ─── Types ───────────────────────────────────────────────────────────────────

interface AdminUser {
  id: string;
  username: string;
  createdAt: Date;
  lastActiveAt: Date;
  lastLoginAt: Date;
  _count: { gists: number };
}

interface AdminGist {
  id: string;
  title: string;
  language: string;
  createdAt: Date;
  user: { username: string };
}

interface Stats {
  totalUsers: number;
  totalGists: number;
  recentGists: AdminGist[];
}

// ─── Helper ──────────────────────────────────────────────────────────────────

function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function isRecentlyActive(date: Date) {
  return Date.now() - new Date(date).getTime() < 24 * 60 * 60 * 1000; // within 24h
}

// ─── Admin Guard ─────────────────────────────────────────────────────────────

const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "0000";

// ─── Component ───────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [pinError, setPinError] = useState(false);

  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [gists, setGists] = useState<AdminGist[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"overview" | "users" | "gists">("overview");

  const [deleteGist, setDeleteGist] = useState<AdminGist | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  function formatDateTime(date: Date) {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const handleDeleteGist = async (gistId: string) => {
    try {
      const result = await removeGist({ gistId });

      if (result.success) {
        toast.success("Gist deleted successfully");
        setGists((prev) => prev.filter((g) => g.id !== gistId));
        setStats((prev) =>
          prev ? { ...prev, totalGists: prev.totalGists - 1 } : null,
        );
        setDeleteGist(null);
      } else {
        toast.error(result.message || "Failed to delete gist");
      }
    } catch (error) {
      toast.error("Error deleting gist");
    }
  };

  // Filter gists based on search
  const filteredGists = gists.filter(
    (g) =>
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.language.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Filter users based on search
  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Delete Modal Component
  const DeleteModal = deleteGist ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md mx-4 bg-[#0f0f0f] border border-red-500/20 rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-red-600 to-orange-600 p-6 flex items-center gap-3">
          <AlertTriangle className="text-white" size={24} />
          <div>
            <h2 className="text-xl font-bold text-white">Delete Gist</h2>
            <p className="text-white/80 text-sm">
              This action cannot be undone
            </p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-white/5 border border-white/10 rounded-lg p-4">
            <p className="text-white/50 text-xs mb-2">
              You are about to delete:
            </p>
            <p className="text-white font-medium">{deleteGist.title}</p>
            <p className="text-white/40 text-sm mt-1">
              by @{deleteGist.user.username}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setDeleteGist(null)}
              className="flex-1 bg-white/5 hover:bg-white/10 text-white font-medium py-3 rounded-lg transition-all border border-white/10"
            >
              Cancel
            </button>
            <button
              onClick={() => handleDeleteGist(deleteGist.id)}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-3 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  const handleAdminLogin = () => {
    if (adminPin === ADMIN_PIN) {
      setAuthenticated(true);
      setPinError(false);
    } else {
      setPinError(true);
      setAdminPin("");
    }
  };

  useEffect(() => {
    if (!authenticated) return;
    const load = async () => {
      setLoading(true);
      const [s, u, g] = await Promise.all([
        getAdminStats(),
        getAllUsersAdmin(),
        getAllGistsAdmin(),
      ]);
      if (s.success) setStats(s as unknown as Stats);
      if (u.success) setUsers(u.users as AdminUser[]);
      if (g.success) setGists(g.gists as AdminGist[]);
      setLoading(false);
    };
    load();
  }, [authenticated]);

  // ── Admin PIN gate ─────────────────────────────────────────────────────────
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-8">
            <Shield size={20} className="text-white/40" />
            <span className="text-white/40 text-sm font-medium uppercase tracking-widest">
              Admin Access
            </span>
          </div>

          <h1 className="text-3xl font-bold text-white mb-1">Dashboard</h1>
          <p className="text-white/30 text-sm mb-8">
            Enter admin PIN to continue
          </p>

          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={adminPin}
            onChange={(e) => {
              setAdminPin(e.target.value.replace(/\D/g, "").slice(0, 4));
              setPinError(false);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleAdminLogin()}
            placeholder="• • • •"
            className={`w-full bg-white/5 border rounded-xl px-4 py-4 text-white text-center text-3xl tracking-[1.5rem] placeholder:text-white/10 focus:outline-none transition-all ${
              pinError
                ? "border-red-500/50 focus:border-red-500/70"
                : "border-white/10 focus:border-white/25"
            }`}
            autoFocus
          />

          {pinError && (
            <p className="text-red-400 text-xs mt-2 text-center">
              Incorrect PIN
            </p>
          )}

          <button
            onClick={handleAdminLogin}
            disabled={adminPin.length !== 4}
            className="w-full mt-4 bg-white text-black font-semibold py-3 rounded-xl hover:bg-white/90 transition-all disabled:opacity-30"
          >
            Enter Dashboard →
          </button>

          <p className="text-white/20 text-xs text-center mt-6">
            Set NEXT_PUBLIC_ADMIN_PIN in your .env
          </p>
        </div>
      </div>
    );
  }

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <p className="text-white/30 text-sm">Loading dashboard...</p>
      </div>
    );
  }

  const activeToday = users.filter((u) =>
    isRecentlyActive(u.lastActiveAt),
  ).length;

  // ── Dashboard ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#080808] text-white">
      {DeleteModal}
      {/* Header */}
      <div className="border-b border-white/5 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <a
            href="/"
            className="text-white/40 text-sm hover:text-white/70 transition-colors"
          >
            ← CoShare
          </a>
          <span className="text-white/10">/</span>
          <span className="text-white/60 text-sm font-medium">Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-white/30 text-xs">
            {activeToday} active today
          </span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
        <p className="text-white/30 text-sm mb-8">CoShare activity overview</p>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Total Users",
              value: stats?.totalUsers ?? 0,
              icon: Users,
              color: "text-blue-400",
            },
            {
              label: "Total Gists",
              value: stats?.totalGists ?? 0,
              icon: Code2,
              color: "text-green-400",
            },
            {
              label: "Active Today",
              value: activeToday,
              icon: TrendingUp,
              color: "text-yellow-400",
            },
            {
              label: "Avg Gists/User",
              value: stats?.totalUsers
                ? (stats.totalGists / stats.totalUsers).toFixed(1)
                : "0",
              icon: Clock,
              color: "text-purple-400",
            },
          ].map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="bg-white/3 border border-white/8 rounded-xl p-5"
            >
              <Icon size={18} className={`${color} mb-3 opacity-70`} />
              <p className="text-3xl font-bold">{value}</p>
              <p className="text-white/40 text-xs mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-white/5">
          {(["overview", "users", "gists"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium capitalize transition-all rounded-t-lg ${
                tab === t
                  ? "text-white border-b-2 border-white"
                  : "text-white/30 hover:text-white/60"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ─────────────────────────────────────────────────── */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-white/60 text-xs uppercase tracking-widest mb-3 font-medium">
                Recent Activity
              </h2>
              <div className="space-y-2">
                {stats?.recentGists.map((gist) => (
                  <div
                    key={gist.id}
                    className="flex items-center justify-between bg-white/2 border border-white/6 rounded-lg px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-white/20 font-mono text-xs bg-white/5 px-2 py-0.5 rounded">
                        {gist.language}
                      </span>
                      <span className="text-white/80 text-sm">
                        {gist.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-white/30 text-xs">
                      <span>@{gist.user.username}</span>
                      <span>{timeAgo(gist.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top contributors */}
            <div>
              <h2 className="text-white/60 text-xs uppercase tracking-widest mb-3 font-medium">
                Top Contributors
              </h2>
              <div className="space-y-2">
                {[...users]
                  .sort((a, b) => b._count.gists - a._count.gists)
                  .slice(0, 5)
                  .map((u, i) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between bg-white/2 border border-white/6 rounded-lg px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-white/20 text-xs w-5">
                          #{i + 1}
                        </span>
                        <span className="text-white/80 text-sm">
                          @{u.username}
                        </span>
                        {isRecentlyActive(u.lastActiveAt) && (
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                        )}
                      </div>
                      <span className="text-white/40 text-xs">
                        {u._count.gists} gists
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Users Tab ────────────────────────────────────────────────────── */}
        {tab === "users" && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-white/60 text-xs uppercase tracking-widest font-medium">
                All Users ({users.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/30 text-xs uppercase tracking-widest border-b border-white/5">
                    <th className="text-left pb-3 font-medium">Username</th>
                    <th className="text-left pb-3 font-medium">Gists</th>
                    <th className="text-left pb-3 font-medium">Last Login</th>
                    <th className="text-left pb-3 font-medium">Last Active</th>
                    <th className="text-left pb-3 font-medium">Joined</th>
                    <th className="text-left pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/4">
                  {filteredUsers.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-white/2 transition-colors"
                    >
                      <td className="py-3 font-mono text-white/80">
                        @{u.username}
                      </td>
                      <td className="py-3 text-white/50">{u._count.gists}</td>
                      <td className="py-3 text-white/40 text-xs">
                        {u.lastLoginAt
                          ? formatDateTime(u.lastLoginAt)
                          : "Never"}
                      </td>
                      <td className="py-3 text-white/40">
                        {timeAgo(u.lastActiveAt)}
                      </td>
                      <td className="py-3 text-white/30 text-xs">
                        {new Date(u.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            isRecentlyActive(u.lastActiveAt)
                              ? "bg-green-500/15 text-green-400 border border-green-500/20"
                              : "bg-white/5 text-white/25 border border-white/8"
                          }`}
                        >
                          {isRecentlyActive(u.lastActiveAt)
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Gists Tab ────────────────────────────────────────────────────── */}
        {tab === "gists" && (
          <div>
            <div className="mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gists..."
                className="w-full max-w-md bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 transition-all"
              />
            </div>

            <h2 className="text-white/60 text-xs uppercase tracking-widest mb-3 font-medium">
              All Gists ({gists.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/30 text-xs uppercase tracking-widest border-b border-white/5">
                    <th className="text-left pb-3 font-medium">Title</th>
                    <th className="text-left pb-3 font-medium">Owner</th>
                    <th className="text-left pb-3 font-medium">Language</th>
                    <th className="text-left pb-3 font-medium">Created</th>
                    <th className="text-left pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/4">
                  {filteredGists.map((g) => (
                    <tr
                      key={g.id}
                      className="hover:bg-white/2 transition-colors"
                    >
                      <td className="py-3 text-white/80 max-w-xs truncate">
                        <a
                          href={`/coshare/${g.id}`}
                          className="hover:text-blue-400 transition-colors"
                        >
                          {g.title}
                        </a>
                      </td>
                      <td className="py-3 text-white/40 font-mono text-xs">
                        @{g.user.username}
                      </td>
                      <td className="py-3">
                        <span className="text-xs px-2 py-0.5 rounded bg-white/5 text-white/40">
                          {g.language}
                        </span>
                      </td>
                      <td className="py-3 text-white/30 text-xs">
                        {timeAgo(g.createdAt)}
                      </td>
                      <td className="py-3">
                        {" "}
                        <button
                          onClick={() => setDeleteGist(g)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded-lg transition-all"
                          title="Delete gist"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
