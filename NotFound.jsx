/* =====================================================================
   بنود التقييم — القائمة الثابتة لبنود تقييم الأداء الوظيفي
   ===================================================================== */

export const CRITERIA = [
  { id: "job-duties", title: "أداء الواجبات الوظيفية" },
  { id: "professional-community", title: "التفاعل مع المجتمع المهني" },
  { id: "parents-interaction", title: "التفاعل مع أولياء الأمور" },
  { id: "teaching-strategies", title: "التنوع في استراتيجيات التدريس" },
  { id: "learners-results", title: "تحسين نتائج المتعلمين" },
  { id: "learning-plan", title: "إعداد وتنفيذ خطة التعلم" },
  { id: "learning-tech", title: "توظيف تقنيات ووسائل التعلم المناسبة" },
  { id: "learning-environment", title: "تهيئة بيئة تعليمية" },
  { id: "classroom-management", title: "الإدارة الصفية" },
  { id: "results-analysis", title: "تحليل نتائج المتعلمين وتشخيص مستوياتهم" },
  { id: "assessment-methods", title: "تنوع أساليب التقويم" },
];

export function getCriterion(id) {
  return CRITERIA.find((c) => c.id === id) || null;
}
