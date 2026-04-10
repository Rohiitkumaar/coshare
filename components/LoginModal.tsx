"use client";

import { useState, useEffect } from "react";
import { signin, signup, checkUsername } from "@/app/actions/user";
import { useAuth } from "@/app/auth/AuthContext";
import { toast } from "react-toastify";
import { Loader } from "@/components/ui/Loader";

export function LoginModal() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [isNewUser, setIsNewUser] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"username" | "pin">("username");

  // Step 1: Check if username exists
  const handleUsernameSubmit = async () => {
    const trimmed = username.trim().toLowerCase();
    if (!trimmed || trimmed.length < 2) {
      toast.error("Username must be at least 2 characters.");
      return;
    }
    if (!/^[a-z0-9_]+$/.test(trimmed)) {
      toast.error("Only letters, numbers and underscores allowed.");
      return;
    }

    setLoading(true);
    const { exists } = await checkUsername(trimmed);
    setUsername(trimmed);
    setIsNewUser(!exists);
    setStep("pin");
    setLoading(false);
  };

  // Step 2: Submit PIN
  const handlePinSubmit = async () => {
    if (!/^\d{4}$/.test(pin)) {
      toast.error("PIN must be exactly 4 digits.");
      return;
    }

    setLoading(true);
    const action = isNewUser ? signup : signin;
    const res = await action({ username, pin });

    if (res.success && res.userId && res.username) {
      login({ userId: res.userId, username: res.username });
      toast.success(res.message || "Welcome!");
    } else {
      toast.error(res.message || "Something went wrong.");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (pin.length === 4) {
      handlePinSubmit();
    }
  }, [pin]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-black via-gray-950 to-gray-900 backdrop-blur-md animate-fadeIn">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative w-full max-w-md mx-4 bg-gradient-to-b from-gray-900/95 to-black/95 border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-slideUp backdrop-blur-xl">
        {/* Top gradient accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500"></div>

        <div className="p-8 sm:p-10">
          {/* Logo & Branding */}
          <div className="mb-10 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-2xl shadow-lg shadow-purple-500/20">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                  />
                </svg>
              </div>

              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                CoShare
              </h1>
            </div>

            <p className="text-gray-400 text-sm">Code sharing made simple</p>
          </div>

          {/* Username Step */}
          {step === "username" && (
            <div className="space-y-6 animate-fadeIn">
              <div>
                <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider block mb-3">
                  Username
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">
                    @
                  </span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleUsernameSubmit()
                    }
                    placeholder="your_username"
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all duration-200 hover:bg-white/[0.07]"
                    autoFocus
                  />
                </div>
                <p className="text-gray-500 text-xs mt-3 flex items-center gap-2">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  New? We'll create your account automatically
                </p>
              </div>

              <button
                onClick={handleUsernameSubmit}
                disabled={loading || !username.trim()}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <Loader />
                ) : (
                  <>
                    Continue
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </>
                )}
              </button>
            </div>
          )}

          {/* PIN Step */}
          {step === "pin" && (
            <div className="space-y-6 animate-fadeIn">
              <button
                onClick={() => {
                  setStep("username");
                  setPin("");
                  setIsNewUser(null);
                }}
                className="text-gray-400 text-sm hover:text-white transition-colors flex items-center gap-2 group mb-2"
              >
                <svg
                  className="w-4 h-4 group-hover:-translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back to username
              </button>

              {/* User Badge */}
              <div className="flex items-center justify-center gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {username.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-white font-medium">@{username}</span>
                </div>
                {isNewUser !== null && (
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-semibold backdrop-blur-sm ${
                      isNewUser
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-emerald-500/20 shadow-sm"
                        : "bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-blue-500/20 shadow-sm"
                    }`}
                  >
                    {isNewUser ? "✨ New" : "👋 Welcome"}
                  </span>
                )}
              </div>

              <div>
                <label className="text-gray-400 text-xs font-semibold uppercase tracking-wider block mb-3">
                  {isNewUser ? "Create Your PIN" : "Enter PIN"}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) =>
                    setPin(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  onKeyDown={(e) => e.key === "Enter" && handlePinSubmit()}
                  placeholder="••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-5 text-white text-center text-3xl tracking-[1.5rem] placeholder:text-white/20 placeholder:tracking-[1.5rem] focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all duration-200 hover:bg-white/[0.07] font-mono"
                  autoFocus
                />
                {isNewUser && (
                  <p className="text-gray-500 text-xs mt-3 flex items-center gap-2">
                    <svg
                      className="w-3.5 h-3.5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Keep this PIN safe — you'll need it on other devices
                  </p>
                )}
              </div>

              <button
                onClick={handlePinSubmit}
                disabled={loading || pin.length !== 4}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold py-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <Loader />
                ) : (
                  <>
                    {isNewUser ? "Create Account" : "Sign In"}
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <p className="text-gray-500 text-xs text-center flex items-center justify-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              No email. No password. Just you and your code.
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.4s ease-out;
        }

        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}
