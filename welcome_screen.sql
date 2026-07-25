/* =====================================================================
   GET /api/share-links/view?token=...
   مسار عام (بدون تسجيل دخول) يفتحه المدير أو المشرف. يتحقق أن الرابط
   فعّال وغير منتهي وغير مستنفَد الاستخدامات، ثم يُعيد نسخة البيانات
   فقط عندئذٍ — لا يُسرَّب أي شيء إن كان الرابط غير صالح.
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }

  const token = req.query.token;
  if (!token) {
    res.status(400).json({ error: "الرابط غير صحيح" });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "الخدمة غير متاحة حاليًا" });
    return;
  }

  const { data: link, error } = await supabase
    .from("share_links")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (error || !link) {
    res.status(404).json({ error: "invalid", message: "هذا الرابط غير صحيح" });
    return;
  }

  if (link.status === "revoked") {
    res.status(410).json({ error: "revoked", message: "تم إلغاء هذا الرابط من قِبل المعلم" });
    return;
  }
  if (link.expires_at && new Date(link.expires_at).getTime() < Date.now()) {
    res.status(410).json({ error: "expired", message: "انتهت صلاحية هذا الرابط" });
    return;
  }
  if (link.max_uses != null && link.use_count >= link.max_uses) {
    res.status(410).json({ error: "exhausted", message: "تم استخدام هذا الرابط الحد الأقصى من المرات المسموحة" });
    return;
  }

  // الرابط صالح: نزيد عدّاد الاستخدام ونسجّل وقت آخر استخدام قبل إرجاع البيانات
  await supabase
    .from("share_links")
    .update({ use_count: link.use_count + 1, last_used_at: new Date().toISOString() })
    .eq("id", link.id);

  res.status(200).json({
    teacherName: link.teacher_name,
    audience: link.audience,
    snapshot: link.snapshot,
    expiresAt: link.expires_at,
    maxUses: link.max_uses,
    useCount: link.use_count + 1,
  });
}
