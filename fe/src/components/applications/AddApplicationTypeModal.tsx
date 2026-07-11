"use client";

import React, { useState } from "react";
import ModalWrapper from "@/components/question-pool/modals/ModalWrapper";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { Button } from "@/components/ui/buttons/Button";
import { useToast } from "@/components/ui/toast/Toast";
import ApplicationService, {
  ApplicationType,
} from "@/services/base/ApplicationService";

interface AddApplicationTypeModalProps {
  onClose: () => void;
  onAdd?: (newType: string) => void;
  initialLoading?: boolean;
  error?: string;
}

const AddApplicationTypeModal = ({
  onClose,
  onAdd,
  initialLoading = false,
  error,
}: AddApplicationTypeModalProps) => {
  const [typeName, setTypeName] = useState("");

  const handleSave = async () => {
    if (!typeName.trim()) return;
    if (onAdd) {
      onAdd(typeName);
    }
    setTypeName("");
  };

  return (
    <ModalWrapper title="Başvuru Türü Ekle" onClose={onClose}>
      <div className="p-4 space-y-4">
        <InputField
          label="Başvuru Türü"
          placeholder="Başvuru Türü Giriniz!"
          value={typeName}
          onChange={(e) => setTypeName(e.target.value)}
          type={InputType.TEXT}
          id="application-type-input"
          disabled={initialLoading}
        />
        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="text-sm text-gray-600 hover:underline"
            disabled={initialLoading}
          >
            Vazgeç
          </button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={initialLoading || !typeName.trim()}
          >
            {initialLoading ? "Kaydediliyor..." : "Kaydet"}
          </Button>
        </div>
      </div>
    </ModalWrapper>
  );
};

export default AddApplicationTypeModal;
