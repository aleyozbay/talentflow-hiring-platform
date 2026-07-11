import React from "react";
import ClientLayout from "@/components/layout/ClientLayout"; // Sidebar + Header yapısı

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  return <ClientLayout>{children}</ClientLayout>;
}
