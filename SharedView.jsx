/* =====================================================================
   نظام الاشتراك — تجربة مجانية 24 ساعة، ثم خطة واحدة فقط
   ===================================================================== */

export const TRIAL_HOURS = 24;
export const TRIAL_MAX_EVIDENCE = 5;
export const SUBSCRIPTION_PRICE = 49;
export const SUBSCRIPTION_PERIOD_LABEL = "سنويًا";
export const SUBSCRIBE_BUTTON_LABEL = "اشترك الآن بـ 49 ريال سنويًا";
export const TRIAL_EXPIRED_MESSAGE =
  "انتهت فترة التجربة المجانية. اشترك الآن مقابل 49 ريالًا سنويًا للاستمرار في استخدام ملف الإنجاز والوصول إلى جميع الميزات.";

/**
 * يحسب حالة التجربة المجانية للمستخدم:
 * - subscribed: مشترك فعليًا (وصول كامل دائم)
 * - active: ضمن نافذة الـ 24 ساعة ولم يشترك بعد
 * - expired: انتهت الـ 24 ساعة ولم يشترك
 */
export function getTrialStatus(user) {
  if (!user) return { subscribed: false, active: false, expired: false, hoursLeft: 0, msLeft: 0 };
  if (user.subscribed) {
    return { subscribed: true, active: true, expired: false, hoursLeft: Infinity, msLeft: Infinity };
  }
  const startIso = user.trialStartedAt || user.createdAt || new Date().toISOString();
  const start = new Date(startIso).getTime();
  const totalMs = TRIAL_HOURS * 60 * 60 * 1000;
  const msLeft = Math.max(0, start + totalMs - Date.now());
  return {
    subscribed: false,
    active: msLeft > 0,
    expired: msLeft <= 0,
    hoursLeft: Math.ceil(msLeft / (60 * 60 * 1000)),
    msLeft,
  };
}

/**
 * يحدّد صلاحيات رفع/عرض الشواهد بناءً على حالة التجربة وعدد الشواهد الحالي
 * (الشواهد = ملفات صفحة "رفع الملفات" + شواهد "بنود التقييم" مجتمعة)
 */
export function getEvidenceAccess(trialStatus, totalEvidenceCount) {
  if (trialStatus.subscribed) {
    return { canUpload: true, canAccess: true, remaining: Infinity };
  }
  if (trialStatus.expired) {
    return { canUpload: false, canAccess: false, remaining: 0 };
  }
  const remaining = Math.max(0, TRIAL_MAX_EVIDENCE - totalEvidenceCount);
  return { canUpload: remaining > 0, canAccess: true, remaining };
}

/**
 * يتحقق من حالة الاشتراك الفعلية من الخادم (Supabase عبر /api) —
 * يُستخدم عند تحميل لوحة التحكم لمزامنة اشتراك فُعِّل من لوحة الإدارة
 * (بعد الموافقة على طلب تحويل بنكي) مع الحالة المحلية للمتصفح.
 */
export async function checkSubscriptionStatus(email) {
  try {
    const res = await fetch(`/api/subscription-status?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    return !!data.subscribed;
  } catch {
    return false;
  }
}
