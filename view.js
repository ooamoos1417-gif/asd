/* =====================================================================
   GET /api/transfer-requests/status?email=...
   يُستخدم من واجهة المعلم لمعرفة حالة آخر طلب تحويل قدّمه
   (pending / approved / rejected) أو null إن لم يقدّم طلبًا بعد
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }

  const email = req.query.email;
  if (!email) {
    res.status(400).json({ error: "البريد الإلكتروني مطلوب" });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(200).json({ request: null, configured: false });
    return;
  }

  const { data, error } = await supabase
    .from("transfer_requests")
    .select("id, status, created_at, approved_at, package_name, price")
    .eq("email", email)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("transfer-requests/status error:", error);
    res.status(500).json({ error: "تعذّر التحقق من حالة الطلب" });
    return;
  }

  res.status(200).json({ request: data || null, configured: true });
}
