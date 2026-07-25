/* =====================================================================
   GET /api/subscription-status?email=...
   يُستخدم من الواجهة الأمامية للتحقق من حالة الاشتراك الفعلية
   المحفوظة في Supabase (مصدر الحقيقة)، بدل الاعتماد على المتصفح فقط.
   ===================================================================== */

import { createClient } from "@supabase/supabase-js";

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

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    // في حال لم يُهيَّأ Supabase بعد، لا نكسر الواجهة — فقط لا يوجد اشتراك مؤكَّد من الخادم
    res.status(200).json({ subscribed: false, configured: false });
    return;
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { data, error } = await supabase
    .from("subscriptions")
    .select("subscribed")
    .eq("user_email", email)
    .maybeSingle();

  if (error) {
    console.error("subscription-status error:", error);
    res.status(500).json({ error: "تعذّر التحقق من حالة الاشتراك" });
    return;
  }

  res.status(200).json({ subscribed: !!data?.subscribed, configured: true });
}
