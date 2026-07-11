import React from "react";
import BrandMark from "@/components/brand/BrandMark";

type Props = {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
};

export default function HeaderLogo({ collapsed, setCollapsed }: Props) {
  return (
    <div className="flex items-center gap-4">
      <button
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-xl text-slate-700 shadow-sm transition hover:border-violet-300 hover:text-violet-700 focus:outline-none"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? "Menüyü Aç" : "Menüyü Kapat"}
      >
        <span>☰</span>
      </button>
      <BrandMark />
    </div>
  );
}
