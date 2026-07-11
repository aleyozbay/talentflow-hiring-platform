"use client";
import { use } from "react";
import ClassicQuestionEditor from "@/components/evaluation/ClassicQuestionEditor";
import RatingQuestionEditor from "@/components/evaluation/RatingQuestionEditor";
import CrudHeaders from "@/components/crud/CrudHeaders";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/buttons/Button";
import Image from "next/image";
import { ICON_LEFT_ARROW } from "@/constants/ImageLocations";
import { USE_MOCK_EVALUATIONS } from "@/constants/ApiFields";
import BaseApiService from "@/services/base/BaseApiService";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { useToast } from "@/components/ui/toast/Toast";
import { LoadingState, ErrorState } from "@/components/ui/StateComponents";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

export default function EvaluationEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { showToast } = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  // Orijinal değerler (değişmez)
  const [originalData, setOriginalData] = useState({
    title: "",
    evaluationQuestion: "",
    expectedResult: "",
    description: "",
    maxScore: 0,
  });
  // Düzenleme için geçici değerler
  const [formData, setFormData] = useState({
    title: "",
    evaluationQuestion: "",
    expectedResult: "",
    description: "",
    maxScore: 0,
  });
  // Data loading
  useEffect(() => {
    async function fetchEvaluation() {
      setLoading(true);
      setFetchError(null);
      try {
        const api = new BaseApiService();
        const result = await api.getById("/evaluation-item/read", id);
        if (result && result.data) {
          const found = result.data as any;
          const data = {
            title: typeof found.title === "string" ? found.title : "",
            evaluationQuestion:
              typeof found.evaluationQuestion === "string"
                ? found.evaluationQuestion
                : "",
            expectedResult:
              typeof found.expectedResult === "string"
                ? found.expectedResult
                : "",
            description:
              typeof found.description === "string" ? found.description : "",
            maxScore: typeof found.maxScore === "number" ? found.maxScore : 0,
          };
          setOriginalData(data);
          setFormData(data);
        } else {
          setFetchError("Değerlendirme bulunamadı.");
        }
      } catch (err) {
        setFetchError(formatErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    fetchEvaluation();
  }, [id]);
  // Form değerlerini güncelleme
  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  // Değişiklik kontrolü
  const hasChanges = () => {
    return JSON.stringify(originalData) !== JSON.stringify(formData);
  };
  // Kaydetme
  const handleSave = async () => {
    if (!hasChanges()) {
      showToast("Herhangi bir değişiklik yapılmadı.", "info");
      return;
    }
    // Validation
    if (!formData.title.trim()) {
      showToast("Lütfen başlık girin.", "error");
      return;
    }
    if (!formData.evaluationQuestion.trim()) {
      showToast("Lütfen soru girin.", "error");
      return;
    }
    if (!formData.expectedResult.trim()) {
      showToast("Lütfen beklenen cevabı girin.", "error");
      return;
    }
    if (!formData.description.trim()) {
      showToast("Lütfen açıklama girin.", "error");
      return;
    }
    if (formData.maxScore <= 0 || !formData.maxScore.toString().trim()) {
      showToast("Geçerli bir max puan girin.", "error");
      return;
    }
    // Sadece API Çağrısı
    try {
      const api = new BaseApiService();
      const result = await api.update("/evaluation-item/update", "", formData);
      if (result.success) {
        showToast("Değerlendirme başarıyla kaydedildi.", "success");
        router.push(`/admin/evaluation/${id}`); // Detay sayfasına yönlendir
      } else {
        showToast("Değerlendirme kaydedilirken hata!", "error");
      }
    } catch (err: any) {
      console.error("Değerlendirme kaydedilirken hata:", err);
      showToast("Değerlendirme kaydedilirken hata!", "error");
    }
  };
  // İptal etme
  const handleCancel = async () => {
    if (hasChanges()) {
      confirmAlert({
        title: "İptal Onayı",
        message:
          "Kaydedilmemiş değişiklikler var. Çıkmak istediğinize emin misiniz?",
        buttons: [
          {
            label: "Evet",
            onClick: () => router.back(),
          },
          { label: "Hayır", onClick: () => {} },
        ],
      });
    } else {
      router.back();
    }
  };

  const refetchEvaluation = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const api = new BaseApiService();
      const result = await api.getById("/evaluation-item/read", id);
      if (result && result.data) {
        const found = result.data as any;
        const data = {
          title: typeof found.title === "string" ? found.title : "",
          evaluationQuestion:
            typeof found.evaluationQuestion === "string"
              ? found.evaluationQuestion
              : "",
          expectedResult:
            typeof found.expectedResult === "string"
              ? found.expectedResult
              : "",
          description:
            typeof found.description === "string" ? found.description : "",
          maxScore: typeof found.maxScore === "number" ? found.maxScore : 0,
        };
        setOriginalData(data);
        setFormData(data);
      } else {
        setFetchError("Değerlendirme bulunamadı.");
      }
    } catch (err) {
      setFetchError(formatErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Değerlendirme yükleniyor..." />;
  }

  if (fetchError) {
    return <ErrorState error={fetchError} onRetry={refetchEvaluation} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="flex flex-1">
        <main className="flex-1 p-8 overflow-y-auto">
          {/* Geri Butonu ve Başlık */}
          <div className="w-full max-w-5xl mx-auto px-6 pt-2">
            <div className="w-full max-w-5xl mx-auto px-6 pt-2">
              <CrudHeaders
                title="Değerlendirmeyi Düzenle"
                showBack
                onBackClick={handleCancel}
                className="mb-6"
              >
                {hasChanges() && (
                  <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full self-center">
                    Kaydedilmemiş değişiklikler
                  </span>
                )}
              </CrudHeaders>
            </div>
          </div>
          {/* Değerlendirme Detayı */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-100 rounded-4xl px-6 py-6 border-1 border-blue-500">
              <div className="space-y-4">
                {/* Alanlar: title, evaluationQuestion, description, maxScore */}
                <div className="space-y-4">
                  <div className="bg-white rounded-xl col-span-3 p-4 shadow-sm border border-gray-200 flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Başlık
                    </h3>
                    <InputField
                      type={InputType.TEXT}
                      id="evaluation-title"
                      value={formData.title}
                      onChange={(e) => updateFormData("title", e.target.value)}
                      className="w-full border-0 text-left font-semibold text-md text-black
                      outline-none focus:ring-1 focus:ring-gray-300 bg-gray-100 rounded-lg px-4 py-4
                      break-words whitespace-pre-wrap leading-relaxed resize-none overflow-hidden max-h-15"
                      placeholder="Başlık yazın..."
                    />
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-200 lg:col-span-2 flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Soru
                    </h3>
                    <InputField
                      type={InputType.TEXTAREA}
                      id="evaluation-question"
                      value={formData.evaluationQuestion}
                      onChange={(e) =>
                        updateFormData("evaluationQuestion", e.target.value)
                      }
                      className="w-full border-0 text-left text-sm text-black
                      outline-none focus:ring-1 focus:ring-gray-300 bg-gray-100 rounded-lg px-4 py-4
                      break-words whitespace-pre-wrap leading-relaxed resize-none overflow-hidden max-h-15"
                      placeholder="Soru yazın..."
                    />
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-200 lg:col-span-1 flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Grup
                    </h3>
                    <InputField
                      type={InputType.TEXTAREA}
                      id="evaluation-description"
                      value={formData.description}
                      onChange={(e) =>
                        updateFormData("description", e.target.value)
                      }
                      className="w-full border-0 text-left text-sm text-black
                      outline-none focus:ring-1 focus:ring-gray-300 bg-gray-100 rounded-lg px-4 py-4
                      break-words whitespace-pre-wrap leading-relaxed resize-none overflow-hidden max-h-15"
                      placeholder="Grup yazın..."
                    />
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-200 lg:col-span-2 flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Beklenen Cevap
                    </h3>
                    <InputField
                      type={InputType.TEXTAREA}
                      id="evaluation-expected-result"
                      value={formData.expectedResult}
                      onChange={(e) =>
                        updateFormData("expectedResult", e.target.value)
                      }
                      className="w-full border-0 text-left text-sm text-black
                      outline-none focus:ring-1 focus:ring-gray-300 bg-gray-100 rounded-lg px-4 py-4
                      break-words whitespace-pre-wrap leading-relaxed resize-none overflow-hidden max-h-15"
                      placeholder="Beklenen cevabı yazın..."
                    />
                  </div>
                  <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-200 flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      Max Puan
                    </h3>
                    <InputField
                      type={InputType.TEXT}
                      inputType="number"
                      id="evaluation-max-score"
                      value={formData.maxScore === 0 ? "" : formData.maxScore}
                      onChange={(e) => {
                        const value = e.target.value;
                        updateFormData(
                          "maxScore",
                          value === "" || isNaN(Number(value))
                            ? 0
                            : Number(value),
                        );
                      }}
                      className="w-full border-0 text-center font-semibold text-lg text-black
      outline-none focus:ring-1 focus:ring-gray-300 bg-gray-100 rounded-lg px-3 py-3
      break-words whitespace-pre-wrap leading-relaxed min-h-20"
                      placeholder="Max puanı yazın..."
                      min={0}
                      step={1}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-4 mt-8">
              <Button variant="danger" onClick={handleCancel}>
                İptal
              </Button>
              <Button
                variant="primary"
                onClick={handleSave}
                disabled={!hasChanges()}
              >
                Kaydet
              </Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
