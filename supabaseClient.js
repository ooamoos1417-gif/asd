import React from "react";
import { Link } from "react-router-dom";

export default function Topbar({ title, onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-primary-100 bg-white/90 px-5 backdrop-blur lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-700 lg:hidden"
          aria-label="فتح القائمة"
        >
          ☰
        </button>
        <h1 className="text-lg font-extrabold text-primary-900">{title}</h1>
      </div>
      <Link to="/preview" className="btn-gold hidden sm:inline-flex">
        👁️ معاينة الملف
      </Link>
    </header>
  );
}
