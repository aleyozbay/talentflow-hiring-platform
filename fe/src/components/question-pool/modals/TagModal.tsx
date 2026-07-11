"use client";

import React, { useState } from "react";
import ModalWrapper from "./ModalWrapper";
import InputField, { InputType } from "@/components/ui/input/InputField";

interface TagModalProps {
  onClose: () => void;
  tags: { id: number; name: string }[];
  onAdd?: (newTag: string) => void;
  loading?: boolean;
  error?: string;
  title?: string;
}

const TagModal = ({
  onClose,
  tags,
  onAdd,
  loading,
  error,
  title = "Etiket Ekle",
}: TagModalProps) => {
  const [tagName, setTagName] = useState("");

  const handleSave = () => {
    const trimmed = tagName.trim();
    if (!trimmed) return;
    if (onAdd) {
      onAdd(trimmed);
    }
    setTagName("");
  };

  // Title'a göre label ve placeholder belirleme
  const isEvaluationGroup = title
    ?.toLowerCase()
    .includes("değerlendirme grubu");
  const isQuestionGroup = title?.toLowerCase().includes("soru grubu");
  const isApplicationType = title?.toLowerCase().includes("başvuru türü");

  let inputLabel = "Etiket Adı";
  let inputPlaceholder = "Etiket Adı Giriniz!";

  if (isEvaluationGroup) {
    inputLabel = "Grup Adı";
    inputPlaceholder = "Grup adını giriniz";
  } else if (isQuestionGroup) {
    inputLabel = "Grup Adı";
    inputPlaceholder = "Grup adını giriniz";
  } else if (isApplicationType) {
    inputLabel = "Başvuru Türü";
    inputPlaceholder = "Başvuru Türü Giriniz!";
  }

  return (
    <ModalWrapper title={title} onClose={onClose}>
      <InputField
        label={inputLabel}
        placeholder={inputPlaceholder}
        value={tagName}
        onChange={(e) => setTagName(e.target.value)}
        type={InputType.TEXT}
        id="tag-name"
      />

      {error && (
        <div className="mt-2 text-sm text-red-600 bg-red-100 px-3 py-2 rounded">
          {error}
        </div>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <button
          onClick={onClose}
          className="text-sm text-gray-600 hover:underline"
          disabled={loading}
        >
          Vazgeç
        </button>
        <button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded disabled:opacity-50"
          disabled={loading}
        >
          {loading ? "Kaydediliyor..." : "Kaydet"}
        </button>
      </div>
    </ModalWrapper>
  );
};

export default TagModal;
