"use client";

import { deleteGist, getAllGist } from "@/app/actions/gist";
import { Copy, Eye, Trash2, Upload, Code2, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "@/app/auth/AuthContext";

interface Gist {
  id: string;
  title: string;
  code: string;
  language: string;
  visibility: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  user: { username: string };
}

const LANG_COLORS: Record<string, string> = {
  javascript: "#f7df1e",
  typescript: "#3178c6",
  python: "#3572A5",
  java: "#b07219",
  cpp: "#f34b7d",
  c: "#555555",
  go: "#00ADD8",
  rust: "#dea584",
  html: "#e34c26",
  css: "#563d7c",
  sql: "#e38c00",
  bash: "#89e051",
};

function timeAgo(date: Date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function AllGists() {
  const { user } = useAuth();
  const [gists, setGists] = useState<Gist[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterLang, setFilterLang] = useState("all");

  const fetchGists = async () => {
    setLoading(true);
    const response = await getAllGist();
    setGists((response?.gists as Gist[]) ?? []);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    const res = await deleteGist({ gistId: id });
    if (res?.success) {
      toast.success(res.message);
      setGists((prev) => prev.filter((g) => g.id !== id));
    } else {
      toast.error(res?.message || "Failed to delete.");
    }
  };

  useEffect(() => {
    fetchGists();
  }, []);

  const languages = [
    "all",
    ...Array.from(new Set(gists.map((g) => g.language))),
  ];
  const filtered = gists.filter((g) => {
    const matchSearch =
      g.title.toLowerCase().includes(search.toLowerCase()) ||
      g.user?.username.toLowerCase().includes(search.toLowerCase());
    const matchLang = filterLang === "all" || g.language === filterLang;
    return matchSearch && matchLang;
  });

  if (loading) {
    return (
      <div
        style={{
          background: "#0d0d1a",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "32px",
              height: "32px",
              border: "2px solid rgba(99,102,241,0.3)",
              borderTopColor: "#6366f1",
              borderRadius: "50%",
              animation: "spin 0.7s linear infinite",
            }}
          />
          <span style={{ color: "rgba(255,255,255,0.3)", fontSize: "13px" }}>
            Loading snippets...
          </span>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ background: "#0d0d1a", minHeight: "100vh", color: "white" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .cs-card { transition: border-color 0.2s, background 0.2s; }
        .cs-card:hover { border-color: rgba(99,102,241,0.3) !important; background: rgba(99,102,241,0.04) !important; }
        .cs-action { transition: all 0.15s; }
        .cs-action:hover { background: rgba(99,102,241,0.15) !important; border-color: rgba(99,102,241,0.3) !important; color: #a78bfa !important; }
        .cs-delete:hover { background: rgba(239,68,68,0.12) !important; border-color: rgba(239,68,68,0.25) !important; color: #f87171 !important; }
        .cs-search:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important; outline: none; }
        .cs-filter { transition: all 0.15s; cursor: pointer; }
        .cs-filter:hover { border-color: rgba(99,102,241,0.4) !important; color: #a78bfa !important; }
        .cs-filter-active { background: rgba(99,102,241,0.2) !important; border-color: rgba(99,102,241,0.5) !important; color: #a78bfa !important; }
        .cs-back:hover { color: #a78bfa !important; }
      `}</style>

      {/* Top accent */}
      <div
        style={{
          height: "3px",
          background: "linear-gradient(90deg,#6366f1,#8b5cf6,#a78bfa,#6366f1)",
          backgroundSize: "200% 100%",
          animation: "gradShift 4s linear infinite",
        }}
      />
      <style>{`@keyframes gradShift { to { background-position: 200% 0%; } }`}</style>

      {/* Navbar */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          height: "52px",
          background: "rgba(13,13,26,0.98)",
          borderBottom: "1px solid rgba(99,102,241,0.12)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "7px",
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
            >
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
          <Link
            href="/"
            style={{
              color: "white",
              fontWeight: 600,
              fontSize: "15px",
              textDecoration: "none",
              letterSpacing: "-0.01em",
            }}
          >
            CoShare
          </Link>
          <span style={{ color: "rgba(255,255,255,0.15)", fontSize: "13px" }}>
            /
          </span>
          <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "13px" }}>
            Browse
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {user && (
            <>
              <div
                style={{
                  width: "26px",
                  height: "26px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "white",
                }}
              >
                {user.username.slice(0, 2).toUpperCase()}
              </div>
              <span
                style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px" }}
              >
                @{user.username}
              </span>
            </>
          )}
          <Link
            href="/"
            style={{
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              border: "none",
              borderRadius: "7px",
              color: "white",
              fontSize: "12px",
              fontWeight: 600,
              padding: "6px 14px",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            + New Snippet
          </Link>
        </div>
      </nav>

      {/* Page content */}
      <div
        style={{ maxWidth: "860px", margin: "0 auto", padding: "32px 20px" }}
      >
        {/* Header */}
        <div style={{ marginBottom: "24px" }}>
          <h1
            style={{
              fontSize: "22px",
              fontWeight: 600,
              margin: "0 0 4px",
              letterSpacing: "-0.02em",
            }}
          >
            All CoShares
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.3)",
              fontSize: "13px",
              margin: 0,
            }}
          >
            {gists.length} public snippet{gists.length !== 1 ? "s" : ""} shared
            by the community
          </p>
        </div>

        {/* Search + filters */}
        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "20px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "rgba(255,255,255,0.25)",
              }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search snippets or users..."
              className="cs-search"
              style={{
                width: "100%",
                boxSizing: "border-box",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "8px",
                padding: "8px 12px 8px 34px",
                color: "white",
                fontSize: "13px",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
            />
          </div>

          {/* Language filter pills */}
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {languages.map((lang) => (
              <button
                key={lang}
                onClick={() => setFilterLang(lang)}
                className={`cs-filter ${filterLang === lang ? "cs-filter-active" : ""}`}
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "6px",
                  color: "rgba(255,255,255,0.45)",
                  fontSize: "12px",
                  padding: "6px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                {lang !== "all" && (
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: LANG_COLORS[lang] || "#888",
                      flexShrink: 0,
                    }}
                  />
                )}
                {lang === "all" ? "All" : lang}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        {search || filterLang !== "all" ? (
          <p
            style={{
              color: "rgba(255,255,255,0.25)",
              fontSize: "12px",
              marginBottom: "12px",
            }}
          >
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </p>
        ) : null}

        {/* Gist list */}
        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              color: "rgba(255,255,255,0.2)",
            }}
          >
            <Code2 size={32} style={{ margin: "0 auto 12px", opacity: 0.3 }} />
            <p style={{ fontSize: "15px", margin: "0 0 8px" }}>
              {search || filterLang !== "all"
                ? "No snippets match your search."
                : "No CoShares yet."}
            </p>
            <Link
              href="/"
              style={{
                color: "#6366f1",
                fontSize: "13px",
                textDecoration: "none",
              }}
            >
              Be the first to share code →
            </Link>
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {filtered.map((gist) => (
              <div
                key={gist.id}
                className="cs-card"
                style={{
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "12px",
                  padding: "16px 18px",
                  background: "rgba(255,255,255,0.02)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "12px",
                  }}
                >
                  {/* Left */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Title row */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "6px",
                      }}
                    >
                      <span
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          flexShrink: 0,
                          background: LANG_COLORS[gist.language] || "#888",
                        }}
                      />
                      <h2
                        style={{
                          fontSize: "14px",
                          fontWeight: 600,
                          margin: 0,
                          color: "white",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {gist.title}
                      </h2>
                    </div>

                    {/* Meta row */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}
                    >
                      {/* Avatar + username */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <div
                          style={{
                            width: "18px",
                            height: "18px",
                            borderRadius: "50%",
                            background:
                              "linear-gradient(135deg,#6366f1,#8b5cf6)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "9px",
                            fontWeight: 700,
                            color: "white",
                            flexShrink: 0,
                          }}
                        >
                          {gist.user?.username?.slice(0, 1).toUpperCase()}
                        </div>
                        <span
                          style={{
                            color: "rgba(255,255,255,0.35)",
                            fontSize: "12px",
                          }}
                        >
                          @{gist.user?.username}
                        </span>
                      </div>

                      <span
                        style={{
                          color: "rgba(255,255,255,0.12)",
                          fontSize: "11px",
                        }}
                      >
                        ·
                      </span>
                      <span
                        style={{
                          color: "rgba(255,255,255,0.25)",
                          fontSize: "12px",
                        }}
                      >
                        {timeAgo(gist.updatedAt)}
                      </span>
                      <span
                        style={{
                          fontSize: "11px",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(255,255,255,0.08)",
                          color: "rgba(255,255,255,0.35)",
                          fontFamily: "monospace",
                        }}
                      >
                        {gist.language}
                      </span>
                    </div>

                    {/* Code preview */}
                    <div
                      style={{
                        marginTop: "10px",
                        background: "rgba(0,0,0,0.25)",
                        borderRadius: "6px",
                        padding: "8px 12px",
                        border: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <p
                        style={{
                          color: "rgba(255,255,255,0.2)",
                          fontSize: "11px",
                          fontFamily: "'JetBrains Mono','Fira Code',monospace",
                          margin: 0,
                          lineHeight: "1.6",
                          overflow: "hidden",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                        }}
                      >
                        {gist.code}
                      </p>
                    </div>
                  </div>

                  {/* Right: actions */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "5px",
                      flexShrink: 0,
                    }}
                  >
                    <Link
                      href={`/coshare/${gist.id}`}
                      className="cs-action"
                      title="View code"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "32px",
                        height: "32px",
                        borderRadius: "7px",
                        border: "1px solid rgba(255,255,255,0.07)",
                        background: "transparent",
                        color: "rgba(255,255,255,0.35)",
                        textDecoration: "none",
                      }}
                    >
                      <Eye size={13} />
                    </Link>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `${window.location.origin}/coshare/${gist.id}`,
                        );
                        toast.success("Link copied!");
                      }}
                      className="cs-action"
                      title="Copy share link"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "32px",
                        height: "32px",
                        borderRadius: "7px",
                        border: "1px solid rgba(255,255,255,0.07)",
                        background: "transparent",
                        color: "rgba(255,255,255,0.35)",
                        cursor: "pointer",
                      }}
                    >
                      <Upload size={13} />
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(gist.code);
                        toast.success("Code copied!");
                      }}
                      className="cs-action"
                      title="Copy code"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "32px",
                        height: "32px",
                        borderRadius: "7px",
                        border: "1px solid rgba(255,255,255,0.07)",
                        background: "transparent",
                        color: "rgba(255,255,255,0.35)",
                        cursor: "pointer",
                      }}
                    >
                      <Copy size={13} />
                    </button>
                    {user?.userId === gist.userId && (
                      <button
                        onClick={() => handleDelete(gist.id)}
                        className="cs-action cs-delete"
                        title="Delete"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "32px",
                          height: "32px",
                          borderRadius: "7px",
                          border: "1px solid rgba(255,255,255,0.07)",
                          background: "transparent",
                          color: "rgba(255,255,255,0.25)",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
