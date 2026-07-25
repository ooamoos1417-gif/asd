/* =====================================================================
   POST /api/share-links/refresh
   body: { id, teacherEmail, snapshot }
   يحدّث نسخة البيانات (Snapshot) المرتبطة برابط موجود دون تغيير
   التوكن أو تاريخ الإنشاء أو الصلاحية — مفيد إذا أضاف المعلم إنجازات
   جديدة بعد إنشاء الرابط ويريد أن يعكسها الرابط نفسه
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { id, teacherEmail, snapshot } = req.body || {};
  if (!id || !teacherEmail || !snapshot) {
    res.status(400).json({ error: "بيانات ناقصة" });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  const { data: existing, error: fetchError } = await supabase
    .from("share_links")
    .select("id, teacher_email")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing || existing.teacher_email !== teacherEmail) {
    res.status(404).json({ error: "الرابط غير موجود" });
    return;
  }

  const { error } = await supabase.from("share_links").update({ snapshot }).eq("id", id);

  if (error) {
    console.error("share-links/refresh error:", error);
    res.status(500).json({ error: "تعذّر تحديث بيانات الرابط" });
    return;
  }

  res.status(200).json({ ok: true });
}
