import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import Button from "../ui/Button.jsx";

const links = [
  { to: "/", label: "الرئيسية" },
  { to: "/pricing", label: "الأسعار" },
];

export default function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-primary-100 bg-white/90 backdrop-blur">
      <div className="container-app flex h-[72px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 font-display text-lg font-extrabold text-gold-300">
            إ
          </span>
          <span className="font-display text-xl font-extrabold text-primary-800">إنجازك</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className="nav-link">
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Button as={Link} to="/dashboard" variant="primary">
              لوحة التحكم
            </Button>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                تسجيل الدخول
              </Button>
              <Button as={Link} to="/signup" variant="gold">
                إنشاء حساب
              </Button>
            </>
          )}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-700 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="القائمة"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <div className="border-t border-primary-100 bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="nav-link justify-start"
              >
                {l.label}
              </NavLink>
            ))}
            {isAuthenticated ? (
              <Button as={Link} to="/dashboard" variant="primary" onClick={() => setOpen(false)}>
                لوحة التحكم
              </Button>
            ) : (
              <>
                <Button as={Link} to="/login" variant="outline" onClick={() => setOpen(false)}>
                  تسجيل الدخول
                </Button>
                <Button as={Link} to="/signup" variant="gold" onClick={() => setOpen(false)}>
                  إنشاء حساب
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
