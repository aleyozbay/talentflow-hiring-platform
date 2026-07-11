"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { ICON_LEFT_ARROW } from "@/constants/ImageLocations";
import { Button } from "@/components/ui/buttons/Button";
import { mockEvaluations } from "@/constants/DummyData";
import { title } from "process";
import { USE_MOCK_EVALUATIONS } from "@/constants/ApiFields";
import BaseApiService from "@/services/base/BaseApiService";
import InputField, { InputType } from "@/components/ui/input/InputField";
import CrudHeaders from "@/components/crud/CrudHeaders";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
export default function NewEvaluationPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? 20 : 240;
  const [formData, setFormData] = useState({
    title: "",
    evaluationQuestion: "",
    expectedResult: "",
    description: "",
    maxScore: 0,
    evaluationGroupName: "",
  });
  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const hasChanges = () => {
    return (
      formData.title ||
      formData.evaluationQuestion ||
      formData.expectedResult ||
      formData.description ||
      formData.maxScore > 0 ||
      formData.evaluationGroupName
    );
  };
  const handleCancel = () => {
    if (hasChanges()) {
      confirmAlert({
        title: "İptal Onayı",
        message:
          "Kaydedilmemiş değişiklikler var. İptal etmek istediğinize emin misiniz?",
        buttons: [
          {
            label: "Evet",
            onClick: () => router.push("/admin/evaluation"),
          },
          { label: "Hayır", onClick: () => {} },
        ],
      });
    } else {
      router.push("/admin/evaluation");
    }
  };
  const handleSave = async () => {
    if (
      !formData.title ||
      !formData.evaluationQuestion ||
      !formData.expectedResult ||
      !formData.description ||
      formData.maxScore <= 0
    ) {
      showToast("Lütfen tüm alanları doldurun.");
      return;
    }
    if (!USE_MOCK_EVALUATIONS) {
      try {
        const api = new BaseApiService();
        const result = await api.create("/evaluation-item/create", formData);
        if (result.success) {
          showToast("Değerlendirme başarıyla kaydedildi.", "success");
          router.push("/admin/evaluation");
        } else {
          showToast(
            result.message || "Değerlendirme kaydedilirken bir hata oluştu.",
          );
        }
      } catch (err: any) {
        console.error("Değerlendirme kaydedilirken hata:", err);
        showToast(formatErrorMessage(err), "error");
      }
    } else {
      const newEvaluation = {
        id: mockEvaluations.length + 1,
        ...formData,
      };
      mockEvaluations.push(newEvaluation);
      showToast("Değerlendirme başarıyla kaydedildi.", "success");
      router.push("/admin/evaluation");
    }
  };
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="flex flex-1">
        <main className="flex-1 p-8 overflow-y-auto">
          {/* :white_check_mark: CrudHeaders bileşeni kullanılıyor */}
          <div className="w-full max-w-5xl mx-auto px-6 pt-2">
            <CrudHeaders
              title="Değerlendirme Ekle"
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
          {/* Değerlendirme Detayı */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-100 rounded-4xl px-6 py-6 border-1 border-blue-500">
              <div className="space-y-4">
                {/* Tüm table config alanları: title, evaluationQuestion, description, maxScore */}
                <div className="grid grid-cols-3 gap-4 ">
                  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 lg:col-span-3 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                      Başlık
                    </h3>
                    <InputField
                      type={InputType.TEXT}
                      id="evaluation-title"
                      value={formData.title}
                      onChange={(e) => updateFormData("title", e.target.value)}
                      className="w-full border-0 text-left font-semibold text-md text-black
                outline-none focus:ring-1 focus:ring-gray-300 bg-gray-100 rounded-lg px-4 py-4
                break-words whitespace-pre-wrap leading-relaxed resize-none overflow-hidden       "
                      placeholder="Başlık yazın..."
                    />
                  </div>
                  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 lg:col-span-2 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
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
                  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 lg:col-span-1 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
                      Grup
                    </h3>
                    <InputField
                      type={InputType.TEXTAREA}
                      id="evaluation-description"
                      value={formData.evaluationGroupName}
                      onChange={(e) =>
                        updateFormData("evaluationGroupName", e.target.value)
                      }
                      className="w-full border-0 text-left text-sm text-black
                outline-none focus:ring-1 focus:ring-gray-300 bg-gray-100 rounded-lg px-4 py-4
                break-words whitespace-pre-wrap leading-relaxed resize-none overflow-hidden max-h-15"
                      placeholder="Grup yazın..."
                    />
                  </div>
                  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 lg:col-span-2 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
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
                  <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">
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
