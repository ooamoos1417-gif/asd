/* =====================================================================
   GET /api/admin/receipt-url?path=...
   يُعيد رابطًا موقّعًا صالحًا لمدة قصيرة لعرض ملف إيصال محدّد
   من حاوية Storage الخاصة (receipts) — محمي بترويسة x-admin-email
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";
import { isAuthorizedAdmin } from "../_lib/checkAdmin.js";

const RECEIPTS_BUCKET = "receipts";
const SIGNED_URL_TTL_SECONDS = 300; // 5 دقائق

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }

  if (!isAuthorizedAdmin(req)) {
    res.status(403).json({ error: "غير مصرح" });
    return;
  }

  const path = req.query.path;
  if (!path) {
    res.status(400).json({ error: "مسار الملف مطلوب" });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  const { data, error } = await supabase.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) {
    console.error("admin/receipt-url error:", error);
    res.status(500).json({ error: "تعذّر إنشاء رابط الإيصال" });
    return;
  }

  res.status(200).json({ url: data.signedUrl });
}
