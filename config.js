/* =====================================================================
   POST /api/share-links/revoke
   body: { id, teacherEmail }
   يلغي رابط مشاركة فورًا — بعدها يتوقف عن العمل نهائيًا حتى لو كان
   ضمن مدة صلاحيته أو عدد استخداماته المتبقي
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { id, teacherEmail } = req.body || {};
  if (!id || !teacherEmail) {
    res.status(400).json({ error: "بيانات ناقصة" });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  // نتحقق أن الرابط يخص نفس المعلم قبل الإلغاء (فحص ملكية بسيط)
  const { data: existing, error: fetchError } = await supabase
    .from("share_links")
    .select("id, teacher_email")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing || existing.teacher_email !== teacherEmail) {
    res.status(404).json({ error: "الرابط غير موجود" });
    return;
  }

  const { error } = await supabase.from("share_links").update({ status: "revoked" }).eq("id", id);

  if (error) {
    console.error("share-links/revoke error:", error);
    res.status(500).json({ error: "تعذّر إلغاء الرابط" });
    return;
  }

  res.status(200).json({ ok: true });
}
