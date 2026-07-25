/* =====================================================================
   مساعدات شاشة الترحيب من طرف العميل
   ===================================================================== */

import { isAdminUser } from "./admin.js";

export const WELCOME_AUDIENCE_OPTIONS = [
  { id: "all", label: "جميع المستخدمين" },
  { id: "principal", label: "المدير" },
  { id: "supervisor", label: "المشرف" },
  { id: "teacher", label: "المعلم" },
];

export function audienceOptionLabel(id) {
  return WELCOME_AUDIENCE_OPTIONS.find((a) => a.id === id)?.label || id;
}

/**
 * يحسب الدور الفعلي للمستخدم الحالي لأغراض استهداف شاشة الترحيب فقط.
 * ⚠️ التطبيق حاليًا لا يملك حسابات "مشرف" منفصلة (لا يوجد مسار تسجيل
 * لهذا الدور) — الحسابات هي إما "معلم" عادي، أو بريد مُدرَج في
 * ADMIN_EMAILS ويُعامَل كـ"مدير" لأغراض هذا الاستهداف تحديدًا.
 */
export function effectiveWelcomeRole(user) {
  return isAdminUser(user) ? "principal" : "teacher";
}

export function welcomeAudienceMatches(audience, user) {
  if (!Array.isArray(audience) || audience.length === 0) return false;
  if (audience.includes("all")) return true;
  return audience.includes(effectiveWelcomeRole(user));
}

const SESSION_FLAG_KEY = "injazak_just_logged_in";

export function markJustLoggedIn() {
  try {
    sessionStorage.setItem(SESSION_FLAG_KEY, "1");
  } catch {
    /* تجاهل بيئات بلا sessionStorage */
  }
}

export function consumeJustLoggedInFlag() {
  try {
    const value = sessionStorage.getItem(SESSION_FLAG_KEY) === "1";
    sessionStorage.removeItem(SESSION_FLAG_KEY);
    return value;
  } catch {
    return false;
  }
}

export function isWelcomeDismissedForever(userId) {
  try {
    return localStorage.getItem(`injazak_welcome_dismissed_${userId}`) === "1";
  } catch {
    return false;
  }
}

export function dismissWelcomeForever(userId) {
  try {
    localStorage.setItem(`injazak_welcome_dismissed_${userId}`, "1");
  } catch {
    /* تجاهل */
  }
}
