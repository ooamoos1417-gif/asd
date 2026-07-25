/* =====================================================================
   عميل Supabase الخاص بالمتصفح — يُستخدم حصرًا لرفع ملفات الإيصالات
   مباشرة إلى Supabase Storage (حاوية receipts) باستخدام مفتاح anon
   العام (وهو مفتاح مصمَّم أصلًا ليكون علنيًا في المتصفح، بخلاف
   service_role الذي يبقى سرّيًا داخل دوال الخادم في مجلد api/ فقط).

   يتطلب متغيّري بيئة يبدآن بـ VITE_ حتى يضمّهما Vite داخل حزمة العميل:
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY
   ===================================================================== */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseStorageConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabaseClient = isSupabaseStorageConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const RECEIPTS_BUCKET = "receipts";

/**
 * يرفع ملف الإيصال إلى حاوية التخزين ويُعيد المسار الداخلي للملف
 * (وليس رابطًا عامًا — الحاوية خاصة، والقراءة تتم فقط عبر لوحة الإدارة)
 */
export async function uploadReceiptFile(file) {
  if (!isSupabaseStorageConfigured) {
    throw new Error("لم يتم إعداد التخزين بعد. تواصل مع مدير الموقع.");
  }
  const cleanName = file.name.replace(/[^\w.\-\u0600-\u06FF]/g, "_");
  const path = `${Date.now()}_${cleanName}`;

  const { error } = await supabaseClient.storage.from(RECEIPTS_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) throw new Error("تعذّر رفع ملف الإيصال: " + error.message);
  return path;
}
