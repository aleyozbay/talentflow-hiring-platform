"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import PersonnelService from "@/services/base/PersonnelService";
import { useToast } from "@/components/ui/toast/Toast";
import CrudDetails from "@/components/crud/CrudDetails";

type EvaluationResult = {
  evaluationId: number | string;
  candidateFirstName?: string;
  candidateLastName?: string;
  evaluationTitle?: string;
  evaluationGroupName?: string;
  evaluationQuestion?: string;
  candidateAnswer?: string;
  result?: number | string;
  maxScore?: number | string;
  note?: string;
};

type EvaluationResultDetailProps = {
  role?: "admin" | "supervisor";
};

export default function EvaluationResultDetail({
  role = "supervisor",
}: EvaluationResultDetailProps) {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string);
  const { showToast } = useToast();

  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!id) return;

    const fetchEvaluation = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await PersonnelService.getEvaluationResultDetail(id);

        if (res.success && res.data) {
          setEvaluation(res.data as EvaluationResult);
        } else {
          throw new Error(res.message || "Değerlendirme detayı alınamadı");
        }
      } catch (err: any) {
        console.error("Değerlendirme hatası:", err);
        setError(err.message || "Değerlendirme yüklenemedi");
        showToast("Değerlendirme yüklenirken hata oluştu!", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluation();
  }, [id, showToast]);

  const renderContent = () => {
    if (!evaluation) return null;

    return (
      <div className="flex flex-col lg:flex-row gap-8 text-gray-700 text-sm items-stretch">
        <div className="flex-1 flex flex-col gap-4 h-full">
          <h2 className="text-lg font-semibold text-blue-700">Soru</h2>

          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-500">Başlık</p>
              <p className="text-base font-medium text-gray-900">
                {evaluation.evaluationTitle || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Soru Metni</p>
              <p className="text-base text-gray-900 leading-relaxed">
                {evaluation.evaluationQuestion || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Grup</p>
              <p className="text-base text-gray-900">
                {evaluation.evaluationGroupName || "-"}
              </p>
            </div>
          </div>
        </div>

        <div className="hidden lg:block w-px bg-gray-200 self-stretch" />

        <div className="flex-1 flex flex-col gap-4 text-sm h-full">
          <h2 className="text-lg font-semibold text-blue-700">
            Değerlendirme Bilgileri
          </h2>

          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-500">
                Değerlendirilen Aday
              </p>
              <p className="text-base font-medium text-gray-900">
                {evaluation.candidateFirstName} {evaluation.candidateLastName}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">
                Adayın Cevabı
              </p>
              <p className="text-base text-gray-900 leading-relaxed">
                {evaluation.candidateAnswer || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Not</p>
              <p className="text-base text-gray-900 leading-relaxed">
                {evaluation.note || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Puan</p>
              <p className="text-base text-gray-900">
                {evaluation.result}/{evaluation.maxScore}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <CrudDetails
      title="Değerlendirme Detayları"
      showBack
      onBackClick={() => router.back()}
      loading={loading}
      loadingText="Yükleniyor..."
      errorMessage={!loading && error ? error : undefined}
      onRetry={() => router.refresh()}
      isEmpty={!loading && !error && !evaluation}
      emptyMessage="Değerlendirme bulunamadı."
      card={{ title: "Detay İçerik", bodyClassName: "p-6" }}
      className="flex-1 flex flex-col text-sm px-4 py-6"
    >
      {renderContent()}
    </CrudDetails>
  );
}
