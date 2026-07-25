/* =====================================================================
   عميل Supabase من طرف الخادم (service_role) — سرّي بالكامل، لا يُستورد
   أبدًا من أي كود يعمل في المتصفح. يُستخدم داخل مجلد api/ فقط.
   ===================================================================== */

import { createClient } from "@supabase/supabase-js";

let cached = null;

export function getSupabaseAdmin() {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  cached = createClient(url, key);
  return cached;
}
