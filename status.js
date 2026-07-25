/* =====================================================================
   GET /api/admin/list-requests
   يُعيد كل طلبات التحويل البنكي — محمي بترويسة x-admin-email
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";
import { isAuthorizedAdmin } from "../_lib/checkAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }

  if (!isAuthorizedAdmin(req)) {
    res.status(403).json({ error: "غير مصرح" });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  const { data, error } = await supabase
    .from("transfer_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("admin/list-requests error:", error);
    res.status(500).json({ error: "تعذّر جلب الطلبات" });
    return;
  }

  res.status(200).json({ requests: data || [] });
}
