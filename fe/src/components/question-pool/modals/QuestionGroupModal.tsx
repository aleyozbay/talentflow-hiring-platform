"use client";
import React, { useState } from "react";
import ModalWrapper from "./ModalWrapper";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { confirmAlert } from "react-confirm-alert";

interface EvaluationGroup {
  id: number;
  name: string;
}

interface QuestionGroupModalProps {
  onClose: () => void;
  onAdd?: (newGroup: string) => void;
  onDeleteGroups?: (groupIds: number[]) => Promise<void>;
  preDeleteCheck?: (groupId: number) => Promise<boolean>;
  loading?: boolean;
  error?: string;
  title?: string;
  groups?: EvaluationGroup[];
  showGroupsList?: boolean;
}

const QuestionGroupModal = ({
  onClose,
  onAdd,
  onDeleteGroups,
  preDeleteCheck,
  loading,
  error,
  title,
  groups = [],
  showGroupsList = true,
}: QuestionGroupModalProps) => {
  const [groupName, setGroupName] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleSave = () => {
    if (!groupName.trim()) return;
    if (onAdd) {
      onAdd(groupName);
      setGroupName("");
    }
  };

  const handleDeleteGroup = async (groupId: number) => {
    try {
      const canDelete = preDeleteCheck ? await preDeleteCheck(groupId) : true;
      if (!canDelete) {
        setDeleteError("Bu grup silinemez.");
        return;
      }
    } catch (err) {}
    confirmAlert({
      title: "Silme Onayı",
      message: "Bu grubu silmek istediğinize emin misiniz?",
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            if (!onDeleteGroups) return;
            setIsDeleting(true);
            setDeleteError("");
            try {
              if (typeof preDeleteCheck === "function") {
                const ok = await preDeleteCheck(groupId);
                if (!ok) {
                  setIsDeleting(false);
                  return;
                }
              }
              await onDeleteGroups([groupId]);
            } catch (err: any) {
              setDeleteError("Gruplar silinirken bir hata oluştu.");
            } finally {
              setIsDeleting(false);
            }
          },
        },
        {
          label: "Hayır",
          onClick: () => {},
        },
      ],
    });
  };

  return (
    <ModalWrapper title={title || "Grup Yönetimi"} onClose={onClose}>
      {/* Add New Group Section */}
      <div className="mb-6 pb-6 border-b border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">
          Yeni Grup Ekle
        </h3>
        <InputField
          label="Grup Adı"
          placeholder="Grup adını giriniz"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          type={InputType.TEXT}
          id="groupName"
        />
        {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
        <button
          onClick={handleSave}
          className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded transition"
          disabled={loading || !groupName.trim()}
        >
          {loading ? "Kaydediliyor..." : "Grubu Ekle"}
        </button>
      </div>

      {/* Groups List Section */}
      {showGroupsList && groups.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800">
              Değerlendirme Grupları ({groups.length})
            </h3>
          </div>

          <div className="max-h-64 overflow-y-auto border border-gray-200 rounded">
            {groups.map((group) => (
              <div
                key={group.id}
                className="flex items-center p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
              >
                <div className="flex-1 text-sm text-gray-700">{group.name}</div>
                <button
                  onClick={() => handleDeleteGroup(group.id)}
                  className="text-xs text-red-600 hover:text-red-700 font-semibold"
                  disabled={isDeleting}
                >
                  Sil
                </button>
              </div>
            ))}
          </div>

          {deleteError && (
            <div className="text-red-600 text-sm mt-2">{deleteError}</div>
          )}
        </div>
      )}

      {/* Empty State */}
      {showGroupsList && groups.length === 0 && (
        <div className="py-6 text-center text-gray-500 text-sm">
          Henüz grup oluşturulmamış.
        </div>
      )}

      {/* Close Button */}
      <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end">
        {/* <button
          onClick={onClose}
          className="text-sm text-gray-600 hover:text-gray-800 font-medium px-4 py-2"
          disabled={loading || isDeleting}
        >
          Kapat
        </button> */}
      </div>
    </ModalWrapper>
  );
};

export default QuestionGroupModal;
