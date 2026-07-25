-- =====================================================================
-- جدول الاشتراكات — يُنفَّذ مرة واحدة في Supabase SQL Editor
-- هذا الجدول هو "مصدر الحقيقة" الفعلي لحالة الاشتراك (وليس المتصفح)
-- =====================================================================

create table if not exists public.subscriptions (
  user_email text primary key,
  subscribed boolean not null default false,
  subscribed_at timestamptz,
  source text, -- مثال: 'bank_transfer'
  updated_at timestamptz not null default now()
);

-- إن كنت نفّذت نسخة سابقة من هذا الجدول تحتوي عمودًا خاصًا ببوابة دفع
-- سابقة لم تعد مستخدمة، احذفه بأمر مشابه لهذا (عدّل اسم العمود حسب الحاجة):
-- alter table public.subscriptions drop column if exists old_payment_gateway_id;

-- ملاحظة أمنية: هذا الجدول يُقرأ ويُكتب فقط من دوال الخادم (Vercel Functions)
-- باستخدام SUPABASE_SERVICE_ROLE_KEY، وهو مفتاح سرّي لا يظهر أبدًا في المتصفح.
-- نفعّل RLS بدون أي سياسات لـ anon/authenticated، فيُمنع أي وصول مباشر من المتصفح
-- تلقائيًا؛ مفتاح service_role يتجاوز RLS دائمًا فتبقى دوال الخادم تعمل بلا مشاكل.

alter table public.subscriptions enable row level security;

