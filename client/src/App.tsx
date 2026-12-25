import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import AuthProvider from "./context/AuthProvider";
import { RequireAdmin, RequireAuth } from "./layouts/guards";
import MarketingLayout from "./layouts/MarketingLayout";
import { AdminLayout, DashboardLayout } from "./layouts/AppShell";
import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import NotFound from "./pages/public/NotFound";
import ProfilePage from "./pages/public/ProfilePage";

// Visitors to a public page shouldn't download the dashboard.
const Landing = lazy(() => import("./pages/public/Landing"));
const Overview = lazy(() => import("./pages/dashboard/Overview"));
const Links = lazy(() => import("./pages/dashboard/Links"));
const Notes = lazy(() => import("./pages/dashboard/Notes"));
const Appearance = lazy(() => import("./pages/dashboard/Appearance"));
const Analytics = lazy(() => import("./pages/dashboard/Analytics"));
const Profile = lazy(() => import("./pages/dashboard/Profile"));
const Settings = lazy(() => import("./pages/dashboard/Settings"));
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminLinks = lazy(() => import("./pages/admin/AdminLinks"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));
const AdminActivity = lazy(() => import("./pages/admin/AdminActivity"));

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: { background: "#16231d", color: "#fff", fontSize: 14, borderRadius: 8 },
          }}
        />
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Routes>
            <Route element={<MarketingLayout />}>
              <Route index element={<Landing />} />
              <Route path="signin" element={<SignIn />} />
              <Route path="signup" element={<SignUp />} />
            </Route>

            <Route element={<RequireAuth />}>
              <Route element={<DashboardLayout />}>
                <Route path="dashboard" element={<Overview />} />
                <Route path="links" element={<Links />} />
                <Route path="notes" element={<Notes />} />
                <Route path="appearance" element={<Appearance />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              <Route element={<RequireAdmin />}>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="links" element={<AdminLinks />} />
                  <Route path="reports" element={<AdminReports />} />
                  <Route path="activity" element={<AdminActivity />} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Route>
              </Route>
            </Route>

            <Route path=":username" element={<ProfilePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
