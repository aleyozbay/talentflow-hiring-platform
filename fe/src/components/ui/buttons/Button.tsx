import React from "react";
import { cn } from "@/lib/utils";

export type ButtonProps = {
  children: React.ReactNode;
  variant?:
    | "primary"
    | "secondary"
    | "danger"
    | "ghost"
    | "login"
    | "logout"
    | "export"
    | "send"
    | "details"
    | "add"
    | "delete"
    | "edit"
    | "cancel"
    | "show"
    | "download"
    | "filter"
    | "clear"
    | "status"
    | "save"
    | "upload"
    | "previous"
    | "next"
    | "back";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const variantClasses: Record<string, string> = {
  login: "bg-[#0F766E] hover:bg-[#115E59] text-white",
  logout: "bg-transparent hover:bg-[#ECECEC] text-[#B60000]",
  export: "bg-[#6D28D9] hover:bg-[#5B21B6] text-white",
  send: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  details: "bg-transparent hover:bg-[#ECECEC] text-[#6D28D9] border border-[#6D28D9]",
  add: "bg-[#0D9488] hover:bg-[#0F766E] text-white",
  delete: "bg-[#D00000] hover:bg-[#B60000] text-white",
  edit: "bg-transparent hover:bg-[#ECECEC] text-black",
  cancel: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  show: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  download: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  filter: "bg-[#6D28D9] hover:bg-[#5B21B6] text-white",
  clear: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  status: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  save: "bg-[#0D9488] hover:bg-[#0F766E] text-white",
  upload: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  previous: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  next: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  back: "bg-[#DFDFDF] hover:bg-[#D2D2D2] text-black",
  // klasik stiller (gerekirse kullanılır)
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300",
  danger: "bg-red-600 text-white hover:bg-red-700",
  ghost: "bg-transparent text-gray-800 hover:bg-gray-100 border border-gray-300",
};

const sizeClasses = {
  sm: "px-3 py-1 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
};

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  fullWidth = false,
  icon,
  onClick,
  className,
  ...props
}) => {
  const baseClasses =
    "inline-flex items-center justify-center rounded font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className={cn(
        baseClasses,
        variantClasses[variant] || "",
        sizeClasses[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="mr-2 animate-spin">...</span>
      ) : (
        icon && <span className="mr-2">{icon}</span>
      )}
      {children}
    </button>
  );
};