import React from "react";
import ClientLayout from "@/components/layout/ClientLayout"; // Sidebar + Header yapısı

export default function SupervisorLayout({ children }: { children: React.ReactNode }) {
  return <ClientLayout>{children}</ClientLayout>;
}
