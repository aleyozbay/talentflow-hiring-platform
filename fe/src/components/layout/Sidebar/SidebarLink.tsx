import Link from "next/link";
import Image from "next/image";

type SidebarLinkProps = {
  icon: string;
  label: string;
  path: string;
  collapsed: boolean;
  isActive: boolean;
  className?: string;
};

export default function SidebarLink({
  icon,
  label,
  path,
  collapsed,
  isActive,
  className,
}: SidebarLinkProps) {
  const iconSrc = icon
    ? isActive
      ? icon.replace(".png", "-white.png")
      : icon
    : "/default-icon.png";

  return (
    <Link
      href={path}
      className={`flex items-center gap-2 text-sm font-medium transition-all rounded-xl
        ${collapsed ? "w-[52px] h-[52px] justify-center" : "w-full h-[52px] px-4"}
        ${isActive ? "bg-gradient-to-r from-violet-700 to-indigo-600 text-white shadow-md shadow-violet-100" : "text-slate-700 hover:bg-violet-50 hover:text-violet-700"}
        ${className || ""}
      `}
    >
      {iconSrc ? (
        <Image src={iconSrc} alt={label} width={24} height={24} />
      ) : null}
      {!collapsed && <span className="whitespace-nowrap">{label}</span>}
    </Link>
  );
}
