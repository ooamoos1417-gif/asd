import React from "react";

export default function EmptyState({ icon = "📂", title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl2 border-2 border-dashed border-primary-100 bg-primary-50/40 px-6 py-12 text-center">
      <span className="text-3xl">{icon}</span>
      <p className="font-bold text-primary-800">{title}</p>
      {description ? <p className="max-w-sm text-sm text-primary-500">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
