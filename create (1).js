/* =====================================================================
   POST /api/admin/welcome-screen/update
   يحدّث أي حقول نصية أو إعدادات في شاشة الترحيب (محمي ببريد المدير)
   body: أي مجموعة فرعية من حقول الجدول (enabled, audience, *_title, *_text, ethics_items)
   ===================================================================== */

import { getSupabaseAdmin } from "../../_lib/supabaseAdmin.js";
import { isAuthorizedAdmin } from "../../_lib/checkAdmin.js";

const ALLOWED_FIELDS = [
  "enabled",
  "audience",
  "welcome_title",
  "welcome_text",
  "vision2030_title",
  "vision2030_text",
  "education_vision_title",
  "education_vision_text",
  "education_mission_title",
  "education_mission_text",
  "ethics_items",
];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!isAuthorizedAdmin(req)) {
    res.status(403).json({ error: "غير مصرح" });
    return;
  }

  const body = req.body || {};
  const patch = {};
  for (const key of ALLOWED_FIELDS) {
    if (key in body) patch[key] = body[key];
  }

  if (Object.keys(patch).length === 0) {
    res.status(400).json({ error: "لا توجد بيانات لتحديثها" });
    return;
  }

  if (patch.audience && (!Array.isArray(patch.audience) || patch.audience.length === 0)) {
    res.status(400).json({ error: "يجب تحديد جهة واحدة على الأقل" });
    return;
  }

  patch.updated_at = new Date().toISOString();

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  const { data, error } = await supabase
    .from("welcome_screen_config")
    .update(patch)
    .eq("id", "singleton")
    .select()
    .single();

  if (error) {
    console.error("admin/welcome-screen/update error:", error);
    res.status(500).json({ error: "تعذّر حفظ التغييرات" });
    return;
  }

  res.status(200).json({ config: data });
}
