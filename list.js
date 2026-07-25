/* =====================================================================
   POST /api/transfer-requests/create
   يحفظ طلب تحويل بنكي جديد بحالة "pending" بعد أن يكون العميل قد رفع
   الإيصال مباشرة إلى Supabase Storage (عبر src/lib/supabaseClient.js)
   وأرسل مساره هنا مع بيانات النموذج.
   ===================================================================== */

import { getSupabaseAdmin } from "../_lib/supabaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { customerName, email, phone, packageName, price, referenceNumber, receiptPath } = req.body || {};

  if (!customerName || !email || !phone || !packageName || !price || !receiptPath) {
    res.status(400).json({ error: "جميع الحقول المطلوبة (باستثناء رقم العملية) إلزامية" });
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    res.status(500).json({ error: "لم يتم إعداد قاعدة البيانات على الخادم" });
    return;
  }

  const { data, error } = await supabase
    .from("transfer_requests")
    .insert({
      customer_name: customerName,
      email,
      phone,
      package_name: packageName,
      price,
      reference_number: referenceNumber || null,
      receipt_path: receiptPath,
      status: "pending",
    })
    .select()
    .single();

  if (error) {
    console.error("transfer-requests/create error:", error);
    res.status(500).json({ error: "تعذّر حفظ طلب التحويل" });
    return;
  }

  res.status(200).json({ request: data });
}
