"use client";

import { Button } from "./button";
import { useEffect, useState } from "react";
import { ArrowRight, Copy, LogOut, Share, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { Loader } from "./Loader";
import { useAuth } from "@/app/auth/AuthContext";

export const AppBar = ({
  copyToClipboard,
  createGistHandler,
  loading,
}: {
  copyToClipboard?: () => void;
  createGistHandler?: () => void;
  loading?: boolean;
}) => {
  const { user, logout } = useAuth();
  const [isHomePage, setIsHomePage] = useState(false);
  const [isGistPage, setIsGistPage] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsHomePage(window.location.pathname === "/");
      setIsGistPage(window.location.pathname === "/coshares");
    }
  }, []);

  return (
    <div className="w-full flex justify-between items-center gap-3 bg-black text-white px-5 h-[9vh] border-b border-white/5">
      <Link href="/" className="text-xl font-semibold tracking-tight">
        CoShare
      </Link>

      <div className="flex items-center gap-3">
        {/* View page: copy button */}
        {!isHomePage && !isGistPage && (
          <Button onClick={copyToClipboard} variant="default" className="cursor-pointer">
            <Copy size={16} />
          </Button>
        )}

        {/* Home page: nav + share */}
        {isHomePage && (
          <>
            <Link
              href="/coshares"
              className="flex items-center gap-1 p-2 text-white/60 hover:text-white transition-colors text-sm"
            >
              All CoShares
              <ArrowRight size={14} />
            </Link>
            <Button
              onClick={createGistHandler}
              className="border border-white/10 cursor-pointer hover:text-blue-400"
              title="Share Code"
            >
              {loading ? <Loader /> : <Share size={16} />}
            </Button>
          </>
        )}

        {/* User info */}
        {user && (
          <div className="flex items-center gap-2 border-l border-white/10 pl-3">
            <span className="text-white/50 text-sm hidden sm:block">@{user.username}</span>
            <button
              onClick={logout}
              title="Sign out"
              className="p-1.5 text-white/30 hover:text-white/70 transition-colors"
            >
              <LogOut size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
