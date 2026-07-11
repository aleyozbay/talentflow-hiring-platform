"use client";
import { useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { useToast } from "@/components/ui/toast/Toast";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
interface NewEvaluationFormProps {
  onSubmit: (formData: any) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
  error: string;
  groups: any[]; // Ana component'ten gelen gruplar
  loadingGroups: boolean; // Ana component'ten gelen loading state'i
}
export default function NewEvaluationForm({
  onSubmit,
  onCancel,
  loading,
  error,
  groups,
  loadingGroups,
}: NewEvaluationFormProps) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    title: "",
    evaluationQuestion: "",
    expectedResult: "",
    description: "",
    maxScore: 0,
    evaluationGroupId: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      formData.evaluationGroupId
    );
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSubmitting || loading) {
      return;
    }
    if (
      !formData.title ||
      !formData.evaluationQuestion ||
      !formData.expectedResult ||
      !formData.evaluationGroupId ||
      formData.maxScore <= 0
    ) {
      showToast("Lütfen tüm zorunlu alanları doldurun.", "error");
      return;
    }
    try {
      setIsSubmitting(true);
      await onSubmit(formData);
    } catch (error) {
      console.error("Submit error:", error);
    } finally {
      setIsSubmitting(false);
    }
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
            onClick: () => onCancel(),
          },
          { label: "Hayır", onClick: () => {} },
        ],
      });
    } else {
      onCancel();
    }
  };
  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Grup Seçimi */}
        <div>
          <label
            htmlFor="evaluationGroupId"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Değerlendirme Grubu
          </label>
          {loadingGroups ? (
            <div className="text-sm text-gray-500">Gruplar yükleniyor...</div>
          ) : (
            <select
              id="evaluationGroupId"
              value={formData.evaluationGroupId}
              onChange={(e) =>
                updateFormData("evaluationGroupId", Number(e.target.value))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={isSubmitting || loading}
            >
              <option value="">Grup seçin...</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          )}
        </div>
        {/* Başlık */}
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Başlık
          </label>
          <InputField
            type={InputType.TEXT}
            id="title"
            value={formData.title}
            onChange={(e) => updateFormData("title", e.target.value)}
            placeholder="Değerlendirme başlığı..."
            className="w-full"
            required
            disabled={isSubmitting || loading}
          />
        </div>
        {/* Soru */}
        <div>
          <label
            htmlFor="evaluationQuestion"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Değerlendirme Sorusu
          </label>
          <InputField
            type={InputType.TEXTAREA}
            id="evaluationQuestion"
            value={formData.evaluationQuestion}
            onChange={(e) =>
              updateFormData("evaluationQuestion", e.target.value)
            }
            placeholder="Değerlendirme sorusu..."
            className="w-full min-h-[100px]"
            required
            disabled={isSubmitting || loading}
          />
        </div>
        {/* Beklenen Cevap */}
        <div>
          <label
            htmlFor="expectedResult"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Beklenen Cevap
          </label>
          <InputField
            type={InputType.TEXTAREA}
            id="expectedResult"
            value={formData.expectedResult}
            onChange={(e) => updateFormData("expectedResult", e.target.value)}
            placeholder="Beklenen cevap..."
            className="w-full min-h-[100px]"
            required
            disabled={isSubmitting || loading}
          />
        </div>
        {/* Max Puan */}
        <div>
          <label
            htmlFor="maxScore"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Maksimum Puan
          </label>
          <InputField
            type={InputType.TEXT}
            inputType="number"
            id="maxScore"
            value={formData.maxScore === 0 ? "" : formData.maxScore}
            onChange={(e) => {
              const value = e.target.value;
              updateFormData(
                "maxScore",
                value === "" || isNaN(Number(value)) ? 0 : Number(value),
              );
            }}
            placeholder="Maksimum puan..."
            className="w-full"
            min={1}
            step={1}
            required
            disabled={isSubmitting || loading}
          />
        </div>
        {/* Butonlar */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button
            type="button"
            variant="secondary"
            onClick={handleCancel}
            disabled={isSubmitting || loading}
          >
            İptal
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting || loading || !hasChanges()}
          >
            {isSubmitting || loading ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </div>
      </form>
    </div>
  );
}
