import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import WelcomeScreen from "./WelcomeScreen.jsx";
import {
  consumeJustLoggedInFlag,
  isWelcomeDismissedForever,
  dismissWelcomeForever,
  welcomeAudienceMatches,
} from "../lib/welcomeScreen.js";

function peekJustLoggedIn() {
  try {
    return sessionStorage.getItem("injazak_just_logged_in") === "1";
  } catch {
    return false;
  }
}

export default function ProtectedRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // نبدأ بانتظار فحص شاشة الترحيب فقط إن وُجد فعلًا علم "تسجيل دخول للتو"،
  // بحيث لا يظهر أي انتظار إضافي عند التنقّل العادي بين صفحات لوحة التحكم
  const [checkingWelcome, setCheckingWelcome] = useState(peekJustLoggedIn);
  const [welcomeConfig, setWelcomeConfig] = useState(null);

  useEffect(() => {
    if (loading || !isAuthenticated || !user || !checkingWelcome) return;

    const justLoggedIn = consumeJustLoggedInFlag();
    if (!justLoggedIn || isWelcomeDismissedForever(user.id)) {
      setCheckingWelcome(false);
      return;
    }

    fetch("/api/welcome-screen/config")
      .then((r) => r.json())
      .then((data) => {
        const cfg = data.config;
        if (cfg?.enabled && welcomeAudienceMatches(cfg.audience, user)) {
          setWelcomeConfig(cfg);
        }
      })
      .catch(() => {})
      .finally(() => setCheckingWelcome(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, isAuthenticated, user?.id, checkingWelcome]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primary-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (welcomeConfig) {
    return (
      <WelcomeScreen
        config={welcomeConfig}
        onStart={() => setWelcomeConfig(null)}
        onDismissForever={() => {
          dismissWelcomeForever(user.id);
          setWelcomeConfig(null);
        }}
      />
    );
  }

  // انتظار قصير جدًا (طلب شبكة واحد) يحدث فقط مباشرة بعد تسجيل الدخول،
  // وليس عند التنقّل العادي بين صفحات لوحة التحكم
  if (checkingWelcome) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primary-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
      </div>
    );
  }

  return children;
}
