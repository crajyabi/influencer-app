import React, { useState } from "react";
import { 
  Sparkles, 
  Mail, 
  Lock, 
  CheckCircle2, 
  ShieldAlert, 
  Plus, 
  ChevronRight, 
  ArrowLeft, 
  ShieldCheck, 
  Chrome,
  AlertOctagon,
  Database,
  HelpCircle,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

interface LoginScreenProps {
  onLoginSuccess?: (user: any) => void;
}

type AuthView = "login" | "register" | "forgot";

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const { 
    user,
    loading, 
    isSandbox, 
    error, 
    login, 
    signup, 
    resetPassword, 
    loginWithGoogle, 
    clearError 
  } = useAuth();

const [activeView, setActiveView] = useState<AuthView>("login");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
  
// Notice & success logs inside view components
  const [localMessage, setLocalMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const featureHighlights = [
  "AI Caption Generator",
  "Smart Hashtag Suggestions",
  "Brand Deal Management",
  "Team Collaboration Tools"
];

  const handleActionLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalMessage(null);
    setIsBusy(true);

    const success = await login(email, password);
    setIsBusy(false);
    if (success && onLoginSuccess && user) {
      onLoginSuccess(user);
    }
  };

  const handleActionSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalMessage(null);

    if (password.length < 6) {
      setLocalMessage("Password must contain at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setLocalMessage("Passwords do not match.");
      return;
    }

    setIsBusy(true);
    const success = await signup(email, password);
    setIsBusy(false);

    if (success) {
      if (isSandbox) {
        setLocalMessage("Success! Sandbox account registered and session activated automatically.");
      } else {
        setLocalMessage("Sign-up complete! Please verify your inbox to activate your credentials.");
      }
    }
  };

  const handleActionForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalMessage(null);
    
    if (!email) {
      setLocalMessage("Email handle is required.");
      return;
    }

    setIsBusy(true);
    const success = await resetPassword(email);
    setIsBusy(false);

    if (success) {
      if (isSandbox) {
        setLocalMessage("Sandbox recovery trigger activated! Simulated password reset link issued successfully.");
      } else {
        setLocalMessage("Password reset email sent! Check your email inbox for authorization.");
      }
    }
  };

  const handleGoogleOAuth = async () => {
    clearError();
    setLocalMessage(null);
    setIsBusy(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setLocalMessage("Could not spark Google Single-Sign-On flow.");
    } finally {
      setIsBusy(false);
    }
  };

  const switchView = (view: AuthView) => {
    clearError();
    setLocalMessage(null);
    setPassword("");
    setConfirmPassword("");
    setActiveView(view);
  };

  return (
    <div className="min-h-screen bg-[#030407] text-white flex flex-col justify-between p-6 relative overflow-hidden">
      
      {/* Extreme liquid glassy visual blob layer */}
      <div className="liquid-ambient-wrapper">
        <div className="liquid-orb-indigo" />
        <div className="liquid-orb-cyan" />
        <div className="liquid-orb-magenta" />
      </div>

      {/* Subtle matrix dots grid backdrop */}
      <div className="absolute inset-0 tech-grid-mesh pointer-events-none opacity-40 z-0" />

      {/* Top Header Row representing high performance meta status */}
      <div className="flex justify-between items-center max-w-7xl mx-auto w-full z-10">
        <div className="flex items-center gap-2.5">
          <div className="relative p-2.5 bg-gradient-to-br from-sky-400 via-indigo-500 to-pink-500 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/10 overflow-hidden shrink-0">
            <span className="logo-aura-glow" />
            <span className="logo-shine-overlay" />
            <Sparkles className="w-4 h-4 text-white relative z-10" />
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight text-white block uppercase">AURA STUDIO</span>
            <span className="text-[9px] text-[#A3A3A3] font-mono uppercase tracking-wider block">Enterprise Account Terminal</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Status badge representing current database state */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900/60 border border-white/[0.04] text-[10px] font-mono text-neutral-400">
            <span className={`w-1.5 h-1.5 rounded-full ${isSandbox ? 'bg-sky-500 animate-pulse' : 'bg-emerald-500 animate-pulse'}`} />
            <span>{isSandbox ? "SANDBOX SIMULATOR" : "SUPABASE LIVE CONNECTION"}</span>
          </div>
          <span className="text-xs text-neutral-500 font-mono">UTC: 22:04:10</span>
        </div>
      </div>

      {/* Primary Split grid framework */}
      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center py-10 z-10">
        
        {/* Left Side: Creative platform value guidelines */}
        <div className="lg:col-span-7 space-y-6 text-left">
          <span className="inline-flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-sky-400 bg-sky-500/5 border border-sky-500/15 px-3 py-1.5 rounded-full uppercase">
            🚀 NEXT-GEN AUTHENTICATION SYSTEM
          </span>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-white bg-gradient-to-b from-white via-neutral-100 to-neutral-500 bg-clip-text text-transparent">
            Manage Your Social Media Smarter with AI
          </h1>
          
          <p className="text-neutral-400 text-sm sm:text-base max-w-xl leading-relaxed">
            Plan content, generate captions, manage brand deals, and track growth from one simple dashboard.
          </p>

          <div className="space-y-4 pt-4 max-w-lg">
            {featureHighlights.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: The Glassmorphic terminal panel switcher */}
        <div className="lg:col-span-5 w-full relative">
          {/* Subtle decorative backing glow effect */}
          <div className="absolute inset-0 modal-aura-glow -z-10" />

          <div className="premium-glass-card p-6 sm:p-8 space-y-6 relative w-full overflow-hidden">
            
            {/* Supabase Notice banner */}
            {isSandbox && (
              <div className="p-3.5 bg-sky-500/[0.02] border border-sky-500/10 rounded-2xl flex items-start gap-2.5">
                <Database className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-[11px] font-semibold text-white">Demo Mode</h4>
                  <p className="text-[10px] text-zinc-500 leading-normal mt-0.5">
                    You are using the demo version. Your data is stored locally on this device.Add <code className="text-sky-400 font-mono text-[9px]">VITE_SUPABASE_URL</code> in settings to wire a live DB project!
                  </p>
                </div>
              </div>
            )}

            {/* Error alerts from AuthContext or form state change */}
            {(error || localMessage) && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-3.5 rounded-2xl border flex items-start gap-2.5 text-xs ${
                  error ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-teal-500/10 border-teal-500/20 text-teal-300"
                }`}
              >
                {error ? (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="font-semibold">{error ? "Authentication Alert" : "System Notification"}</p>
                  <p className="text-[11px] leading-normal text-opacity-90">{error || localMessage}</p>
                </div>
              </motion.div>
            )}

            {/* Animated Tab Switcher Content */}
            <AnimatePresence mode="wait">
              {activeView === "login" && (
                <motion.div
                  key="login-form-view"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <h3 id="panel-login-title" className="text-xl font-bold text-white tracking-tight">Start Your Influencer Journey</h3>
                    <p className="text-xs text-neutral-400">Sign in to continue to your dashboard.</p>
                  </div>

                  {/* FORM FIELDS */}
                  <form onSubmit={handleActionLogin} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="abinash@creator.com"
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-sky-400 text-xs font-mono transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <label className="font-mono text-neutral-400 uppercase tracking-widest">Password</label>
                        <button 
                          type="button"
                          onClick={() => switchView("forgot")}
                          className="text-sky-400 hover:text-sky-300 font-mono transition-colors"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                        <input
                          required
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Your security key"
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-sky-400 text-xs font-mono transition-all"
                        />
                      </div>
                    </div>

                    <button
                      id="submit-login-btn"
                      type="submit"
                      disabled={isBusy}
                      className="w-full py-3 bg-white text-black hover:bg-neutral-200 disabled:bg-neutral-800 disabled:text-neutral-500 transition-all font-semibold text-xs tracking-wider uppercase rounded-xl cursor-pointer flex items-center justify-center gap-2 mt-2"
                    >
                      {isBusy ? "Authenticating Session..." : "Sign In"}
                    </button>
                  </form>

                  {/* THIRD-PARTY SIGN IN */}
                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-white/[0.04]"></div>
                    <span className="flex-shrink mx-4 text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Synchronize OAuth</span>
                    <div className="flex-grow border-t border-white/[0.04]"></div>
                  </div>

                  <button
                    id="google-oauth-btn"
                    onClick={handleGoogleOAuth}
                    className="w-full py-3 bg-[#13161A] hover:bg-[#1E232A] border border-white/[0.05] text-neutral-300 hover:text-white transition-all font-mono text-xs rounded-xl flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <Chrome className="w-4 h-4 text-sky-400" />
                    <span>Continue With Google</span>
                  </button>

                  <div className="pt-2 text-center text-xs text-neutral-400">
                    <span>New collaborator to Aura? </span>
                    <button 
                      onClick={() => switchView("register")}
                      className="text-sky-400 hover:text-sky-300 font-semibold transition-colors"
                    >
                      Create Account
                    </button>
                  </div>
                </motion.div>
              )}

              {activeView === "register" && (
                <motion.div
                  key="register-form-view"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-5"
                >
                  <div className="space-y-1">
                    <h3 id="panel-register-title" className="text-xl font-bold text-white tracking-tight">Create Account</h3>
                    <p className="text-xs text-neutral-400">Create your account to get started.</p>
                  </div>

                  <form onSubmit={handleActionSignup} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="alex@influencermagic.com"
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-sky-400 text-xs font-mono transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest">Key (min 6 char)</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                          <input
                            required
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Passcode"
                            className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-sky-400 text-xs font-mono transition-all"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest">Verify Passcode</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                          <input
                            required
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Verify"
                            className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-sky-400 text-xs font-mono transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      id="submit-register-btn"
                      type="submit"
                      disabled={isBusy}
                      className="w-full py-3 bg-gradient-to-r from-sky-400 via-indigo-500 to-pink-500 text-white hover:opacity-95 disabled:bg-neutral-800 disabled:text-neutral-500 transition-all font-semibold text-xs tracking-wider uppercase rounded-xl cursor-pointer flex items-center justify-center gap-2 mt-2"
                    >
                      {isBusy ? "Establishing Accounts..." : "Create Account"}
                    </button>
                  </form>

                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-white/[0.04]"></div>
                    <span className="flex-shrink mx-4 text-[9px] font-mono text-zinc-500 uppercase tracking-widest">OAuth Integration</span>
                    <div className="flex-grow border-t border-white/[0.04]"></div>
                  </div>

                  <button
                    onClick={handleGoogleOAuth}
                    className="w-full py-3 bg-[#13161A] hover:bg-[#1E232A] border border-white/[0.05] text-neutral-300 hover:text-white transition-all font-mono text-xs rounded-xl flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <Chrome className="w-4 h-4 text-sky-400" />
                    <span>Register with Google</span>
                  </button>

                  <div className="pt-2 text-center text-xs text-neutral-400">
                    <span>Already synchronized? </span>
                    <button 
                      onClick={() => switchView("login")}
                      className="text-sky-400 hover:text-sky-300 font-semibold transition-colors"
                    >
                      Audit login portal
                    </button>
                  </div>
                </motion.div>
              )}

              {activeView === "forgot" && (
                <motion.div
                  key="forgot-form-view"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-5"
                >
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => switchView("login")}
                      className="p-1 px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.08] hover:text-white text-zinc-400 transition-all text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3 h-3" /> Login Panel
                    </button>
                  </div>

                  <div className="space-y-1">
                    <h3 id="panel-forgot-title" className="text-xl font-bold text-white tracking-tight">Recover Secure Credentials</h3>
                    <p className="text-xs text-neutral-400">Input your registered digital email below to trigger recovery steps.</p>
                  </div>

                  <form onSubmit={handleActionForgot} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest">Registered User Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="myregistered@email.com"
                          className="w-full pl-11 pr-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-sky-400 text-xs font-mono transition-all"
                        />
                      </div>
                    </div>

                    <button
                      id="submit-forgot-btn"
                      type="submit"
                      disabled={isBusy}
                      className="w-full py-3 bg-white/10 hover:bg-white/15 border border-white/10 text-white disabled:bg-neutral-800 disabled:text-neutral-500 transition-all font-semibold text-xs tracking-wider uppercase rounded-xl cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isBusy ? "Dispatching Token..." : "Dispatch Recovery Email"}
                    </button>
                  </form>

                  <div className="p-3 bg-white/[0.01] border border-white/[0.03] rounded-2xl flex items-start gap-2.5 text-zinc-500">
                    <HelpCircle className="w-4 h-4 shrink-0" />
                    <p className="text-[10px] leading-relaxed">
                      If your account parameters match, look out for simulated logs in sandbox developer settings, or in your inbox for live connected accounts.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pt-4 border-t border-white/[0.04] text-[10px] text-zinc-500 text-center uppercase tracking-widest font-mono">
              Secure Login
            </div>
          </div>
        </div>

      </div>

      {/* Footer Credits block */}
      <div className="max-w-7xl mx-auto w-full pt-8 border-t border-white/[0.03] flex flex-col md:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
        <span>© 2026 Aura Creative Tech Engine. Powered by secure user permissions and Supabase auth structures.</span>
        <div className="flex gap-4">
          <span className="cursor-pointer hover:text-white font-mono">API STATUS: ONLINE</span>
          <span>•</span>
          <span className="cursor-pointer hover:text-white">Security standard audits</span>
        </div>
      </div>

    </div>
  );
}
