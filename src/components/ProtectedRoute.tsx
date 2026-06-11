import React from "react";
import { useAuth } from "../context/AuthContext";
import { Sparkles } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#06080B] flex flex-col items-center justify-center space-y-4">
        {/* Sleek aesthetic loading ring */}
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-white/[0.05] border-t-amber-500 animate-spin" />
          <Sparkles className="absolute w-4 h-4 text-amber-500 animate-pulse" />
        </div>
        <p className="text-xs font-mono text-neutral-500 tracking-widest uppercase">
          Verifying Security Credentials...
        </p>
      </div>
    );
  }

  // If no user session is verified, we render our unified Auth component.
  // This acts as a client-side middleware router shield.
  if (!user) {
    return null; // The parent handler in App.tsx or routing will display the LoginScreen
  }

  return <>{children}</>;
}
