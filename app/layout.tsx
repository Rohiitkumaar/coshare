import type { Metadata } from "next";
import "./globals.css";
import { ToastWrapper } from "@/components/ToastWrapper";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { AuthProvider } from "@/app/auth/AuthContext";

export const metadata: Metadata = {
  title: "CoShare",
  description: "Code sharing platform",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="max-w-[1600px] h-full mx-auto">
        <ThemeProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
        <ToastWrapper />
      </body>
    </html>
  );
}
