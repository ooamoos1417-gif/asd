import React from "react";
import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { getTrialStatus, SUBSCRIBE_BUTTON_LABEL } from "../../lib/subscription.js";
import { isAdminUser } from "../../lib/admin.js";

const items = [
  { to: "/dashboard", label: "لوحة التحكم", icon: "🏠" },
  { to: "/portfolio", label: "ملف إنجازي", icon: "📁" },
  { to: "/upload", label: "رفع الملفات", icon: "⬆️" },
  { to: "/templates", label: "القوالب", icon: "🎨" },
  { to: "/preview", label: "معاينة ملف الإنجاز", icon: "👁️" },
  { to: "/share-links", label: "روابط المشاركة", icon: "🔗" },
  { to: "/settings", label: "الإعدادات", icon: "⚙️" },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const trial = getTrialStatus(user);
  const showAdminLink = isAdminUser(user);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-primary-900/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 right-0 z-40 flex w-72 flex-shrink-0 flex-col gap-6 border-l border-primary-100 bg-white p-5 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <Link to="/" className="flex items-center gap-2.5 px-1">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 font-display text-lg font-extrabold text-gold-300">
            إ
          </span>
          <span className="font-display text-xl font-extrabold text-primary-800">إنجازك</span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
          {showAdminLink && (
            <NavLink
              to="/admin/requests"
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <span className="text-lg">🛠️</span>
              لوحة الإدارة
            </NavLink>
          )}
          {showAdminLink && (
            <NavLink
              to="/admin/welcome-screen"
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <span className="text-lg">👋</span>
              محتوى شاشة الترحيب
            </NavLink>
          )}
        </nav>

        <div className="flex flex-col gap-3 border-t border-primary-100 pt-4">
          {!trial.subscribed && (
            <Link
              to="/pricing"
              className="flex items-center justify-between rounded-xl bg-gold-50 px-3 py-2.5 text-xs font-bold text-gold-700 hover:bg-gold-100"
            >
              {trial.expired ? SUBSCRIBE_BUTTON_LABEL : `✦ ${SUBSCRIBE_BUTTON_LABEL}`}
              <span>←</span>
            </Link>
          )}
          <div className="flex items-center gap-3 rounded-xl bg-primary-50 p-3">
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 font-display font-extrabold text-white">
              {(user?.fullName || "م").charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-primary-800">{user?.fullName || "معلم"}</p>
              <p className="truncate text-xs text-primary-500">{user?.subject || "عضو إنجازك"}</p>
            </div>
            <span className="badge-primary flex-shrink-0">
              {trial.subscribed ? "مشترك ✓" : trial.expired ? "التجربة انتهت" : `تجربة (${trial.hoursLeft} س)`}
            </span>
          </div>
          <button onClick={logout} className="btn-outline w-full">
            تسجيل الخروج ⏻
          </button>
        </div>
      </aside>
    </>
  );
}
