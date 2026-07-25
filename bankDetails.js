import React from "react";
import { Link } from "react-router-dom";

export default function PublicFooter() {
  return (
    <footer className="border-t border-primary-100 bg-primary-900 text-primary-100">
      <div className="container-app grid gap-10 py-14 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-500 font-display text-lg font-extrabold text-primary-900">
              إ
            </span>
            <span className="font-display text-xl font-extrabold text-white">إنجازك</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-7 text-primary-200">
            منصة إلكترونية عربية تساعد المعلمين على توثيق مسيرتهم المهنية وبناء ملف إنجاز احترافي بسهولة.
          </p>
        </div>

        <div>
          <h4 className="mb-4 font-display text-sm font-extrabold text-gold-300">روابط سريعة</h4>
          <ul className="space-y-2.5 text-sm text-primary-200">
            <li><Link to="/" className="hover:text-white">الرئيسية</Link></li>
            <li><Link to="/login" className="hover:text-white">تسجيل الدخول</Link></li>
            <li><Link to="/signup" className="hover:text-white">إنشاء حساب</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-display text-sm font-extrabold text-gold-300">تواصل معنا</h4>
          <ul className="space-y-2.5 text-sm text-primary-200">
            <li>support@enjazak.example</li>
            <li>الرياض، المملكة العربية السعودية</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-primary-300">
        جميع الحقوق محفوظة © {new Date().getFullYear()} إنجازك
      </div>
    </footer>
  );
}
