import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Modal from "../components/ui/Modal.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { usePortfolio } from "../context/PortfolioContext.jsx";
import {
  SHARE_EXPIRY_OPTIONS,
  SHARE_USAGE_OPTIONS,
  SHARE_AUDIENCE_OPTIONS,
  audienceLabel,
  buildPortfolioSnapshot,
  getShareLinkStatus,
  SHARE_STATUS_LABELS,
} from "../lib/shareLinks.js";

const STATUS_BADGE_CLASS = {
  active: "badge-primary",
  expired: "badge-gold !bg-red-50 !text-red-600",
  revoked: "badge-gold !bg-primary-100 !text-primary-500",
};

function buildShareUrl(token) {
  return `${window.location.origin}/share/${token}`;
}

export default function ShareLinks() {
  const { user } = useAuth();
  const portfolio = usePortfolio();
  const [searchParams, setSearchParams] = useSearchParams();

  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(searchParams.get("create") === "1");
  const [form, setForm] = useState({ audience: "both", expiryOption: "week", usageOption: "unlimited" });
  const [creating, setCreating] = useState(false);
  const [createdLink, setCreatedLink] = useState(null);
  const [copiedToken, setCopiedToken] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function loadLinks() {
    if (!user?.email) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/share-links/list?email=${encodeURIComponent(user.email)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر جلب الروابط");
      setLinks(data.links || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLinks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email]);

  function openCreateModal() {
    setCreatedLink(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    if (searchParams.get("create")) {
      searchParams.delete("create");
      setSearchParams(searchParams, { replace: true });
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setError("");
    try {
      const snapshot = buildPortfolioSnapshot({
        user,
        achievements: portfolio.achievements,
        files: portfolio.files,
        criteriaEvidence: portfolio.criteriaEvidence,
      });
      const res = await fetch("/api/share-links/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherEmail: user.email,
          teacherName: user.fullName,
          audience: form.audience,
          expiryOption: form.expiryOption,
          usageOption: form.usageOption,
          snapshot,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر إنشاء الرابط");
      setCreatedLink(data.link);
      loadLinks();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleRevoke(id) {
    if (!confirm("سيتوقف هذا الرابط عن العمل فورًا. متابعة؟")) return;
    setBusyId(id);
    try {
      const res = await fetch("/api/share-links/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, teacherEmail: user.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر إلغاء الرابط");
      setLinks((list) => list.map((l) => (l.id === id ? { ...l, status: "revoked" } : l)));
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRefreshSnapshot(id) {
    setBusyId(id);
    try {
      const snapshot = buildPortfolioSnapshot({
        user,
        achievements: portfolio.achievements,
        files: portfolio.files,
        criteriaEvidence: portfolio.criteriaEvidence,
      });
      const res = await fetch("/api/share-links/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, teacherEmail: user.email, snapshot }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر تحديث بيانات الرابط");
      alert("تم تحديث بيانات الرابط بأحدث إنجازاتك");
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function copyLink(token) {
    try {
      await navigator.clipboard.writeText(buildShareUrl(token));
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(""), 1800);
    } catch {
      /* تجاهل فشل النسخ */
    }
  }

  return (
    <DashboardLayout title="روابط المشاركة">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-primary-900">روابط مشاركة ملفك</h2>
          <p className="mt-1 text-sm text-primary-500">
            شارك بيانات إنجازك مع المدير أو المشرف دون أن يحتاجوا لتسجيل الدخول.
          </p>
        </div>
        <Button variant="gold" onClick={openCreateModal}>+ إنشاء رابط مشاركة</Button>
      </div>

      <div className="mt-6">
        {loading ? (
          <Card className="p-8 text-center text-sm text-primary-500">جارٍ تحميل الروابط...</Card>
        ) : error && links.length === 0 ? (
          <Card className="p-8 text-center text-sm font-bold text-red-600">{error}</Card>
        ) : links.length === 0 ? (
          <EmptyState
            icon="🔗"
            title="لا توجد روابط مشاركة بعد"
            description="أنشئ رابطًا لمشاركة بياناتك مع المدير أو المشرف."
            action={<Button variant="primary" onClick={openCreateModal}>+ إنشاء رابط مشاركة</Button>}
          />
        ) : (
          <div className="overflow-x-auto rounded-xl2 border border-primary-100">
            <table className="w-full min-w-[720px] border-collapse bg-white text-sm">
              <thead>
                <tr className="bg-primary-50 text-primary-700">
                  <th className="p-3 text-right font-bold">الرابط</th>
                  <th className="p-3 text-right font-bold">الجهة</th>
                  <th className="p-3 text-right font-bold">تاريخ الإنشاء</th>
                  <th className="p-3 text-right font-bold">تاريخ الانتهاء</th>
                  <th className="p-3 text-right font-bold">الاستخدام</th>
                  <th className="p-3 text-right font-bold">الحالة</th>
                  <th className="p-3 text-right font-bold">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {links.map((l) => {
                  const status = getShareLinkStatus(l);
                  return (
                    <tr key={l.id} className="border-t border-primary-50">
                      <td className="max-w-[180px] truncate p-3 font-mono text-xs text-primary-700" dir="ltr">
                        {buildShareUrl(l.token)}
                      </td>
                      <td className="p-3 text-xs text-primary-600">{audienceLabel(l.audience)}</td>
                      <td className="p-3 text-xs text-primary-500">{new Date(l.created_at).toLocaleDateString("ar-EG")}</td>
                      <td className="p-3 text-xs text-primary-500">
                        {l.expires_at ? new Date(l.expires_at).toLocaleDateString("ar-EG") : "بدون انتهاء"}
                      </td>
                      <td className="p-3 text-xs text-primary-500">
                        {l.use_count} / {l.max_uses ?? "∞"}
                      </td>
                      <td className="p-3">
                        <span className={STATUS_BADGE_CLASS[status]}>{SHARE_STATUS_LABELS[status]}</span>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            onClick={() => copyLink(l.token)}
                            className="rounded-lg border-2 border-primary-100 px-2.5 py-1 text-xs font-bold text-primary-700 hover:bg-primary-50"
                          >
                            {copiedToken === l.token ? "تم النسخ ✓" : "نسخ"}
                          </button>
                          {status === "active" && (
                            <>
                              <button
                                onClick={() => handleRefreshSnapshot(l.id)}
                                disabled={busyId === l.id}
                                className="rounded-lg border-2 border-primary-100 px-2.5 py-1 text-xs font-bold text-primary-700 hover:bg-primary-50 disabled:opacity-50"
                              >
                                تحديث البيانات
                              </button>
                              <button
                                onClick={() => handleRevoke(l.id)}
                                disabled={busyId === l.id}
                                className="rounded-lg border-2 border-red-200 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                إلغاء
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={closeModal} title={createdLink ? "تم إنشاء الرابط" : "إنشاء رابط مشاركة"}>
        {createdLink ? (
          <div className="space-y-4">
            <p className="text-sm text-primary-600">شارك هذا الرابط مع {audienceLabel(createdLink.audience)}:</p>
            <div className="flex items-center gap-2 rounded-xl border border-primary-100 bg-primary-50/40 p-3">
              <p className="min-w-0 flex-1 truncate font-mono text-xs text-primary-800" dir="ltr">
                {buildShareUrl(createdLink.token)}
              </p>
              <button
                onClick={() => copyLink(createdLink.token)}
                className="flex-shrink-0 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-primary-700"
              >
                {copiedToken === createdLink.token ? "تم النسخ ✓" : "نسخ"}
              </button>
            </div>
            <Button variant="primary" className="w-full" onClick={closeModal}>تم</Button>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600">{error}</p>}

            <div>
              <label className="field-label">مشاركة مع</label>
              <select
                className="field-input"
                value={form.audience}
                onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))}
              >
                {SHARE_AUDIENCE_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">صلاحية الرابط</label>
              <select
                className="field-input"
                value={form.expiryOption}
                onChange={(e) => setForm((f) => ({ ...f, expiryOption: e.target.value }))}
              >
                {SHARE_EXPIRY_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label">عدد مرات الاستخدام</label>
              <select
                className="field-input"
                value={form.usageOption}
                onChange={(e) => setForm((f) => ({ ...f, usageOption: e.target.value }))}
              >
                {SHARE_USAGE_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </div>

            <Button type="submit" variant="primary" className="w-full" loading={creating}>
              إنشاء الرابط
            </Button>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
}
