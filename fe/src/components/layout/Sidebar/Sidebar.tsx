"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ROLES } from "@/constants/RolePaths";
import SidebarLink from "./SidebarLink";
import SidebarDropdown from "./SidebarDropdown";

type RoleKey = keyof typeof ROLES;

type SidebarProps = {
  collapsed: boolean;
  setCollapsed?: (v: boolean) => void;
};

export default function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [role, setRole] = useState<RoleKey | null>(null);

  useEffect(() => {
    const userRole = localStorage.getItem("userRole") as RoleKey | null;
    if (!userRole || !(userRole in ROLES)) {
      router.replace("/login");
    } else {
      setRole(userRole);
    }
  }, [router]);

  const isPathActive = (itemPath: string) => {
    // Root path'ler (/, /admin, /candidate vb) yalnızca tam eşleşmede aktif
    if (itemPath === "/") {
      return pathname === "/";
    }
    if (itemPath === "/admin") {
      return pathname === "/admin";
    }
    if (itemPath === "/candidate") {
      return pathname === "/candidate";
    }
    if (itemPath === "/supervisor") {
      return pathname === "/supervisor";
    }
    // Diğer path'ler: tam eşleşme veya subpath kontrolü
    if (pathname === itemPath) return true;
    if (pathname.startsWith(itemPath + "/")) return true;
    if (pathname.split("?")[0] === itemPath) return true;

    return false;
  };

  if (!role || !ROLES[role]) return null;

  return (
    <aside
      className={`h-screen bg-white flex flex-col border-r border-violet-100 shadow-sm transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      } pt-2`}
    >
      <div className="flex-1 overflow-y-auto pb-4">
        <nav className="mt-0 flex flex-col gap-2 px-3">
          {ROLES[role].sidebarLinks.map((item: any) =>
            item.children ? (
              <SidebarDropdown
                key={item.label}
                item={item}
                collapsed={collapsed}
                pathname={pathname}
              />
            ) : (
              <SidebarLink
                key={item.path}
                icon={item.icon}
                label={item.label}
                path={item.path}
                collapsed={collapsed}
                isActive={isPathActive(item.path)}
                className={item.className}
              />
            ),
          )}
        </nav>
      </div>
    </aside>
  );
}
