import type { Metadata } from "next";
import "../styles/common.css";
import { ToastProvider } from "@/components/ui/toast/Toast";
import { ReduxProvider } from "@/store/ReduxProvider";

export const metadata: Metadata = {
  title: "TalentFlow | Recruitment Workspace",
  description: "Modern recruitment, assessment and interview management workspace.",
  icons: {
    icon: "/talentflow-mark.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full overflow-hidden">
      <body className="h-full overflow-hidden antialiased">
        <ReduxProvider>
          <ToastProvider>{children}</ToastProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
