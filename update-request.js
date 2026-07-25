/* =====================================================================
   تحقّق أن الطلب صادر من بريد مدير مصرَّح له — طبقة الحماية الفعلية
   لكل مسارات api/admin/*.js

   يقرأ القائمة من متغيّر البيئة السرّي ADMIN_EMAILS (مفصولة بفواصل)،
   ويقارنها ببريد المرسِل في ترويسة x-admin-email.

   ⚠️ هذا تحقّق مبسّط (بريد فقط، بدون كلمة مرور/جلسة حقيقية) لأن
   المشروع بالكامل يعتمد مصادقة تجريبية من طرف المتصفح. لبيئة إنتاج
   فعلية، استبدل هذا بتحقق جلسة/JWT حقيقي من مزوّد مصادقة.
   ===================================================================== */

export function isAuthorizedAdmin(req) {
  const email = (req.headers["x-admin-email"] || "").toLowerCase().trim();
  if (!email) return false;

  const allowList = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return allowList.includes(email);
}
