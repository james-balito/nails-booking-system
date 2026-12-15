import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

export default function PublicOnlyRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile, loading } = useAuth();

  // Wait until auth state is resolved
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] text-gray-400">
        Loading…
      </div>
    );
  }

  // If logged in, redirect away from login/sign-up
  if (user) {
    // Admins go to the admin dashboard, regular users to their dashboard
    const isAdmin = profile?.role_id === 2;
    return <Navigate to={isAdmin ? "/" : "/"} replace />;
  }

  return <>{children}</>;
}