/* =====================================================================
   POST /api/admin/update-request
   body: { id: string, action: "approve" | "reject" }
   محمي بترويسة x-admin-email.

   عند approve: تُحدَّث حالة الطلب إلى approved + تاريخ approved_at،
   ويُفعَّل الاشتراك فعليًا في جدول subscriptions (نفس الجدول الذي
   تقرأ منه الواجهة عبر /api/subscription-status).
   عند reject: تُحدَّث الحالة إلى rejected فقط.
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";
import { isAuthorizedAdmin } from "../_lib/checkAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!isAuthorizedAdmin(req)) {
    res.status(403).json({ error: "غير مصرح" });
    return;
  }

  const { id, action } = req.body || {};
  if (!id || !["approve", "reject"].includes(action)) {
    res.status(400).json({ error: "بيانات الطلب غير صحيحة" });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  const { data: reqRow, error: fetchError } = await supabase
    .from("transfer_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !reqRow) {
    res.status(404).json({ error: "الطلب غير موجود" });
    return;
  }

  const now = new Date().toISOString();
  const newStatus = action === "approve" ? "approved" : "rejected";

  const { error: updateError } = await supabase
    .from("transfer_requests")
    .update({
      status: newStatus,
      approved_at: action === "approve" ? now : reqRow.approved_at,
    })
    .eq("id", id);

  if (updateError) {
    console.error("admin/update-request update error:", updateError);
    res.status(500).json({ error: "تعذّر تحديث حالة الطلب" });
    return;
  }

  if (action === "approve") {
    const { error: subError } = await supabase.from("subscriptions").upsert({
      user_email: reqRow.email,
      subscribed: true,
      subscribed_at: now,
      source: "bank_transfer",
      updated_at: now,
    });
    if (subError) {
      console.error("admin/update-request subscription error:", subError);
      res.status(500).json({ error: "تم تحديث الطلب لكن تعذّر تفعيل الاشتراك" });
      return;
    }
  }

  res.status(200).json({ status: newStatus });
}
