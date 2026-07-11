"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/buttons/Button";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { useToast } from "@/components/ui/toast/Toast";

// Panel bileşenini import et
import { Panel } from "@/components/tabs/Tabs";

// Exam types - mock data yerine sabit değerler
const examTypes = [
  { value: "TECHNICAL", label: "Teknik Test" },
  { value: "PERSONALITY", label: "Kişilik Testi" },
  { value: "ENGLISH", label: "İngilizce Testi" },
];

type ExamFormMode = "new" | "view" | "edit"; // Add "edit" mode

type ExamFormProps = {
  mode: ExamFormMode;
  initialData?: {
    name?: string;
    examDescription?: string; // ✅ description değil, examDescription
    type?: string;
    duration?: number | string;
    questions?: {
      id: string | number;
      text: string;
      options: { id: string | number; text: string }[];
      correctOptionId?: string | number | null;
    }[];
  };
  onSave: (data: {
    name: string;
    examDescription: string; // ✅ description değil, examDescription
    type: string;
    duration: number;
  }) => void;
  onDelete?: () => void;
  onCancel?: () => void;
  saveLabel?: string;
};

export default function ExamForm({
  mode,
  initialData,
  onSave,
  onDelete,
  onCancel,
  saveLabel = "Kaydet",
}: ExamFormProps) {
  const [editMode, setEditMode] = useState(mode === "new" || mode === "edit"); // Include "edit" mode
  const [name, setName] = useState(initialData?.name || "");
  const [examDescription, setExamDescription] = useState(
    initialData?.examDescription || "",
  );
  const [examType, setExamType] = useState(
    initialData?.type || examTypes[0]?.value || "",
  );
  const [durationMinutes, setDurationMinutes] = useState(
    initialData?.duration || 60,
  );
  const { showToast } = useToast();

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setExamDescription(initialData.examDescription || "");
      setExamType(initialData.type || examTypes[0]?.value || "");
      setDurationMinutes(initialData.duration || 60);
    }
  }, [initialData]);

  // Update editMode when mode prop changes
  useEffect(() => {
    setEditMode(mode === "new" || mode === "edit");
  }, [mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!durationMinutes || Number(durationMinutes) < 1) {
      showToast("Lütfen geçerli bir sınav süresi girin.", "error");
      return;
    }

    // ✅ DÜZELTME: examDescription kullan, description değil
    onSave({
      name,
      examDescription: examDescription, // ✅ description yerine examDescription
      type: examType,
      duration: Number(durationMinutes),
    });

    if (mode === "view") setEditMode(false);
  };

  const handleEdit = () => setEditMode(true);

  const handleCancel = () => {
    if (onCancel) onCancel();
    setEditMode(false);
    // Reset fields to initialData
    setName(initialData?.name || "");
    setExamDescription(initialData?.examDescription || "");
    setExamType(initialData?.type || examTypes[0]?.value || "");
    setDurationMinutes(initialData?.duration || 60);
  };

  // Determine what to show based on mode and editMode
  const isFieldsEditable = mode === "new" || mode === "edit" || editMode; // Include "edit" mode
  const showEditButton = mode === "view" && !editMode;
  const showSaveCancelButtons =
    mode === "new" || mode === "edit" || (mode === "view" && editMode); // Include "edit" mode
  const showDeleteButton =
    (mode === "view" || mode === "edit") && editMode && onDelete; // Include "edit" mode

  return (
    <>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Panel>
          <div className="grid grid-cols-2 gap-6">
            <div>
              {isFieldsEditable ? (
                <InputField
                  type={InputType.TEXT}
                  id="name"
                  label="Başlık"
                  value={name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setName(e.target.value)
                  }
                  required
                />
              ) : (
                <>
                  <p className="text-sm text-black-500 font-semibold mb-1">
                    Başlık:
                  </p>
                  <p className="font-medium">{name || "-"}</p>
                </>
              )}
            </div>
            <div>
              {isFieldsEditable ? (
                <InputField
                  type={InputType.SELECT}
                  id="examType"
                  label="Sınav Türü"
                  value={examType}
                  options={examTypes}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    setExamType(e.target.value)
                  }
                />
              ) : (
                <>
                  <p className="text-sm text-black-500 font-semibold mb-1">
                    Sınav Türü:
                  </p>
                  <p className="font-medium">
                    {examTypes.find((t) => t.value === examType)?.label || "-"}
                  </p>
                </>
              )}
            </div>
            <div className="col-span-2">
              {isFieldsEditable ? (
                <InputField
                  type={InputType.TEXTAREA}
                  id="examDescription"
                  label="Sınav Açıklaması"
                  value={examDescription}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setExamDescription(e.target.value)
                  }
                  rows={4}
                />
              ) : (
                <>
                  <p className="text-sm text-black-500 font-semibold mb-1">
                    Sınav Açıklaması:
                  </p>
                  <p className="font-medium whitespace-pre-wrap">
                    {examDescription || "-"}
                  </p>
                </>
              )}
            </div>
            <div>
              {isFieldsEditable ? (
                <InputField
                  type={InputType.TEXT}
                  id="duration"
                  label="Sınav Süresi (dakika)"
                  value={durationMinutes}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setDurationMinutes(Number(e.target.value))
                  }
                  min={1}
                />
              ) : (
                <>
                  <p className="text-sm text-black-500 font-semibold mb-1">
                    Sınav Süresi (dakika):
                  </p>
                  <p className="font-medium">{durationMinutes || "-"}</p>
                </>
              )}
            </div>
          </div>
        </Panel>
        <div className="flex justify-end mt-4 gap-2">
          {/* {showEditButton && (
            <Button variant="primary" type="button" onClick={handleEdit}>
              Düzenle
            </Button>
          )} */}
          {showSaveCancelButtons && (
            <>
              {onCancel &&
                (mode === "view" || mode === "edit") && ( // Include "edit" mode
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={handleCancel}
                  >
                    İptal
                  </Button>
                )}
              <Button variant="primary" type="submit">
                {saveLabel}
              </Button>
            </>
          )}
          {showDeleteButton && (
            <Button variant="danger" type="button" onClick={onDelete}>
              Sil
            </Button>
          )}
        </div>
      </form>
    </>
  );
}
