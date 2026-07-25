/* =====================================================================
   POST /api/admin/welcome-screen/upload-image
   يرفع/يستبدل إحدى الصور الرسمية الثلاث (محمي ببريد المدير)
   body: { imageKey: "king_salman" | "crown_prince" | "king_founder",
           fileBase64: "data:image/png;base64,....", fileType: "image/png" }
   ===================================================================== */

import { getSupabaseAdmin } from "../../_lib/supabaseAdmin.js";
import { isAuthorizedAdmin } from "../../_lib/checkAdmin.js";

const IMAGE_KEYS = {
  king_salman: "image_king_salman_url",
  crown_prince: "image_crown_prince_url",
  king_founder: "image_king_founder_url",
};

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_MB = 5;
const BUCKET = "welcome-images";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!isAuthorizedAdmin(req)) {
    res.status(403).json({ error: "غير مصرح" });
    return;
  }

  const { imageKey, fileBase64, fileType } = req.body || {};
  const column = IMAGE_KEYS[imageKey];
  if (!column || !fileBase64 || !fileType) {
    res.status(400).json({ error: "بيانات الصورة ناقصة" });
    return;
  }
  if (!ALLOWED_TYPES.includes(fileType)) {
    res.status(400).json({ error: "صيغة الصورة غير مدعومة — يُسمح فقط بـ JPG أو PNG أو WEBP" });
    return;
  }

  const base64Data = fileBase64.includes(",") ? fileBase64.split(",")[1] : fileBase64;
  const buffer = Buffer.from(base64Data, "base64");

  if (buffer.byteLength > MAX_SIZE_MB * 1024 * 1024) {
    res.status(400).json({ error: `حجم الصورة أكبر من ${MAX_SIZE_MB} ميجابايت` });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  const ext = fileType.split("/")[1];
  const path = `${imageKey}_${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: fileType,
    upsert: false,
  });

  if (uploadError) {
    console.error("admin/welcome-screen/upload-image storage error:", uploadError);
    res.status(500).json({ error: "تعذّر رفع الصورة" });
    return;
  }

  const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(path);
  const publicUrl = publicUrlData.publicUrl;

  const { data, error: updateError } = await supabase
    .from("welcome_screen_config")
    .update({ [column]: publicUrl, updated_at: new Date().toISOString() })
    .eq("id", "singleton")
    .select()
    .single();

  if (updateError) {
    console.error("admin/welcome-screen/upload-image db error:", updateError);
    res.status(500).json({ error: "تم رفع الصورة لكن تعذّر حفظ رابطها" });
    return;
  }

  res.status(200).json({ config: data, url: publicUrl });
}
