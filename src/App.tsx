import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Stats from "./components/Stats";
import Features from "./components/Features";
import Product from "./components/Product";
import Testimonials from "./components/Testimonials";
import Blog from "./components/Blog";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./lib/auth-context";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, lazy, Suspense } from "react";
import { useScrollReveal } from "./lib/useScrollReveal";

const LazyAuthSplitPage = lazy(
  () => import("./components/ui/animated-characters-auth-page")
);
const LazyForgotPassword = lazy(() => import("./components/ForgotPassword"));
const LazyResetPassword = lazy(() => import("./components/ResetPassword"));
const LazyDashboard = lazy(() => import("./components/Dashboard"));

function RouteFallback() {
  return (
    <div className="min-h-[100dvh] bg-[#000000] text-white/40 flex items-center justify-center text-xs uppercase tracking-[0.2em]">
      Loading...
    </div>
  );
}

export default function App() {
  const location = useLocation();
  useScrollReveal([location.pathname]);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return (
    <AuthProvider>
      <div className="relative min-h-[100dvh] bg-brand-bg-top overflow-x-clip selection:bg-white selection:text-black">
        <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<LazyAuthSplitPage />}>
            <Route path="/login" element={null} />
            <Route path="/signup" element={null} />
            <Route path="/register" element={null} />
          </Route>
          <Route path="/forgot-password" element={<LazyForgotPassword />} />
          <Route path="/reset-password" element={<LazyResetPassword />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <LazyDashboard initialSection="Dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/policy-analysis"
            element={
              <ProtectedRoute>
                <LazyDashboard initialSection="Policy Analysis" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/withdrawal-tracker"
            element={
              <ProtectedRoute>
                <LazyDashboard initialSection="Withdrawal Tracker" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <LazyDashboard initialSection="Settings / About" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/"
            element={
              <>
                <Navbar />
                <main>
                  <div id="hero"><Hero /></div>
                  <div id="about"><About /></div>
                  <div id="stats"><Stats /></div>
                  <div id="features"><Features /></div>
                  <div id="product"><Product /></div>
                  <div id="scenarios"><Testimonials /></div>
                  <div id="guides"><Blog /></div>
                  <div id="faqs"><FAQ /></div>
                </main>
                <Footer />
              </>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </div>
    </AuthProvider>
  );
}
