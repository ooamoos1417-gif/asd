/* =====================================================================
   POST /api/share-links/create
   ينشئ رابط مشاركة جديدًا بتوكن عشوائي طويل غير قابل للتخمين
   ===================================================================== */

import crypto from "crypto";
import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";

const EXPIRY_MS = {
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
  never: null,
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { teacherEmail, teacherName, audience, expiryOption, usageOption, snapshot } = req.body || {};

  if (!teacherEmail || !teacherName || !snapshot) {
    res.status(400).json({ error: "بيانات ناقصة لإنشاء رابط المشاركة" });
    return;
  }

  if (!["principal", "supervisor", "both"].includes(audience)) {
    res.status(400).json({ error: "الجهة المستهدفة غير صحيحة" });
    return;
  }

  const ttl = EXPIRY_MS[expiryOption];
  if (ttl === undefined) {
    res.status(400).json({ error: "مدة صلاحية الرابط غير صحيحة" });
    return;
  }
  const expiresAt = ttl ? new Date(Date.now() + ttl).toISOString() : null;
  const maxUses = usageOption === "once" ? 1 : usageOption === "unlimited" ? null : undefined;
  if (maxUses === undefined) {
    res.status(400).json({ error: "عدد مرات الاستخدام غير صحيح" });
    return;
  }

  // توكن عشوائي آمن بتشفير 256-بت — غير قابل للتخمين إطلاقًا
  const token = crypto.randomBytes(32).toString("base64url");

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  const { data, error } = await supabase
    .from("share_links")
    .insert({
      teacher_email: teacherEmail,
      teacher_name: teacherName,
      token,
      audience,
      expires_at: expiresAt,
      max_uses: maxUses,
      snapshot,
    })
    .select()
    .single();

  if (error) {
    console.error("share-links/create error:", error);
    res.status(500).json({ error: "تعذّر إنشاء رابط المشاركة" });
    return;
  }

  res.status(200).json({ link: data });
}
