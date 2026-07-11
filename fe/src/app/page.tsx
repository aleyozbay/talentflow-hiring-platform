"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getRoleInfo } from "@/services/Auth";

export default function HomePage() {
  const router = useRouter();
  useEffect(() => {
    const { role, path } = getRoleInfo();
    if (!role) {
      router.replace("/login");
    } else {
      router.replace(path);
    }
  }, [router]);
  return (
    <button
      style={{ position: 'fixed', top: 20, right: 20, zIndex: 1000 }}
      onClick={() => { localStorage.clear(); window.location.reload(); }}
    >
      LocalStorage'ı Sıfırla
    </button>
  );
}