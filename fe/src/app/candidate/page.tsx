"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HomepageCard from "@/components/homepagecard/HomepageCard";
import {
  USE_MOCK_USERS,
  CANDIDATE_MENU_ITEM_COUNTS_API,
} from "@/constants/ApiFields";
import {
  adminPanelExams,
  adminPanelMeetings2,
  candidatePanelForms,
} from "@/constants/DummyData";
import { LoadingState, ErrorState } from "@/components/ui/StateComponents";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { AuthError } from "@/types/ApiErrors";
import { logout } from "@/services/Auth";
import BaseApiService from "@/services/base/BaseApiService";

export default function CandidatePage() {
  const router = useRouter();
  const [examCount, setExamCount] = useState<number | null>(null);
  const [meetingCount, setMeetingCount] = useState<number | null>(null);
  const [formCount, setFormCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCounts = async () => {
      const candidateId = localStorage.getItem("userId");

      if (!candidateId) {
        setError("Kullanıcı kimliği bulunamadı.");
        setExamCount(0);
        setMeetingCount(0);
        setFormCount(0);
        return;
      }

      if (USE_MOCK_USERS) {
        setExamCount((adminPanelExams as any[]).length);
        setMeetingCount(adminPanelMeetings2.length);
        setFormCount(candidatePanelForms.length);
        return;
      }

      try {
        // BaseApiService ile API çağrısı - otomatik token refresh destekli
        const baseApi = new BaseApiService();
        const response = await baseApi.getById<any>(
          "/candidate/getMenuItemCounts",
          candidateId,
        );

        const data = response.data;
        setExamCount(data.examCount || 0);
        setMeetingCount(data.meetingCount || 0);
        setFormCount(0); // Backend'te form count yok, 0 olarak ayarla
      } catch (err) {
        console.error("Dashboard data error:", err);
        if (err instanceof AuthError) {
          logout(router);
          return;
        }
        setError(formatErrorMessage(err));
        // Hata durumunda tüm count'ları 0 yap
        setExamCount(0);
        setMeetingCount(0);
        setFormCount(0);
      }
    };

    loadCounts();
  }, [router]);

  if (examCount === null || meetingCount === null || formCount === null) {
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
    <div className="w-full px-4">
      <main className="flex-1 flex flex-col items-center pt-8">
        <h1 className="text-4xl font-bold mb-2 text-center">Aday Paneli</h1>
        <p className="text-lg text-gray-700 mb-6 text-center">
          Hoş geldiniz! Aşağıdaki modüllerden birini seçerek işleminizi
          gerçekleştirebilirsiniz
        </p>

        <div className="flex flex-wrap justify-center gap-4 w-full max-w-7xl">
          <HomepageCard
            icon="exam"
            count={examCount}
            label="Sınavlarım"
            description="Size atanan sınavları görüntüleyebilir ve çözebilirsiniz."
            statLabel="Toplam Sınav"
            href="/candidate/exams"
          />
          <HomepageCard
            icon="meeting"
            count={meetingCount}
            label="Toplantılarım"
            description="Katılmanız gereken toplantıları ve detaylarını buradan takip edebilirsiniz."
            statLabel="Toplam Toplantı"
            href="/candidate/meetings"
          />
        </div>
      </main>
    </div>
  );
}
