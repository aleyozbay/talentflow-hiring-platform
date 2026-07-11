"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import QuestionPoolService from "@/services/base/QuestionPoolService";
import BaseApiService from "@/services/base/BaseApiService";
import QuestionPoolMultiForm from "@/components/question-pool/QuestionPoolMultiForm";
import CrudHeaders from "@/components/crud/CrudHeaders";
import { useToast } from "@/components/ui/toast/Toast";

interface QuestionNewTemplateProps {
  role: "admin" | "supervisor";
}

export default function QuestionNewTemplate({
  role,
}: QuestionNewTemplateProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const baseApi = new BaseApiService();

  const [loading, setLoading] = useState(false);
  const [groupOptions, setGroupOptions] = useState<
    { id: string; value: string; label: string }[]
  >([]);
  const [labelOptions, setLabelOptions] = useState<
    { id: string; value: string; label: string }[]
  >([]);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [groupRes, labelRes] = await Promise.all([
          baseApi.getAll("/question-group/readAll"),
          baseApi.getAll("/labels/readAll"),
        ]);

        if (groupRes.success && Array.isArray(groupRes.data)) {
          setGroupOptions(
            groupRes.data.map((g: any) => ({
              id: g.id.toString(),
              value: g.id.toString(),
              label: g.name,
            })),
          );
        }

        if (labelRes.success && Array.isArray(labelRes.data)) {
          setLabelOptions(
            labelRes.data.map((l: any) => ({
              id: l.id.toString(),
              value: l.id.toString(),
              label: l.name,
            })),
          );
        }
      } catch (_error) {
        showToast("Seçenekler yüklenirken hata oluştu.", "error");
      }
    };

    fetchOptions();
  }, [showToast]);

  const handleSubmit = async (formData: any) => {
    setLoading(true);
    try {
      const res = await QuestionPoolService.createQuestionWithAnswers(formData);
      if (res.success) {
        showToast("Soru başarıyla oluşturuldu.", "success");
        router.push(`/${role}/question-pool`);
      } else {
        showToast(res.message || "Soru oluşturulamadı.", "error");
      }
    } catch (_error) {
      showToast("Hata oluştu.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 p-8 overflow-y-auto">
      <div className="w-full max-w-5xl mx-auto px-6 pt-2">
        <CrudHeaders title="Yeni Soru Ekle" showBack={true} />
      </div>

      <div className="max-w-4xl mx-auto">
        <QuestionPoolMultiForm
          onSubmit={handleSubmit}
          onClose={() => router.push(`/${role}/question-pool`)}
          loading={loading}
          groupOptions={groupOptions}
          labelOptions={labelOptions}
        />
      </div>
    </main>
  );
}
