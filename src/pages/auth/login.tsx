import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import supabase from "../../config/supabaseClient";
import logo from "../../assets/nobglogo.png";
import HCaptcha from "@hcaptcha/react-hcaptcha";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-base text-white placeholder:text-gray-600 transition-colors hover:border-white/20 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30 disabled:cursor-not-allowed disabled:opacity-50";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-300";

type Status = { type: "error" | "success"; text: string } | null;

/* ---------- small helpers ---------- */

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width="20"
      height="20"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="m3 3 18 18" />}
    </svg>
  );
}

function BackLink() {
  return (
    <Link
      to="/"
      className="group inline-flex w-fit items-center gap-2 rounded-full text-sm font-medium text-gray-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]/60"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 transition-colors group-hover:bg-white/10">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform group-hover:-translate-x-0.5"
          aria-hidden="true"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      </span>
      Back to home
    </Link>
  );
}

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#0A0A0A] text-white lg:grid lg:grid-cols-[5fr_6fr]">
      {/* Brand panel: desktop only */}
      <aside className="relative hidden overflow-hidden border-r border-white/10 p-12 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#FF007F]/20 blur-3xl"
        />
        <img
          src={logo}
          alt="Glossx.claw"
          className="relative h-14 w-auto self-start"
        />

        <div className="relative max-w-md">
          <h2 className="playfair-display-header text-4xl font-bold leading-tight xl:text-5xl">
            Good to see you again.
          </h2>
          <p className="mt-5 leading-relaxed text-gray-400">
            Log in to browse the collections, book your next appointment, and
            check on your bookings.
          </p>
        </div>

        <p className="relative text-xs text-gray-500">
          © {new Date().getFullYear()} Glossx.claw
        </p>
      </aside>

      <main className="flex min-h-dvh flex-col px-5 py-6 sm:px-8 sm:py-8 lg:min-h-0 lg:px-12">
        <BackLink />

        <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
          <div className="w-full max-w-md sm:rounded-2xl sm:border sm:border-white/10 sm:bg-[#141414] sm:p-8 sm:shadow-2xl lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------- page ---------- */

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaKey = 0
  const captchaRef = useRef<HCaptcha>(null);
  const compactCaptcha = false;

  const busy = emailLoading || googleLoading || !captchaToken;

  // 1. GOOGLE LOGIN
  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setStatus(null);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) throw error;
    } catch (error: any) {
      setStatus({ type: "error", text: error.message });
      setGoogleLoading(false);
    }
  };

  // 2. EMAIL + PASSWORD LOGIN
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      setStatus({ type: "error", text: "Please complete the CAPTCHA." });
      return;
    }
    setEmailLoading(true);
    setStatus(null);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
        options: {
          captchaToken: captchaToken,
        },
      });

      if (authError) throw authError;

      if (user) {
        const { data: profile, error: profileError } = await supabase
          .from("user_profiles")
          .select(`*, roles ( name )`)
          .eq("id", user.id)
          .single();

        if (profileError) throw profileError;

        const roleName = profile?.roles?.name || "user";
        setStatus({ type: "success", text: "Logged in. Redirecting…" });

        setTimeout(() => {
          navigate(roleName === "admin" ? "/admin/dashboard" : "/dashboard", {
            replace: true,
          });
        }, 800);
      }
    } catch (error: any) {
      setStatus({
        type: "error",
        text: error.message?.includes("Invalid login credentials")
          ? "Incorrect email or password."
          : error.message,
      });

      setCaptchaToken(null);
      captchaRef.current?.resetCaptcha();
    } finally {
      setEmailLoading(false);
    }
  };

  const isError = status?.type === "error";

  return (
    <AuthShell>
      <img
        src={logo}
        alt="Glossx.claw"
        className="mb-6 h-12 w-auto sm:h-14 lg:hidden"
      />

      <header className="mb-8">
        <h1 className="playfair-display-header text-3xl font-bold sm:text-4xl">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-gray-400 sm:text-base">
          Log in to book your next set at Glossx.claw.
        </p>
      </header>

      {status && (
        <div
          role={isError ? "alert" : "status"}
          className={`mb-6 flex items-start gap-3 rounded-xl border p-3.5 text-sm ${
            isError
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : "border-green-500/30 bg-green-500/10 text-green-300"
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          >
            {isError ? (
              <>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
              </>
            ) : (
              <>
                <circle cx="12" cy="12" r="10" />
                <path d="m8 12 3 3 5-6" />
              </>
            )}
          </svg>
          <span>{status.text}</span>
        </div>
      )}

      {/* Fastest path first */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={googleLoading || emailLoading}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {googleLoading ? <Spinner /> : <GoogleIcon />}
        {googleLoading ? "Redirecting to Google" : "Continue with Google"}
      </button>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-gray-500">or log in with email</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={handleEmailLogin} className="flex flex-col gap-4">
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-1 my-1 flex w-10 items-center justify-center rounded-lg text-gray-500 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]/60"
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>
        </div>

        <div className="flex justify-center py-1">
          <HCaptcha
            key={captchaKey}
            ref={captchaRef}
            size={compactCaptcha ? "compact" : "normal"}
            theme="dark"
            sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
            onVerify={(token) => setCaptchaToken(token)}
            onExpire={() => setCaptchaToken(null)}
            onError={(err) => {
              setCaptchaToken(null);
              setStatus({ type: "error", text: `CAPTCHA failed: ${err}` });
            }}
            onChalExpired={() => setCaptchaToken(null)}
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF007F] py-3 text-sm font-semibold text-white shadow-lg shadow-[#FF007F]/20 transition-colors hover:bg-[#FF007F]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
        >
          {emailLoading && <Spinner />}
          {emailLoading ? "Logging in" : "Log in"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-400">
        Don’t have an account?{" "}
        <Link
          to="/sign-up"
          className="rounded font-medium text-[#FF007F] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]/60"
        >
          Sign up
        </Link>
      </p>
    </AuthShell>
  );
}
