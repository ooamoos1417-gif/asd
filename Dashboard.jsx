/* =====================================================================
   نظام روابط المشاركة — يبني نسخة (Snapshot) قابلة للمشاركة من بيانات
   ملف إنجاز المعلم، لأن البيانات الفعلية محفوظة محليًا في متصفح المعلم
   فقط (localStorage) وغير متاحة مباشرة لجهاز آخر يفتح الرابط.
   ===================================================================== */

import { CRITERIA } from "./criteria.js";

export const SHARE_EXPIRY_OPTIONS = [
  { id: "day", label: "يوم واحد" },
  { id: "week", label: "أسبوع" },
  { id: "month", label: "شهر" },
  { id: "never", label: "بدون انتهاء" },
];

export const SHARE_USAGE_OPTIONS = [
  { id: "once", label: "مرة واحدة" },
  { id: "unlimited", label: "غير محدود" },
];

export const SHARE_AUDIENCE_OPTIONS = [
  { id: "principal", label: "المدير" },
  { id: "supervisor", label: "المشرف" },
  { id: "both", label: "المدير والمشرف" },
];

export function audienceLabel(audience) {
  return SHARE_AUDIENCE_OPTIONS.find((a) => a.id === audience)?.label || "جهة غير محددة";
}

/**
 * يبني نسخة مصغّرة قابلة للمشاركة من بيانات ملف المعلم الحالية.
 * لا تتضمن أي بيانات حساسة (بريد إلكتروني لأشخاص آخرين، كلمات مرور...)،
 * فقط ما يخص عرض الإنجاز نفسه.
 */
export function buildPortfolioSnapshot({ user, achievements, files, criteriaEvidence }) {
  const criteriaSummary = CRITERIA.map((c) => ({
    id: c.id,
    title: c.title,
    count: criteriaEvidence.filter((e) => e.criterionId === c.id).length,
  })).filter((c) => c.count > 0);

  return {
    profile: {
      fullName: user?.fullName || "",
      subject: user?.subject || "",
      school: user?.school || "",
      stage: user?.stage || "",
    },
    achievements: achievements.map((a) => ({
      title: a.title,
      category: a.category,
      date: a.date || null,
      description: a.description || "",
    })),
    filesCount: files.length,
    criteriaSummary,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * يحسب الحالة الظاهرة للرابط بناءً على بيانات السجل من قاعدة البيانات
 */
export function getShareLinkStatus(link) {
  if (link.status === "revoked") return "revoked";
  if (link.expires_at && new Date(link.expires_at).getTime() < Date.now()) return "expired";
  if (link.max_uses != null && link.use_count >= link.max_uses) return "expired";
  return "active";
}

export const SHARE_STATUS_LABELS = {
  active: "فعّال",
  expired: "منتهي",
  revoked: "ملغى",
};
