import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../../config/supabaseClient";

export default function AuthCallback() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // Optional: Check if the user is actually logged in when they land here
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        // If no session, they didn't click a valid link
        navigate("/login"); 
      }
    };
    checkUser();
  }, [navigate]);

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    // This adds the password to the currently logged-in user
    const { error } = await supabase.auth.updateUser({ 
      password: password 
    });

    if (error) {
      setMessage(`❌ ${error.message}`);
    } else {
      // Success! Redirect them to the booking page or dashboard
      navigate("/dashboard"); 
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-[#1A1A1A] border border-white/10 p-8 rounded-2xl shadow-2xl">
        <h1 className="playfair-display-header text-3xl font-bold text-center mb-2">
          Set Your Password
        </h1>
        <p className="text-gray-400 text-center text-sm mb-8">
          Your email is verified! Please create a password so you can log in easily next time.
        </p>

        {message && (
          <div className="p-3 mb-4 rounded-lg text-sm font-semibold text-center bg-red-500/20 text-red-400">
            {message}
          </div>
        )}

        <form onSubmit={handleSetPassword} className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-400">New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="••••••••"
              className="w-full mt-1 p-3 bg-black border border-white/10 rounded-lg focus:outline-none focus:border-[#FF007F] text-white transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full bg-[#FF007F] text-white font-bold uppercase tracking-wider py-3 rounded-lg hover:bg-[#FF007F]/80 transition-all duration-200 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Password & Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}