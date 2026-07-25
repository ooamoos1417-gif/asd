import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";
import Modal from "../components/ui/Modal.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { usePortfolio, ACHIEVEMENT_CATEGORIES } from "../context/PortfolioContext.jsx";
import { CRITERIA } from "../lib/criteria.js";

const emptyForm = { title: "", category: ACHIEVEMENT_CATEGORIES[0], date: "", description: "" };

export default function MyPortfolio() {
  const { achievements, addAchievement, deleteAchievement, getCriterionEvidence } = usePortfolio();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [activeFilter, setActiveFilter] = useState("الكل");

  const filtered = useMemo(() => {
    if (activeFilter === "الكل") return achievements;
    return achievements.filter((a) => a.category === activeFilter);
  }, [achievements, activeFilter]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    addAchievement(form);
    setForm(emptyForm);
    setModalOpen(false);
  }

  return (
    <DashboardLayout title="ملف إنجازي">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-primary-900">سجل إنجازاتك</h2>
          <p className="mt-1 text-sm text-primary-500">
            كل عنصر تضيفه هنا سيظهر في ملف إنجازك النهائي عند المعاينة.
          </p>
        </div>
        <Button variant="gold" onClick={() => setModalOpen(true)}>
          + إضافة إنجاز
        </Button>
      </div>

      {/* فلاتر التصنيف */}
      <div className="mt-6 flex flex-wrap gap-2">
        {["الكل", ...ACHIEVEMENT_CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setActiveFilter(c)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              activeFilter === c
                ? "bg-primary-600 text-white"
                : "bg-primary-50 text-primary-700 hover:bg-primary-100"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* القائمة */}
      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState
            icon="📁"
            title="لا توجد إنجازات في هذا التصنيف"
            description="أضف أول إنجاز لك ليظهر هنا وفي ملفك النهائي."
            action={
              <Button variant="primary" onClick={() => setModalOpen(true)}>
                + إضافة إنجاز
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <Card key={a.id} className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold leading-6 text-primary-900">{a.title}</h3>
                  <button
                    onClick={() => deleteAchievement(a.id)}
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-red-500 hover:bg-red-50"
                    title="حذف"
                  >
                    🗑️
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="badge-primary">{a.category}</span>
                  {a.date && <span className="badge-gold">{a.date}</span>}
                </div>
                {a.description && (
                  <p className="text-sm leading-6 text-primary-600">{a.description}</p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* بنود التقييم */}
      <div className="mt-12">
        <div className="mb-2">
          <h2 className="text-xl font-extrabold text-primary-900">بنود التقييم</h2>
          <p className="mt-1 text-sm text-primary-500">
            ارفع شواهد كل بند من بنود تقييم الأداء الوظيفي على حدة.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {CRITERIA.map((c) => {
            const count = getCriterionEvidence(c.id).length;
            return (
              <Card key={c.id} className="flex flex-col gap-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold leading-6 text-primary-900">{c.title}</h3>
                  <span className="badge-gold flex-shrink-0">{count}</span>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate(`/portfolio/criteria/${c.id}`)}
                  >
                    عرض الشواهد
                  </Button>
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={() => navigate(`/portfolio/criteria/${c.id}`, { state: { autoOpen: true } })}
                  >
                    رفع شاهد
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* نافذة إضافة إنجاز */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="إضافة إنجاز جديد">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="field-label" htmlFor="title">عنوان الإنجاز</label>
            <input
              id="title"
              name="title"
              className="field-input"
              value={form.title}
              onChange={handleChange}
              placeholder="مثال: شهادة تقدير من إدارة التعليم"
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="category">التصنيف</label>
            <select id="category" name="category" className="field-input" value={form.category} onChange={handleChange}>
              {ACHIEVEMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="date">التاريخ</label>
            <input id="date" name="date" type="date" className="field-input" value={form.date} onChange={handleChange} />
          </div>
          <div>
            <label className="field-label" htmlFor="description">وصف مختصر</label>
            <textarea
              id="description"
              name="description"
              rows={3}
              className="field-input resize-none"
              value={form.description}
              onChange={handleChange}
              placeholder="اكتب تفاصيل إضافية عن هذا الإنجاز (اختياري)"
            />
          </div>
          <Button type="submit" variant="primary" className="w-full">
            حفظ الإنجاز
          </Button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
