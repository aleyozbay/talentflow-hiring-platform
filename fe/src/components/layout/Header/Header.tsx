"use client";
import React from "react";
import HeaderLogo from "./HeaderLogo";
import HeaderProfile from "./HeaderProfile";


export default function Header({
  collapsed,
  setCollapsed,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}) {
  return (
    <header className="h-18 flex items-center justify-between border-b border-violet-100 bg-white/95 px-5 py-4 shadow-sm backdrop-blur z-20">
      <HeaderLogo collapsed={collapsed} setCollapsed={setCollapsed} />
      <h1 className="text-3xl font-bold text-black"></h1>
      <HeaderProfile />
    </header>
  );
}
