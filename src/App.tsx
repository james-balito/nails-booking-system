import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

// Styles
import "./App.css";

// Pages
import WelcomePage from "@/pages/welcome-page";
import AuthCallback from "@/pages/auth/callback";
import Login from "@/pages/auth/login";
import SignUp from "@/pages/auth/sign-up";
import UserDashboard from "@/pages/user-dashboard";
import UserBookingsPage from "@/pages/user/booking";
import AdminDashboard from "@/pages/admin/admin-dashboard";
import UsersIndex from "@/pages/admin/users/index";

// Layouts & Guards
import UserLayout from "./components/layout/user/user-layout";
import AdminLayout from "./components/layout/admin/admin-layout";
import ProtectedRoute from "./route/protected-route";
import AdminRoute from "./route/admin-route";
import PublicRoute from "./route/public-route";

// Admin Pages

// Gallery
const GalleryAdmin = lazy(() => import("@/pages/admin/gallery"));
import GalleryEdit from "@/pages/admin/gallery/edit";
import GalleryCreate from "@/pages/admin/gallery/create";

// Bookings
import Bookings from "@/pages/admin/bookings";

// Schedules
import Schedules from "@/pages/admin/schedules";

// Reviews
import Reviews from "@/pages/admin/reviews";

// Error Pages
import NotFound from "@/components/error/not-found";
import Unauthorized from "@/components/error/unauthorized";

function App() {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/" element={<WelcomePage />} />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/sign-up"
        element={
          <PublicRoute>
            <SignUp />
          </PublicRoute>
        }
      />
      <Route path="/auth/callback" element={<AuthCallback />} />

      <Route path="/403" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />


      {/* USER PORTAL */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<UserDashboard />} />
      </Route>
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<UserBookingsPage />} />
      </Route>

      {/* ── ADMIN PORTAL ──────────────────────────────────── */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route
          path="gallery"
          element={
            <Suspense
              fallback={
                <div className="p-8 text-center text-gray-500">Loading…</div>
              }
            >
              <GalleryAdmin />
            </Suspense>
          }
        />
        <Route
          path="gallery/create"
          element={
            <Suspense
              fallback={
                <div className="p-8 text-center text-gray-500">Loading…</div>
              }
            >
              <GalleryCreate />
            </Suspense>
          }
        />
        <Route
          path="gallery/:slug/edit"
          element={
            <Suspense
              fallback={
                <div className="p-8 text-center text-gray-500">Loading…</div>
              }
            >
              <GalleryEdit />
            </Suspense>
          }
        />

        <Route
          path="bookings"
          element={
            <Suspense
              fallback={
                <div className="p-8 text-center text-gray-500">Loading…</div>
              }
            >
              <Bookings />
            </Suspense>
          }
        />

        <Route
          path="schedules"
          element={
            <Suspense
              fallback={
                <div className="p-8 text-center text-gray-500">Loading…</div>
              }
            >
              <Schedules />
            </Suspense>
          }
        />

        <Route
          path="reviews"
          element={
            <Suspense
              fallback={
                <div className="p-8 text-center text-gray-500">Loading…</div>
              }
            >
              <Reviews />
            </Suspense>
          }
        />
        <Route path="users" element={<UsersIndex />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* 👇 GLOBAL 404 (For logged-in Users) */}
      {/* Wrapped in UserLayout so they keep the user sidebar if they get lost */}
      <Route
        path="*"
        element={
          <ProtectedRoute>
            <UserLayout>
              <NotFound />
            </UserLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
