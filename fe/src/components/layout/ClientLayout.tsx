// ClientLayout.tsx
"use client";
import React, { useState } from "react";
import Sidebar from "./Sidebar/Sidebar";
import Header from "./Header/Header";
import { usePathname } from "next/navigation";

type Props = {
  children: React.ReactNode;
};

export default function ClientLayout({ children }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  const isSolvingExam = pathname?.includes("/solve");

  if (isSolvingExam) {
    return (
      <div className="h-screen w-full bg-slate-50 overflow-y-auto">
        {children}
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Header collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        <main className="flex-1 overflow-y-auto bg-slate-50">{children}</main>
      </div>
    </div>
  );
}
