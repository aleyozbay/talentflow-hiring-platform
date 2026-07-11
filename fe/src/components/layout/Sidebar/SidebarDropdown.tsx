import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function SidebarDropdown({ item, collapsed, pathname }: any) {
  const [open, setOpen] = useState(false);

  const isPathActive = (path: string) => {
    // Tam eşleşme veya subpath eşleştirmesi
    if (pathname === path) return true;
    if (pathname.startsWith(path + "/")) {
      // En uzun matching path'i bul (en spesifik olanı)
      const matchingPaths = item.children
        .map((child: any) => child.path)
        .filter(
          (childPath: string) =>
            pathname === childPath || pathname.startsWith(childPath + "/"),
        )
        .sort((a: string, b: string) => b.length - a.length); // En uzun path ilk

      // Eğer bu path en uzun matching path ise true döndür
      if (matchingPaths.length > 0 && matchingPaths[0] === path) {
        return true;
      }
      return false;
    }
    return false;
  };

  const childIsActive = item.children.some((child: any) =>
    isPathActive(child.path),
  );

  useEffect(() => {
    if (childIsActive) setOpen(true);
  }, [childIsActive]);

  return (
    <div>
      <button
        className={`
          flex items-center gap-2 font-medium rounded-xl transition-all
          ${collapsed ? "w-[52px] h-[52px] justify-center" : "w-full h-[52px] px-4"}
          ${childIsActive ? "bg-gradient-to-r from-violet-700 to-indigo-600 text-white shadow-md shadow-violet-100" : "text-slate-700 hover:bg-violet-50 hover:text-violet-700"}
        `}
        onClick={() => setOpen(!open)}
      >
        {item.icon && (
          <Image
            src={
              childIsActive
                ? item.icon.replace(".png", "-white.png")
                : item.icon
            }
            alt={item.label}
            width={24}
            height={24}
          />
        )}
        {!collapsed && <span>{item.label}</span>}
        {!collapsed && (
          <svg
            className={`ml-auto transition-transform ${open ? "rotate-180" : ""}`}
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 9l6 6 6-6"
            />
          </svg>
        )}
      </button>

      {open && !collapsed && (
        <div className="flex flex-col gap-1 mt-1 ml-4">
          {item.children.map((child: any) => {
            const isActive = isPathActive(child.path);
            return (
              <Link
                key={child.path}
                href={child.path}
                className={`text-sm px-3 py-1.5 rounded transition-all
                  ${isActive ? "bg-violet-50 text-violet-700 font-bold" : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"}
                `}
              >
                {child.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
