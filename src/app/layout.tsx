import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Persona | Your Lifelong Companion",
  description: "An intelligent companion that listens, remembers, understands, and guides you throughout life. It's not for your mind. It's for your soul.",
};

import { AuthProvider } from "@/lib/AuthContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
