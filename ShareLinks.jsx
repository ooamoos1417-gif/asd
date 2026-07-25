import React, { useEffect, useState } from "react";

const OFFICIAL_IMAGES = [
  { key: "image_king_founder_url", caption: "الملك المؤسس عبدالعزيز بن عبدالرحمن آل سعود" },
  { key: "image_king_salman_url", caption: "خادم الحرمين الشريفين الملك سلمان بن عبدالعزيز آل سعود" },
  { key: "image_crown_prince_url", caption: "صاحب السمو الملكي الأمير محمد بن سلمان بن عبدالعزيز آل سعود، ولي العهد رئيس مجلس الوزراء" },
];

export default function WelcomeScreen({ config, onStart, onDismissForever }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // انتقال بسيط عند الظهور — إطار واحد فقط، لا يؤثر على أداء الصفحة
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      dir="rtl"
      className={`fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white transition-opacity duration-300 ${
        mounted ? "opacity-100" : "opacity-0"
      }`}
      style={{ fontFamily: "Tajawal, Almarai, sans-serif" }}
    >
      <div className="relative overflow-hidden bg-primary-900 px-6 py-12 text-white sm:px-10">
        <div className="bg-diagonal-lines absolute inset-0" />
        <div className="container-app relative text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-500 font-display text-2xl font-extrabold text-primary-950">
            إ
          </span>
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">{config.welcome_title}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-8 text-primary-100 sm:text-base">
            {config.welcome_text}
          </p>
        </div>
      </div>

      <div className="container-app flex-1 py-10">
        <div className="mx-auto max-w-3xl space-y-10">
          <Section title={config.vision2030_title} text={config.vision2030_text} icon="🇸🇦" />
          <Section title={config.education_vision_title} text={config.education_vision_text} icon="🎯" />
          <Section title={config.education_mission_title} text={config.education_mission_text} icon="📘" />

          <section>
            <SectionHeading icon="🤝" title="أخلاقيات مهنة التعليم" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(config.ethics_items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-primary-100 bg-primary-50/40 p-4"
                >
                  <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gold-500 text-xs font-extrabold text-primary-950">
                    {idx + 1}
                  </span>
                  <p className="text-sm leading-6 text-primary-800">{item}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <SectionHeading icon="🖼️" title="الصور الرسمية" />
            <div className="mt-4 grid gap-5 sm:grid-cols-3">
              {OFFICIAL_IMAGES.map((img) => (
                <figure key={img.key} className="flex flex-col items-center gap-3 text-center">
                  <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-2xl border-2 border-gold-200 bg-primary-50 sm:h-40 sm:w-40">
                    {config[img.key] ? (
                      <img src={config[img.key]} alt={img.caption} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-3xl text-primary-200">🖼️</span>
                    )}
                  </div>
                  <figcaption className="text-xs font-bold leading-5 text-primary-700">{img.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-primary-100 bg-white/95 px-6 py-4 backdrop-blur sm:px-10">
        <div className="container-app flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
          <button onClick={onDismissForever} className="btn-ghost text-sm">
            عدم الإظهار مرة أخرى
          </button>
          <button onClick={onStart} className="btn-gold w-full text-base sm:w-auto">
            بدء الاستخدام
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ icon, title }) {
  return (
    <h2 className="flex items-center gap-2.5 font-display text-lg font-extrabold text-primary-900 sm:text-xl">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-50 text-lg">{icon}</span>
      {title}
    </h2>
  );
}

function Section({ title, text, icon }) {
  return (
    <section>
      <SectionHeading icon={icon} title={title} />
      <p className="mt-3 text-sm leading-8 text-primary-600 sm:text-[15px]">{text}</p>
    </section>
  );
}
