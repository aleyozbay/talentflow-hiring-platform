"use client";

import { useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { useToast } from "@/components/ui/toast/Toast";
import { validateField } from "@/utils/validationUtils";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

interface NewExamFormProps {
  onSubmit: (formData: any) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
  error: string;
}

export default function NewExamForm({
  onSubmit,
  onCancel,
  loading,
  error,
}: NewExamFormProps) {
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    type: "",
    duration: 0,
    examDescription: "", // sınav açıklaması alanı
    created_at: new Date().toISOString(), // readonly alan
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Validate on change
    const fieldConfig: any = {
      name: { label: "Ad", required: true },
      type: { label: "Tür", required: true },
      duration: { label: "Süre", required: true },
    };

    if (fieldConfig[field]) {
      const errorMsg = validateField(value, fieldConfig[field]);
      setErrors((prev) => ({ ...prev, [field]: errorMsg }));
    }
  };

  const hasChanges = () => {
    return (
      formData.name ||
      formData.type ||
      formData.duration > 0 ||
      formData.examDescription
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isSubmitting || loading) return;

    const fieldConfig: any = {
      name: { label: "Ad", required: true },
      type: { label: "Tür", required: true },
      duration: { label: "Süre", required: true },
    };

    const newErrors: Record<string, string> = {};
    Object.keys(fieldConfig).forEach((key) => {
      const errorMsg = validateField((formData as any)[key], fieldConfig[key]);
      if (errorMsg) newErrors[key] = errorMsg;
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      showToast("Lütfen tüm zorunlu alanları doğru doldurun.", "error");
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
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Oluşturulma Tarihi (readonly) */}
        <div>
          <label
            htmlFor="created_at"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Oluşturulma Tarihi
          </label>
          <InputField
            type={InputType.TEXT}
            id="created_at"
            value={new Date(formData.created_at).toLocaleDateString()}
            onChange={() => {}}
            disabled
          />
        </div>

        {/* Ad */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Ad
          </label>
          <InputField
            type={InputType.TEXT}
            id="name"
            value={formData.name}
            onChange={(e) => updateFormData("name", e.target.value)}
            placeholder="Sınav adı..."
            required
            error={errors.name}
            disabled={isSubmitting || loading}
          />
        </div>

        {/* Tür */}
        <div>
          <label
            htmlFor="type"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Tür
          </label>
          <select
            id="type"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            className="block w-full rounded-md border border-gray-300 shadow-sm px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Seçiniz</option>
            <option value="TECHNICAL">Teknik Test</option>
            <option value="ENGLISH">İngilizce Testi</option>
            <option value="PERSONALITY">Kişilik Testi</option>
          </select>
          {errors.type && (
            <p className="text-red-500 text-xs mt-1">{errors.type}</p>
          )}
        </div>

        {/* Sınav Açıklaması */}
        <div>
          <label
            htmlFor="examDescription"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Sınav Açıklaması
          </label>
          <InputField
            type={InputType.TEXT}
            id="examDescription"
            value={formData.examDescription}
            onChange={(e) => updateFormData("examDescription", e.target.value)}
            placeholder="Sınav açıklaması..."
            required
            disabled={isSubmitting || loading}
          />
        </div>

        {/* Süre */}
        <div>
          <label
            htmlFor="duration"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Süre (dakika)
          </label>
          <InputField
            type={InputType.TEXT}
            inputType="number"
            id="duration"
            value={formData.duration === 0 ? "" : formData.duration}
            onChange={(e) =>
              updateFormData(
                "duration",
                e.target.value ? Number(e.target.value) : 0,
              )
            }
            placeholder="Sınav süresi..."
            required
            error={errors.duration}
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
