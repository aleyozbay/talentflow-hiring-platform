"use client";
import React, { useEffect, useState } from "react";
import HomepageCard from "@/components/homepagecard/HomepageCard";
import { USE_MOCK_USERS } from "@/constants/ApiFields";
import {
  adminPanelMeetings,
  candidatePanelApplications,
  sharedEvaluations,
  adminPanelExams,
  DummyData,
} from "@/constants/DummyData";
import PersonnelService from "@/services/base/PersonnelService";
import { LoadingState, ErrorState } from "@/components/ui/StateComponents";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

export default function SupervisorPage() {
  const [candidateCount, setCandidateCount] = useState<number | null>(null);
  const [meetingCount, setMeetingCount] = useState<number | null>(null);
  const [evaluationCount, setEvaluationCount] = useState<number | null>(null);
  const [examCount, setExamCount] = useState<number | null>(null);
  const [questionCount, setQuestionCount] = useState<number | null>(null);
  const [panelTitle, setPanelTitle] = useState("Supervisor Paneli");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const userRole = localStorage.getItem("userRole");
    setPanelTitle(
      userRole === "personel" ? "Personel Paneli" : "Supervisor Paneli",
    );

    if (USE_MOCK_USERS) {
      setCandidateCount(candidatePanelApplications.length);
      setMeetingCount(adminPanelMeetings.length);
      setEvaluationCount(sharedEvaluations.length);
      setExamCount(adminPanelExams.length);
      setQuestionCount(DummyData.questionPoolPage.length);
    } else {
      const personnelId = localStorage.getItem("userId");

      if (!personnelId) {
        setError("Kullanıcı kimliği bulunamadı.");
        setCandidateCount(0);
        setExamCount(0);
        setQuestionCount(0);
        setEvaluationCount(0);
        setMeetingCount(0);
        return;
      }

      PersonnelService.getMenuItemCounts(personnelId)
        .then((response) => {
          if (response.success && response.data) {
            setCandidateCount(response.data.candidateCount || 0);
            setExamCount(response.data.examCount || 0);
            setQuestionCount(response.data.questionCount || 0);
            setEvaluationCount(response.data.evaluationCount || 0);
            setMeetingCount(response.data.meetingCount || 0);
          }
        })
        .catch((err) => {
          console.error("Dashboard data error:", err);
          setError(formatErrorMessage(err));
          setCandidateCount(0);
          setExamCount(0);
          setQuestionCount(0);
          setEvaluationCount(0);
          setMeetingCount(0);
        });
    }
  }, []);

  if (
    candidateCount === null ||
    meetingCount === null ||
    evaluationCount === null ||
    examCount === null ||
    questionCount === null
  ) {
    return <LoadingState message="Dashboard yükleniyor..." />;
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-gray-100 items-center justify-center">
        <ErrorState error={error} />
      </div>
    );
  }

  return (
    <div className="w-full px-2">
      <main className="flex-1 flex flex-col items-center pt-8">
        <h1 className="text-4xl font-bold mb-2 text-center">{panelTitle}</h1>
        <p className="text-lg text-gray-700 mb-6 text-center">
          Hoş geldiniz! Aşağıdaki modüllerden birini seçerek işleminizi
          gerçekleştirebilirsiniz.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl justify-center items-stretch">
          <HomepageCard
            icon="users"
            count={candidateCount}
            label="Aday Yönetimi"
            description="Sorumlu olduğunuz adayları görüntüleyin ve yönetin."
            statLabel="Toplam Aday"
            href="/supervisor/candidate"
          />
          <HomepageCard
            icon="exam"
            count={examCount}
            label="Sınav Yönetimi"
            description="Sınav oluşturma, düzenleme ve adaya atama işlemleri"
            statLabel="Toplam Sınav"
            href="/supervisor/exams"
          />
          <HomepageCard
            icon="question"
            count={questionCount}
            label="Soru Havuzu"
            description="Soru ekleme, düzenleme ve havuz yönetimi"
            statLabel="Soru Havuzu"
            href="/supervisor/question-pool"
          />
          <HomepageCard
            icon="evaluation"
            count={evaluationCount}
            label="Değerlendirme Yönetimi"
            description="Değerlendirme oluşturma, düzenleme ve yönetim işlemleri."
            statLabel="Toplam Değerlendirme"
            href="/supervisor/evaluation"
          />
          <HomepageCard
            icon="meeting"
            count={meetingCount}
            label="Toplantılarım"
            description="Toplantılarınızı görüntüleyin ve yönetin."
            statLabel="Toplam Toplantı"
            href="/supervisor/meetings"
          />
        </div>
      </main>
    </div>
  );
}
