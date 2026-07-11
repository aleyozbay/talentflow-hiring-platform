import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileQuestion,
  GraduationCap,
  UsersRound,
} from "lucide-react";

interface HomepageCardProps {
  icon: "users" | "exam" | "meeting" | "candidates" | "evaluation" | "question" | "application";
  count: number;
  label: string;
  description: string;
  statLabel: string;
  href: string;
}

const iconMap: Record<HomepageCardProps["icon"], React.ReactNode> = {
  users: <UsersRound size={24} />,
  candidates: <BriefcaseBusiness size={24} />,
  exam: <GraduationCap size={24} />,
  question: <FileQuestion size={24} />,
  evaluation: <CheckCircle2 size={24} />,
  meeting: <CalendarDays size={24} />,
  application: <ClipboardList size={24} />,
};

const HomepageCard: React.FC<HomepageCardProps> = ({
  icon,
  count,
  label,
  description,
  statLabel,
  href,
}) => {
  return (
    <Link
      href={href}
      className="group relative flex min-h-[230px] w-full flex-col overflow-hidden rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100"
    >
      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-violet-100 to-teal-100 transition duration-300 group-hover:scale-125" />
      <div className="relative flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-700 to-indigo-600 text-white shadow-lg shadow-violet-200">
          {iconMap[icon]}
        </div>
        <ArrowUpRight className="text-slate-300 transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-violet-700" />
      </div>

      <div className="relative mt-7">
        <div className="flex items-end gap-2">
          <span className="text-4xl font-black tracking-tight text-slate-900">{count}</span>
          <span className="pb-1 text-xs font-bold uppercase tracking-[0.12em] text-violet-600">{statLabel}</span>
        </div>
        <h3 className="mt-5 text-lg font-extrabold text-slate-900">{label}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
      </div>
    </Link>
  );
};

export default HomepageCard;
