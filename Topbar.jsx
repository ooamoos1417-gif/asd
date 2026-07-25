-- =====================================================================
-- روابط مشاركة ملف المعلم — يُنفَّذ مرة واحدة في Supabase SQL Editor
-- =====================================================================

create table if not exists public.share_links (
  id uuid primary key default gen_random_uuid(),
  teacher_email text not null,
  teacher_name text not null,
  token text not null unique,              -- توكن عشوائي طويل غير قابل للتخمين (يُولَّد في الخادم)
  audience text not null default 'both' check (audience in ('principal', 'supervisor', 'both')),
  expires_at timestamptz,                  -- null = بدون انتهاء
  max_uses integer,                        -- null = غير محدود
  use_count integer not null default 0,
  status text not null default 'active' check (status in ('active', 'revoked')),
  snapshot jsonb not null,                 -- نسخة من بيانات ملف الإنجاز وقت إنشاء/تحديث الرابط
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create unique index if not exists share_links_token_idx on public.share_links (token);
create index if not exists share_links_teacher_email_idx on public.share_links (teacher_email);

-- =====================================================================
-- الأمان: الجدول يُقرأ ويُكتب فقط من دوال الخادم (api/share-links/*.js)
-- عبر SUPABASE_SERVICE_ROLE_KEY. تفعيل RLS بدون سياسات لـ anon/authenticated
-- يمنع أي وصول مباشر من المتصفح؛ service_role يتجاوز RLS دائمًا.
-- =====================================================================
alter table public.share_links enable row level security;
