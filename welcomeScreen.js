import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { getTrialStatus, TRIAL_EXPIRED_MESSAGE, SUBSCRIBE_BUTTON_LABEL, TRIAL_MAX_EVIDENCE } from "../../lib/subscription.js";

export default function TrialBanner() {
  const { user } = useAuth();
  const trial = getTrialStatus(user);
  const [pendingRequest, setPendingRequest] = useState(false);

  // نتحقق فقط إن كانت التجربة منتهية وغير مشترك، لتفادي طلبات شبكة غير ضرورية
  useEffect(() => {
    if (trial.subscribed || !trial.expired || !user?.email) return;
    fetch(`/api/transfer-requests/status?email=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setPendingRequest(data.request?.status === "pending"))
      .catch(() => {});
  }, [trial.subscribed, trial.expired, user?.email]);

  if (trial.subscribed) return null;

  if (trial.expired) {
    if (pendingRequest) {
      return (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gold-50 px-5 py-3 text-primary-800 lg:px-8">
          <p className="text-sm font-bold leading-6">
            ⏳ طلب التحويل البنكي الخاص بك قيد المراجعة — سيتم تفعيل اشتراكك فور الموافقة عليه.
          </p>
          <Link to="/bank-transfer" className="flex-shrink-0 text-sm font-extrabold text-primary-700 underline">
            متابعة حالة الطلب
          </Link>
        </div>
      );
    }
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 bg-primary-900 px-5 py-3 text-white lg:px-8">
        <p className="text-sm font-bold leading-6">{TRIAL_EXPIRED_MESSAGE}</p>
        <Link
          to="/pricing"
          className="flex-shrink-0 rounded-lg bg-gold-500 px-4 py-2 text-sm font-extrabold text-primary-950 hover:bg-gold-400"
        >
          {SUBSCRIBE_BUTTON_LABEL}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-gold-50 px-5 py-2.5 text-primary-800 lg:px-8">
      <p className="text-xs font-bold sm:text-sm">
        ⏳ تجربتك المجانية تنتهي خلال {trial.hoursLeft} ساعة — يمكنك رفع حتى {TRIAL_MAX_EVIDENCE} شواهد أثناء التجربة.
      </p>
      <Link to="/pricing" className="flex-shrink-0 text-xs font-extrabold text-primary-700 underline sm:text-sm">
        {SUBSCRIBE_BUTTON_LABEL}
      </Link>
    </div>
  );
}
