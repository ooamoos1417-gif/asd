/* =====================================================================
   GET /api/welcome-screen/config
   مسار عام (يستدعيه أي مستخدم مسجَّل دخوله) — يُعيد إعدادات ومحتوى
   شاشة الترحيب الحالية لتقرّر الواجهة إظهارها من عدمه ومحتواها.
   لا يحتوي على أي بيانات حساسة، فلا حاجة لحمايته.
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(200).json({ config: null, configured: false });
    return;
  }

  const { data, error } = await supabase
    .from("welcome_screen_config")
    .select("*")
    .eq("id", "singleton")
    .maybeSingle();

  if (error) {
    console.error("welcome-screen/config error:", error);
    res.status(500).json({ error: "تعذّر جلب إعدادات شاشة الترحيب" });
    return;
  }

  res.status(200).json({ config: data || null, configured: true });
}
