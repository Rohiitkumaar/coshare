"use client";

import React, { useEffect, useState } from "react";
import MonacoEditor from "@monaco-editor/react";
import { useParams, useRouter } from "next/navigation";
import { getSingleGist } from "@/app/actions/gist";
import { toast } from "react-toastify";
import Link from "next/link";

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

export default function GistView() {
  const [code, setCode] = useState<string>("");
  const [language, setLanguage] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [owner, setOwner] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const params = useParams<{ gistId: string | string[] }>();
  const gistId = Array.isArray(params.gistId)
    ? params.gistId[0]
    : params.gistId;

  const copyToClipboard = () => {
    if (!code) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Code copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied!");
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await getSingleGist({ gistId });
        if (!response?.gist?.code) {
          toast.error("CoShare not found.");
          return;
        }
        setCode(response.gist.code);
        setLanguage(response.gist.language);
        setTitle(response.gist.title);
        setOwner((response.gist as any).user?.username || "");
      } catch {
        toast.error("Error loading CoShare.");
      } finally {
        setLoading(false);
      }
    };
    if (gistId) fetchData();
  }, [gistId]);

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
            Loading snippet...
          </span>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#0d0d1a",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        color: "white",
      }}
    >
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes gradShift { to { background-position: 200% 0%; } }
        .cv-btn { transition: all 0.15s; }
        .cv-btn:hover { background: rgba(99,102,241,0.15) !important; border-color: rgba(99,102,241,0.35) !important; color: #a78bfa !important; }
        .cv-back:hover { color: #a78bfa !important; }
      `}</style>

      {/* Accent line */}
      <div
        style={{
          height: "3px",
          flexShrink: 0,
          background: "linear-gradient(90deg,#6366f1,#8b5cf6,#a78bfa,#6366f1)",
          backgroundSize: "200% 100%",
          animation: "gradShift 4s linear infinite",
        }}
      />

      {/* Navbar */}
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
        }}
      >
        {/* Left: logo + breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              textDecoration: "none",
            }}
          >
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
          </Link>
          <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
          <Link
            href="/coshares"
            className="cv-back"
            style={{
              color: "rgba(255,255,255,0.35)",
              fontSize: "13px",
              textDecoration: "none",
              transition: "color 0.2s",
            }}
          >
            Browse
          </Link>
          <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
          {/* Owner avatar + name */}
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <div
              style={{
                width: "18px",
                height: "18px",
                borderRadius: "50%",
                background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "9px",
                fontWeight: 700,
                color: "white",
              }}
            >
              {owner.slice(0, 1).toUpperCase()}
            </div>
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "13px" }}>
              @{owner}
            </span>
          </div>
        </div>

        {/* Right: action buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={copyLink}
            className="cv-btn"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "7px",
              color: "rgba(255,255,255,0.5)",
              fontSize: "12px",
              padding: "6px 12px",
              cursor: "pointer",
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
            Share
          </button>

          <button
            onClick={copyToClipboard}
            className="cv-btn"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: copied
                ? "rgba(99,102,241,0.2)"
                : "rgba(255,255,255,0.04)",
              border: `1px solid ${copied ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}`,
              borderRadius: "7px",
              color: copied ? "#a78bfa" : "rgba(255,255,255,0.5)",
              fontSize: "12px",
              padding: "6px 12px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {copied ? (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
            {copied ? "Copied!" : "Copy code"}
          </button>
        </div>
      </nav>

      {/* Editor chrome bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          height: "36px",
          flexShrink: 0,
          background: "#13131f",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        {/* Traffic lights */}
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
            padding: "4px 14px",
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
              color: "rgba(255,255,255,0.55)",
              fontSize: "12px",
              fontFamily: "monospace",
            }}
          >
            {title.trim().toLowerCase().replace(/\s+/g, "_") || "untitled"}.
            {EXT[language] || "txt"}
          </span>
          <span
            style={{
              fontSize: "10px",
              padding: "1px 6px",
              background: "rgba(99,102,241,0.15)",
              border: "1px solid rgba(99,102,241,0.25)",
              borderRadius: "3px",
              color: "#a78bfa",
              marginLeft: "4px",
            }}
          >
            read-only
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
          {code.split("\n").length} lines
        </span>
      </div>

      {/* Monaco */}
      <div style={{ flex: 1, overflow: "hidden" }}>
        <MonacoEditor
          height="100%"
          language={language}
          theme="vs-dark"
          value={code}
          options={{
            lineNumbers: "on",
            readOnly: true,
            fontSize: 14,
            minimap: { enabled: false },
            fontFamily:
              "'JetBrains Mono','Fira Code','Cascadia Code',monospace",
            fontLigatures: true,
            scrollBeyondLastLine: false,
            padding: { top: 16, bottom: 16 },
            smoothScrolling: true,
            cursorBlinking: "smooth",
          }}
        />
      </div>
    </div>
  );
}
