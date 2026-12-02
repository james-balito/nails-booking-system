import { useState } from "react";
import { Link } from "react-router-dom";
import supabase from "../../config/supabaseClient";
import logo from "../../assets/nobglogo.png";

export default function SignUp() {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isEmailSent, setIsEmailSent] = useState(false); // 👈 Track if email was sent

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
      setMessage(`❌ ${error.message}`);
      setGoogleLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    // We use signInWithOtp to send the Magic Link
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true, // Creates the user in the database if they don't exist
        emailRedirectTo: `${window.location.origin}/auth/callback`, // 👈 Redirects back to your app
        data: {
          full_name: firstName + lastName, // Saves to your profiles table via the trigger!
        },
      },
    });

    if (error) {
      setMessage(`❌ ${error.message}`);
    } else {
      setIsEmailSent(true); // Switch the UI to the "Check Email" screen
    }
    setLoading(false);
  };

  // If the email was sent, show this screen instead of the form
  if (isEmailSent) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
        <div className="w-full max-w-md bg-[#1A1A1A] border border-white/10 p-8 rounded-2xl shadow-2xl text-center">
          <div className="text-5xl mb-4">📩</div>
          <h1 className="playfair-display-header text-3xl font-bold mb-2">
            Check your email
          </h1>
          <p className="text-gray-400 text-sm mb-6">
            We sent a confirmation email to <strong>{email}</strong>. Click the
            link in the email to instantly sign in and verify your account.
          </p>
          <button
            onClick={() => setIsEmailSent(false)}
            className="text-[#FF007F] text-sm hover:underline"
          >
            Didn't get it? Try again.
          </button>
        </div>
      </div>
    );
  }

  // The standard form
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
      <Link
        to="/"
        className="absolute top-6 left-6 sm:top-8 sm:left-8 flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-white transition-colors group"
      >
        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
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
            className="group-hover:-translate-x-0.5 transition-transform"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </div>
        Back to Home
      </Link>

      <div className="w-full max-w-md bg-[#1A1A1A] border border-white/10 p-8 rounded-2xl shadow-2xl">
        <div className={`flex flex-col items-center justify-center`}>
          <img
            src={logo}
            alt="Logo"
            className={`h-17 w-24 xl:h-18 xl:w-27 mb-4`}
          />
          <h1 className="playfair-display-header text-3xl font-bold text-center mb-2">
            Create an Account
          </h1>
          <p className="text-gray-400 text-center text-sm mb-8">
            Sign up to book your next set at Glossx.claw
          </p>

          {message && (
            <div className="p-3 mb-4 rounded-lg text-sm font-semibold text-center bg-red-500/20 text-red-400">
              {message}
            </div>
          )}
        </div>

        <form onSubmit={handleSignUp} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="first-name"
                className="mb-1 block text-sm font-semibold text-gray-400"
              >
                First name
              </label>
              <input
                id="first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                autoComplete="given-name"
                placeholder="John"
                className="w-full rounded-lg border border-white/10 bg-black p-3 text-white transition-colors focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30"
              />
            </div>

            <div>
              <label
                htmlFor="last-name"
                className="mb-1 block text-sm font-semibold text-gray-400"
              >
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
                className="w-full rounded-lg border border-white/10 bg-black p-3 text-white transition-colors focus:border-[#FF007F] focus:outline-none focus:ring-2 focus:ring-[#FF007F]/30"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-400">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full mt-1 p-3 bg-black border border-white/10 rounded-lg focus:outline-none focus:border-[#FF007F] text-white transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 mb-1 w-full bg-[#FF007F] text-white font-bold  tracking-wider py-3 rounded-lg hover:bg-[#FF007F]/80 transition-all duration-200 disabled:opacity-50"
          >
            {loading ? (
              <span>
                {" "}
                Sending Confirmation{" "}
                <span className={`animate-pulse`}>...</span>
              </span>
            ) : (
              "Send Confirmation Email"
            )}
          </button>
        </form>

        <div className="mt-3 text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link to="/login" className="text-[#FF007F] hover:underline">
            Log In
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="h-px bg-white/10 flex-1"></div>
          <span className="text-gray-500 text-xs font-semibold uppercase py-6">
            Or Sign Up with
          </span>
          <div className="h-px bg-white/10 flex-1"></div>
        </div>

        <button
          type="button" // 👈 Added type="button" so it doesn't submit the form
          onClick={handleGoogleSignUp}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-3 bg-white text-black font-semibold py-3 rounded-lg hover:bg-gray-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mb-2 transition-all duration-300 ease-in-out hover:bg-white/80"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            width="24px"
            height="24px"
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
          {googleLoading ? (
            <span>
              Signing Up <span className={`animate-pulse`}>...</span>
            </span>
          ) : (
            "Sign Up with Google"
          )}
        </button>
      </div>
    </div>
  );
}
