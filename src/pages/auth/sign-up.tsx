import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import supabase from "../../config/supabaseClient";
import logo from "../../assets/nobglogo.png";


const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/60 px-4 py-3 text-base text-white placeholder:text-gray-600 transition-colors hover:border-white/20 focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-300";

/* ---------- small helpers ---------- */

// hCaptcha's normal widget is 303px wide; switch to compact on very narrow phones
function useCompactCaptcha() {
  const [compact, setCompact] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 360,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 359px)");
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return compact;
}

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

/* ---------- page shell (shared by form + "check your email") ---------- */

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#0A0A0A] text-white lg:grid lg:grid-cols-[5fr_6fr]">
      {/* Brand panel: desktop only, keeps small screens focused on the form */}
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
            Your next set starts here.
          </h2>
          <p className="mt-5 leading-relaxed text-gray-400">
            Create an account to browse the collections, book your appointment,
            and keep track of your bookings.
          </p>
        </div>

        <p className="relative text-xs text-gray-500">
          © {new Date().getFullYear()} Glossx.claw
        </p>
      </aside>

      <main className="flex min-h-dvh flex-col px-5 py-6 sm:px-8 sm:py-8 lg:min-h-0 lg:px-12">
        <BackLink />

        <div className="flex flex-1 items-center justify-center py-8 sm:py-10">
          {/* Card only on tablet-sized screens; flat on phones and inside the desktop split */}
          <div className="w-full max-w-md sm:rounded-2xl sm:border sm:border-white/10 sm:bg-[#141414] sm:p-8 sm:shadow-2xl lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------- page ---------- */

export default function SignUp() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);
  const compactCaptcha = useCompactCaptcha();
  const [captchaKey, setCaptchaKey] = useState(0);

  const busy = loading || googleLoading;

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) throw error;
    } catch (error: any) {
      setMessage(error.message);
      setGoogleLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (!captchaToken) {
      setMessage("Please complete the CAPTCHA.");
      return;
    }

    setLoading(true);

    // signInWithOtp sends the magic link
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          // saved to the profiles table via the trigger
          full_name: `${firstName.trim()} ${lastName.trim()}`,
        },
        captchaToken,
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setIsEmailSent(true);
    }

    // hCaptcha tokens are single-use
    // captchaRef.current?.resetCaptcha();
    setCaptchaToken(null);
    setCaptchaKey((prev) => prev + 1); 
    setLoading(false);
  };

  /* ----- "Check your email" screen ----- */
  if (isEmailSent) {
    return (
      <AuthShell>
        <div className="text-center" role="status" aria-live="polite">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#FF007F]/10 text-[#FF007F] ring-1 ring-[#FF007F]/30">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </div>

          <h1 className="playfair-display-header text-3xl font-bold">
            Check your email
          </h1>
          <p className="mx-auto mt-3 max-w-sm break-words text-sm leading-relaxed text-gray-400">
            We sent a link to{" "}
            <strong className="font-semibold text-white">{email}</strong>. Open
            it to verify your account and sign in.
          </p>

          <button
            type="button"
            onClick={() => setIsEmailSent(false)}
            className="mt-8 rounded-md text-sm font-medium text-[#FF007F] transition-colors hover:text-[#FF007F]/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]/60"
          >
            Didn’t get it? Try again
          </button>
        </div>
      </AuthShell>
    );
  }

  /* ----- Sign-up form ----- */
  return (
    <AuthShell>
      <img
        src={logo}
        alt="Glossx.claw"
        className="mb-6 h-12 w-auto sm:h-14 lg:hidden"
      />

      <header className="mb-8">
        <h1 className="playfair-display-header text-3xl font-bold sm:text-4xl">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-gray-400 sm:text-base">
          Sign up to book your next set at Glossx.claw.
        </p>
      </header>

      {message && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-300"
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
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <span>{message}</span>
        </div>
      )}

      {/* Fastest path first */}
      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={busy}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-sm font-semibold text-black transition-colors hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {googleLoading ? <Spinner /> : <GoogleIcon />}
        {googleLoading ? "Redirecting to Google" : "Continue with Google"}
      </button>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-gray-500">or sign up with email</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={handleSignUp} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="first-name" className={labelClass}>
              First name
            </label>
            <input
              id="first-name"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              autoComplete="given-name"
              placeholder="Jane"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="last-name" className={labelClass}>
              Last name
            </label>
            <input
              id="last-name"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              autoComplete="family-name"
              placeholder="Doe"
              className={inputClass}
            />
          </div>
        </div>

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

        <div className="flex justify-center py-1">
          <HCaptcha
            key={captchaKey}
            ref={captchaRef}
            size={compactCaptcha ? "compact" : "normal"}
            theme="dark"
            sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY}
            onVerify={(token) => setCaptchaToken(token)}
            onExpire={() => setCaptchaToken(null)}
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF007F] py-3 text-sm font-semibold text-white shadow-lg shadow-[#FF007F]/20 transition-colors hover:bg-[#FF007F]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none"
        >
          {loading && <Spinner />}
          {loading ? "Sending email" : "Send confirmation email"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="rounded font-medium text-[#FF007F] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF007F]/60"
        >
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
