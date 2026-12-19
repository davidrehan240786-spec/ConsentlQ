import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import HoverAnimationButton from "@/components/ui/hover-animation-button";
import { Menu, X, ShieldCheck } from "lucide-react";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { label: "About", to: "/#about" },
    { label: "Capabilities", to: "/#features" },
    { label: "FAQs", to: "/#faqs" },
    { label: "Dashboard", to: "/dashboard" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 h-16 sm:h-20 flex items-center justify-center transition-all duration-300 ${
        isScrolled || isMobileMenuOpen
          ? "bg-black/80 backdrop-blur-md border-b border-white/5"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-[1200px] w-full px-4 sm:px-6 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 z-50 shrink-0 min-h-[44px]">
          <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.15)] shrink-0">
            <ShieldCheck className="w-4 h-4 text-black" />
          </div>
          <span className="font-bold text-lg tracking-tight truncate">ConsentIQ</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-2">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="px-4 py-2 rounded-full text-[14px] font-medium text-white/70 hover:text-white hover:bg-white/10 border border-transparent hover:border-white/10 transition-all"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:block">
            <HoverAnimationButton
              onClick={() => navigate("/policy-analysis")}
              className="!p-0"
            >
              Analyse Policy
            </HoverAnimationButton>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white z-50 hover:bg-white/10 transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 min-h-[100dvh] bg-black/95 backdrop-blur-xl z-40 flex flex-col items-center justify-center gap-6 px-6 py-20 overflow-y-auto transition-all duration-300 md:hidden ${
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        {navLinks.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-2xl sm:text-3xl font-bold text-white/80 hover:text-white transition-all min-h-[48px] flex items-center px-6"
          >
            {item.label}
          </Link>
        ))}
        <div className="w-full max-w-[280px] mt-4">
          <HoverAnimationButton
            onClick={() => {
              setIsMobileMenuOpen(false);
              navigate("/policy-analysis");
            }}
            className="!p-0 w-full"
          >
            Analyse Policy
          </HoverAnimationButton>
        </div>
      </div>
    </nav>
  );
}
