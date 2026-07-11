"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import BaseApiService from "@/services/base/BaseApiService";
import ExamService from "@/services/base/ExamService";
import type { Exam } from "@/services/base/ExamService";
import CrudDetails from "@/components/crud/CrudDetails";
import AssignedQuestionsSection from "@/components/exam/AssignedQuestionsSection";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

interface AssignQuestionsTemplateProps {
  role: "admin" | "supervisor";
}

export default function AssignQuestionsTemplate({
  role,
}: AssignQuestionsTemplateProps) {
  const router = useRouter();
  const params = useParams();
  const id = (Array.isArray(params.id) ? params.id[0] : params.id) as string;
  const { showToast } = useToast();

  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [isValidForSaving, setIsValidForSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const loadExamAndOptions = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch exam
        const response = await ExamService.getExamById(id);

        if (response.success && response.data) {
          const cleanExam: Exam = {
            ...response.data,
            name: response.data.name || response.data.title || `Exam ${id}`,
            title: response.data.title || response.data.name || `Exam ${id}`,
            examDescription: response.data.examDescription || "",
            type: response.data.type || "TECHNICAL",
            assignedQuestions: response.data.assignedQuestions || [],
            questions: response.data.questions || [],
          };
          setExam(cleanExam);
        } else {
          setError(response.message || "Sınav verisi alınamadı");
          setExam(null);
        }
      } catch (err) {
        setError(formatErrorMessage(err, "Bağlantı hatası oluştu"));
        setExam(null);
      } finally {
        setLoading(false);
      }
    };

    loadExamAndOptions();
  }, [id]);

  const handleQuestionsChange = (questions: unknown[]) => {
    setExam((prev: Exam | null) =>
      prev
        ? {
            ...prev,
            questions: questions,
          }
        : null,
    );
  };

  const handleValidationChange = (isValid: boolean) => {
    setIsValidForSaving(isValid);
  };

  const handleSave = async () => {
    if (!exam) return;
    showToast("Sorular başarıyla atandı!", "success");
    router.push(`/${role}/exams/`);
  };

  const handleBackClick = () => {
    router.push(`/${role}/exams`);
  };

  if (loading) {
    return (
      <main className="flex-1 p-8 overflow-y-auto bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Yükleniyor...</div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !exam) {
    return (
      <CrudDetails
        title="Sınav Bulunamadı"
        showBack={true}
        onBackClick={handleBackClick}
        errorMessage={error || "Belirtilen sınav bulunamadı."}
      >
        <div className="mt-4 text-center">
          <div className="text-sm text-gray-500 mb-4">Sınav ID: {id}</div>
          <button
            onClick={() => router.push(`/${role}/exams`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sınavlar Listesine Dön
          </button>
        </div>
      </CrudDetails>
    );
  }

  return (
    <CrudDetails
      title={`${exam.name || exam.title} - Soru Atama`}
      showBack={true}
      onBackClick={handleBackClick}
      loading={loading}
      card={{
        title: "Sınav Bilgileri ve Soru Atama",
        bodyClassName: "p-6",
      }}
      editState={{
        mode: "edit",
        editButtons: [
          {
            label: "Soru Ekleme İşlemini Sonlandır",
            variant: "primary",
            onClick: handleSave,
          },
        ],
      }}
    >
      {/* Exam Info Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-4 mb-4 shadow-md">
        <div className="flex items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Sınav Bilgileri
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col">
            <span className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">
              Sınav Adı
            </span>
            <span className="text-gray-900 font-medium text-lg">
              {exam.name || exam.title}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">
              Tür
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 w-fit">
              {exam.type || "-"}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">
              Süre
            </span>
            <span className="text-gray-900 font-medium text-lg">
              <span className="text-2xl">{exam.duration || 60}</span>
              <span className="text-sm text-gray-600 ml-1">dakika</span>
            </span>
          </div>
        </div>
      </div>

      {/* Questions Assignment Section */}
      <div className="border border-blue-800 rounded-2xl bg-white shadow-sm p-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">
          Atanmış Sorular
        </h3>
        <AssignedQuestionsSection
          examId={exam?.id}
          questions={exam?.questions || []}
          onQuestionsChange={handleQuestionsChange}
          onValidationChange={handleValidationChange}
          mode="edit"
        />
        <div className="text-xs text-gray-500 mt-4">
          (Sınav 100 puan olmasa da kaydedebilirsiniz)
        </div>
      </div>
    </CrudDetails>
  );
}
