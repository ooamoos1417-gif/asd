-- =====================================================================
-- طلبات التحويل البنكي — يُنفَّذ مرة واحدة في Supabase SQL Editor
-- (بعد تنفيذ sql/subscriptions.sql أولاً إن لم يكن منفَّذًا)
-- =====================================================================

create table if not exists public.transfer_requests (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  phone text not null,
  package_name text not null,
  price numeric not null,
  reference_number text,
  receipt_path text not null,        -- مسار الملف داخل حاوية receipts (وليس رابطًا عامًا)
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

create index if not exists transfer_requests_email_idx on public.transfer_requests (email);
create index if not exists transfer_requests_status_idx on public.transfer_requests (status);

-- =====================================================================
-- الأمان: هذا الجدول تُقرأ وتُكتب بياناته فقط من دوال الخادم
-- (api/transfer-requests/*.js و api/admin/*.js) عبر SUPABASE_SERVICE_ROLE_KEY.
-- تفعيل RLS بدون أي سياسات لـ anon/authenticated يمنع أي وصول مباشر
-- من المتصفح؛ مفتاح service_role يتجاوز RLS دائمًا فتستمر دوال الخادم بالعمل.
-- =====================================================================
alter table public.transfer_requests enable row level security;

-- =====================================================================
-- حاوية تخزين إيصالات التحويل (خاصة — لا وصول عام مباشر للملفات)
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

-- يسمح لأي زائر (مفتاح anon من المتصفح) برفع ملف فقط داخل الحاوية
-- (INSERT فقط)، دون قراءة أو تعديل أو حذف أي ملف — بما فيها ملفاته هو.
-- القراءة تتم حصرًا عبر روابط موقّعة (Signed URL) تولّدها دوال لوحة الإدارة
-- باستخدام service_role، لذلك لا حاجة لسياسة SELECT هنا لـ anon.
create policy "anyone can upload a receipt"
on storage.objects for insert
with check (bucket_id = 'receipts');
