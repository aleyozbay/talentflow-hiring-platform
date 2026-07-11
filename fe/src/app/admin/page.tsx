"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HomepageCard from "@/components/homepagecard/HomepageCard";
import { PERSONNEL_MENU_ITEM_COUNTS_API } from "@/constants/ApiFields";
import { ErrorState, LoadingState } from "@/components/ui/StateComponents";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { AuthError } from "@/types/ApiErrors";

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userCount, setUserCount] = useState<number>(0);
  const [candidateCount, setCandidateCount] = useState<number>(0);
  const [examCount, setExamCount] = useState<number>(0);
  const [questionCount, setQuestionCount] = useState<number>(0);
  const [evaluationCount, setEvaluationCount] = useState<number>(0);
  const [meetingCount, setMeetingCount] = useState<number>(0);
  const [applicationCount, setApplicationCount] = useState<number>(0);
  const router = useRouter();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const response = await fetch(PERSONNEL_MENU_ITEM_COUNTS_API, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new AuthError(
            "Oturum süreniz dolmuş olabilir. Lütfen giriş yapın.",
          );
        }
        throw new Error(
          `HTTP Error: ${response.status} - Dashboard verileri yüklenemedi`,
        );
      }

      const data = await response.json();
      setUserCount(data.personnelCount || 0);
      setCandidateCount(data.candidateCount || 0);
      setExamCount(data.examCount || 0);
      setQuestionCount(data.questionCount || 0);
      setEvaluationCount(data.evaluationCount || 0);
      setMeetingCount(data.meetingCount || 0);
      setApplicationCount(data.applicationCount || 0);
    } catch (err) {
      // Oturum süresi bitmişse login sayfasına yönlendir
      if (err instanceof AuthError) {
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userRole");
        router.replace("/login");
        return;
      }
      setError(
        formatErrorMessage(
          err,
          "Dashboard verileri yüklenirken bir hata oluştu",
        ),
      );
      setUserCount(0);
      setCandidateCount(0);
      setExamCount(0);
      setQuestionCount(0);
      setEvaluationCount(0);
      setMeetingCount(0);
      setApplicationCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={fetchData} />;
  }

  return (
    <div className="w-full px-4 py-8 sm:px-8">
      <main className="mx-auto flex max-w-7xl flex-1 flex-col">
        <section className="relative mb-8 overflow-hidden rounded-[2rem] bg-gradient-to-r from-violet-800 via-indigo-700 to-teal-600 p-8 text-white shadow-xl shadow-violet-100 sm:p-10">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 right-40 h-52 w-52 rounded-full bg-teal-300/15" />
          <div className="relative max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.28em] text-violet-100">TalentFlow Dashboard</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">İşe alım sürecini tek bakışta yönetin.</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-indigo-100 sm:text-lg">Başvurulardan değerlendirmelere kadar tüm aday yolculuğunu izleyin ve ekip aksiyonlarını hızlandırın.</p>
          </div>
        </section>

        <section className="mb-8 grid gap-4 md:grid-cols-3">
          {[
            { label: "Aktif Aday Havuzu", value: candidateCount, detail: `${applicationCount} başvuru kaydı`, tone: "from-violet-600 to-indigo-600" },
            { label: "Değerlendirme Akışı", value: evaluationCount, detail: `${examCount} sınav tanımlı`, tone: "from-indigo-600 to-blue-600" },
            { label: "Görüşme Planı", value: meetingCount, detail: `${userCount} ekip üyesi`, tone: "from-teal-600 to-emerald-600" },
          ].map((item) => (
            <div key={item.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className={`mb-4 h-1.5 rounded-full bg-gradient-to-r ${item.tone}`} />
              <p className="text-sm font-semibold text-slate-500">{item.label}</p>
              <div className="mt-2 flex items-end justify-between">
                <span className="text-3xl font-black text-slate-900">{item.value}</span>
                <span className="text-xs font-medium text-slate-400">{item.detail}</span>
              </div>
            </div>
          ))}
        </section>

        <div className="mb-5">
          <h2 className="text-2xl font-black text-slate-900">Çalışma alanları</h2>
          <p className="mt-1 text-slate-500">Yönetmek istediğiniz modülü seçin.</p>
        </div>
        <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <HomepageCard
            icon="users"
            count={userCount}
            label="Personel Yönetimi"
            description="Personel ekleme, düzenleme, silme ve not ekleme işlemleri"
            statLabel="Toplam Personel"
            href="/admin/personnel"
          />
          <HomepageCard
            icon="candidates"
            count={candidateCount}
            label="Aday Yönetimi"
            description="Aday ekleme, düzenleme, silme ve not ekleme işlemleri"
            statLabel="Toplam Aday"
            href="/admin/candidate"
          />
          <HomepageCard
            icon="exam"
            count={examCount}
            label="Sınav Yönetimi"
            description="Sınav oluşturma, düzenleme ve adaya atama işlemleri"
            statLabel="Toplam Sınav"
            href="/admin/exams"
          />
          <HomepageCard
            icon="question"
            count={questionCount}
            label="Soru Havuzu"
            description="Soru ekleme, düzenleme ve havuz yönetimi"
            statLabel="Soru Havuzu"
            href="/admin/question-pool"
          />
          <HomepageCard
            icon="evaluation"
            count={evaluationCount}
            label="Değerlendirme Yönetimi"
            description="Aday ve personel değerlendirme işlemleri"
            statLabel="Değerlendirme"
            href="/admin/evaluation"
          />
          <HomepageCard
            icon="meeting"
            count={meetingCount}
            label="Toplantı Yönetimi"
            description="Toplantı oluşturma, düzenleme ve katılımcı yönetimi"
            statLabel="Toplam Toplantı"
            href="/admin/meetings"
          />
          <HomepageCard
            icon="application"
            count={applicationCount}
            label="Başvuru Yönetimi"
            description="Başvuru oluşturma, düzenleme ve yönetimi"
            statLabel="Toplam Başvuru"
            href="/admin/applications"
          />
        </div>
      </main>
    </div>
  );
}
