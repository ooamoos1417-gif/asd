/* =====================================================================
   GET /api/share-links/list?email=...
   يُعيد كل روابط المشاركة التي أنشأها معلم معيّن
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
    res.status(200).json({ links: [], configured: false });
    return;
  }

  const { data, error } = await supabase
    .from("share_links")
    .select("id, token, audience, expires_at, max_uses, use_count, status, created_at, last_used_at")
    .eq("teacher_email", email)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("share-links/list error:", error);
    res.status(500).json({ error: "تعذّر جلب روابط المشاركة" });
    return;
  }

  res.status(200).json({ links: data || [], configured: true });
}
