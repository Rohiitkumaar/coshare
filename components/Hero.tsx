"use client";

import React, { useState } from "react";
import MonacoEditor from "@monaco-editor/react";
import { createGist } from "@/app/actions/gist";
import { toast } from "react-toastify";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/app/auth/AuthContext";
import { LoginModal } from "./LoginModal";
import Link from "next/link";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "c", label: "C" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "sql", label: "SQL" },
  { value: "bash", label: "Bash" },
];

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

const EXT: Record<string, string> = {
  javascript: "js",
  typescript: "ts",
  python: "py",
  java: "java",
  cpp: "cpp",
  c: "c",
  go: "go",
  rust: "rs",
  html: "html",
  css: "css",
  sql: "sql",
  bash: "sh",
};

export function CodeEditor() {
  const { user, isLoaded, logout } = useAuth();
  const [code, setCode] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [language, setLanguage] = useState<string>("javascript");
  const [loading, setLoading] = useState(false);

  const createGistHandler = async () => {
    if (!user) return;
    if (!title.trim()) {
      toast.error("Title is required.");
      return;
    }
    if (!code.trim()) {
      toast.error("Write some code first!");
      return;
    }
    setLoading(true);
    try {
      const response = await createGist({
        title,
        code,
        language,
        userId: user.userId,
      });
      if (response.success) {
        toast.success(response.message || "CoShare created!");
        setCode("");
        setTitle("");
      } else {
        toast.error(response.error || "Failed to create CoShare.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (isLoaded && !user) return <LoginModal />;

  return (
    <div
      className="w-full h-screen flex flex-col"
      style={{ background: "#0d0d1a" }}
    >
      {/* Animated top accent */}
      <div
        style={{
          height: "3px",
          flexShrink: 0,
          background: "linear-gradient(90deg,#6366f1,#8b5cf6,#a78bfa,#6366f1)",
          backgroundSize: "200% 100%",
          animation: "gradShift 4s linear infinite",
        }}
      />

      <style>{`
        @keyframes gradShift { to { background-position: 200% 0%; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .cs-share:hover { background: linear-gradient(135deg,#4f52cc,#7c3aed) !important; transform: translateY(-1px); box-shadow: 0 4px 16px rgba(99,102,241,0.4) !important; }
        .cs-share:active { transform: translateY(0); }
        .cs-title:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.2) !important; }
        .cs-logout:hover { color: #f87171 !important; }
        .cs-browse:hover { color: #a78bfa !important; }
      `}</style>

      {/* ── Navbar ── */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          height: "52px",
          flexShrink: 0,
          background: "rgba(13,13,26,0.98)",
          borderBottom: "1px solid rgba(99,102,241,0.12)",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "8px",
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
            >
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
          <span
            style={{
              color: "white",
              fontWeight: 600,
              fontSize: "15px",
              letterSpacing: "-0.01em",
            }}
          >
            CoShare
          </span>
        </div>

        {/* Title input */}
        <div style={{ flex: 1, maxWidth: "400px", margin: "0 20px" }}>
          <input
            type="text"
            value={title}
            placeholder="Untitled snippet..."
            onChange={(e) => setTitle(e.target.value)}
            className="cs-title"
            style={{
              width: "100%",
              boxSizing: "border-box",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "8px",
              padding: "7px 14px",
              color: "white",
              fontSize: "13px",
              outline: "none",
              transition: "border-color 0.2s, box-shadow 0.2s",
            }}
          />
        </div>

        {/* Right controls */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexShrink: 0,
          }}
        >
          {/* Language select */}
          <Select onValueChange={setLanguage} value={language}>
            <SelectTrigger
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "8px",
                color: "rgba(255,255,255,0.75)",
                fontSize: "13px",
                height: "34px",
                minWidth: "138px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "7px" }}
              >
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: LANG_COLORS[language] || "#888",
                  }}
                />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Language</SelectLabel>
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.value} value={l.value}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <span
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          background: LANG_COLORS[l.value] || "#888",
                          flexShrink: 0,
                        }}
                      />
                      {l.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <div
            style={{
              width: "1px",
              height: "20px",
              background: "rgba(255,255,255,0.08)",
            }}
          />

          {/* Browse link */}
          <Link
            href="/coshares"
            className="cs-browse"
            style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: "13px",
              textDecoration: "none",
              transition: "color 0.2s",
              whiteSpace: "nowrap",
            }}
          >
            Visit CoShares →
          </Link>

          {/* Share button */}
          <button
            onClick={createGistHandler}
            disabled={loading}
            className="cs-share"
            style={{
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              border: "none",
              borderRadius: "8px",
              color: "white",
              fontSize: "13px",
              fontWeight: 600,
              padding: "7px 18px",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 8px rgba(99,102,241,0.25)",
            }}
          >
            {loading ? (
              <span
                style={{
                  display: "inline-block",
                  width: "13px",
                  height: "13px",
                  border: "2px solid rgba(255,255,255,0.35)",
                  borderTopColor: "white",
                  borderRadius: "50%",
                  animation: "spin 0.6s linear infinite",
                }}
              />
            ) : (
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <polyline points="16 6 12 2 8 6" />
                <line x1="12" y1="2" x2="12" y2="15" />
              </svg>
            )}
            {loading ? "Sharing..." : "Share"}
          </button>

          <div
            style={{
              width: "1px",
              height: "20px",
              background: "rgba(255,255,255,0.08)",
            }}
          />

          {/* User info + logout */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "11px",
                fontWeight: 700,
                color: "white",
                flexShrink: 0,
              }}
            >
              {user?.username?.slice(0, 2).toUpperCase()}
            </div>
            <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "13px" }}>
              @{user?.username}
            </span>
            <button
              onClick={logout}
              title="Sign out"
              className="cs-logout"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "rgba(255,255,255,0.2)",
                padding: "2px",
                display: "flex",
                alignItems: "center",
                transition: "color 0.2s",
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* ── Editor chrome bar ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          height: "34px",
          flexShrink: 0,
          background: "#13131f",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        {/* macOS dots */}
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div
              key={c}
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: c,
              }}
            />
          ))}
        </div>

        {/* Filename tab */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "#1e1e2e",
            borderRadius: "6px 6px 0 0",
            padding: "4px 12px",
            border: "1px solid rgba(255,255,255,0.06)",
            borderBottom: "none",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              flexShrink: 0,
              background: LANG_COLORS[language] || "#888",
            }}
          />
          <span
            style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: "12px",
              fontFamily: "monospace",
            }}
          >
            {(title.trim() || "untitled").toLowerCase().replace(/\s+/g, "_")}.
            {EXT[language] || "txt"}
          </span>
        </div>

        {/* Line count */}
        <span
          style={{
            color: "rgba(255,255,255,0.18)",
            fontSize: "11px",
            fontFamily: "monospace",
          }}
        >
          {code.split("\n").length} ln
        </span>
      </div>

      {/* ── Monaco Editor ── */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        <MonacoEditor
          height="100%"
          language={language}
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value || "")}
          options={{
            lineNumbers: "on",
            fontSize: 14,
            minimap: { enabled: false },
            fontFamily:
              "'JetBrains Mono','Fira Code','Cascadia Code',monospace",
            fontLigatures: true,
            scrollBeyondLastLine: false,
            padding: { top: 16, bottom: 16 },
            renderLineHighlight: "line",
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            tabSize: 2,
          }}
        />
      </div>
    </div>
  );
}
