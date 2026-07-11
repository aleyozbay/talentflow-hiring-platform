import React from "react";

type BrandMarkProps = {
  compact?: boolean;
  className?: string;
};

export default function BrandMark({ compact = false, className = "" }: BrandMarkProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-label="TalentFlow">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-700 via-indigo-600 to-teal-500 shadow-lg shadow-violet-200">
        <span className="text-lg font-black tracking-tight text-white">TF</span>
        <span className="absolute -right-3 -top-3 h-7 w-7 rounded-full bg-white/20" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-lg font-black tracking-tight text-slate-900">TalentFlow</div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-600">
            Hiring Workspace
          </div>
        </div>
      )}
    </div>
  );
}
