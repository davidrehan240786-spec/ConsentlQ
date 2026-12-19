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
import Login from "./components/Login";
import SignUp from "./components/SignUp";
import ForgotPassword from "./components/ForgotPassword";
import Dashboard from "./components/Dashboard";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./lib/auth-context";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useScrollReveal } from "./lib/useScrollReveal";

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
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<SignUp />} />
          <Route path="/signup" element={<Navigate to="/register" replace />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard initialSection="Dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/policy-analysis"
            element={
              <ProtectedRoute>
                <Dashboard initialSection="Policy Analysis" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/withdrawal-tracker"
            element={
              <ProtectedRoute>
                <Dashboard initialSection="Withdrawal Tracker" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Dashboard initialSection="Settings / About" />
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
      </div>
    </AuthProvider>
  );
}
