import React, { useState } from "react";
import AssignedQuestionsSection from "@/components/exam/AssignedQuestionsSection";
import { useToast } from "@/components/ui/toast/Toast";

type AdminPanelExamTabsProps = {
  editExam: any;
  handleSave: (data: any) => void;
  handleDelete: () => void;
  handleCancel: () => void;
  onExamChange?: (exam: any) => void;
  onEdit?: () => void;
  mode?: "new" | "view" | "edit"; // Add "edit" mode
  isExamAssigned?: boolean | null;
};

const AdminPanelExamTabs: React.FC<AdminPanelExamTabsProps> = ({
  editExam,
  handleSave,
  handleDelete,
  handleCancel,
  onExamChange,
  onEdit,
  mode = "view",
  isExamAssigned = null,
}) => {
  const examTypes = [
    { value: "TECHNICAL", label: "Teknik Test" },
    { value: "PERSONALITY", label: "Kişilik Testi" },
    { value: "ENGLISH", label: "İngilizce Testi" },
  ];

  const [activeTab, setActiveTab] = useState("exam");
  const [isValidForSaving, setIsValidForSaving] = useState(false);
  const [examDraft, setExamDraft] = useState({
    name: editExam?.name || "",
    examDescription: editExam?.examDescription || "",
    type: editExam?.type || examTypes[0].value,
    duration: editExam?.duration || 60,
  });
  const { showToast } = useToast();

  React.useEffect(() => {
    setExamDraft({
      name: editExam?.name || "",
      examDescription: editExam?.examDescription || "",
      type: editExam?.type || examTypes[0].value,
      duration: editExam?.duration || 60,
    });
  }, [editExam]);

  // Determine if questions section should be editable
  // If exam is assigned to a candidate, always show view mode
  const questionsMode =
    isExamAssigned === true
      ? "view"
      : mode === "new" || mode === "edit"
        ? "edit"
        : "view";

  const handleExamSave = () => {
    const updatedExam = {
      ...editExam,
      name: examDraft.name,
      examDescription: examDraft.examDescription,
      type: examDraft.type,
      duration: examDraft.duration,
      questions: editExam?.questions || editExam?.assignedQuestions || [],
      assignedQuestions:
        editExam?.assignedQuestions || editExam?.questions || [],
    };

    onExamChange?.(updatedExam);
    handleSave(updatedExam);
  };

  const handleQuestionsChange = (questions: any[]) => {
    if (onExamChange) {
      onExamChange({
        ...editExam,
        questions: questions,
        assignedQuestions: questions, //Her iki alanı da güncelle
      });
    }
  };
  const handleValidationChange = (isValid: boolean) => {
    setIsValidForSaving(isValid);
  };

  const tabs = [
    {
      key: "exam",
      label: "Sınav Bilgileri",
      content: (
        <div className="flex flex-col gap-6">
          <div className="space-y-4">
            {/* İlk satır: Başlık - 2 sütun */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-900">
                Başlık:
              </label>
              {mode !== "edit" && mode !== "new" ? (
                <input
                  disabled
                  value={examDraft.name || "-"}
                  className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                />
              ) : (
                <input
                  value={examDraft.name}
                  onChange={(e) => {
                    const newName = e.target.value;
                    setExamDraft((prev) => ({ ...prev, name: newName }));
                    onExamChange?.({
                      ...editExam,
                      name: newName,
                      examDescription: examDraft.examDescription,
                      type: examDraft.type,
                      duration: examDraft.duration,
                    });
                  }}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
                  placeholder="Başlık girin"
                />
              )}
            </div>

            {/* İkinci satır: Sınav Türü ve Sınav Süresi yan yana */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-900">
                  Sınav Türü:
                </label>
                {mode !== "edit" && mode !== "new" ? (
                  <input
                    disabled
                    value={
                      examTypes.find((t) => t.value === examDraft.type)
                        ?.label ||
                      examDraft.type ||
                      "-"
                    }
                    className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                  />
                ) : (
                  <select
                    value={examDraft.type}
                    onChange={(e) => {
                      const newType = e.target.value;
                      setExamDraft((prev) => ({
                        ...prev,
                        type: newType,
                      }));
                      onExamChange?.({
                        ...editExam,
                        name: examDraft.name,
                        examDescription: examDraft.examDescription,
                        type: newType,
                        duration: examDraft.duration,
                      });
                    }}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
                  >
                    {examTypes.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-900">
                  Sınav Süresi (dakika):
                </label>
                {mode !== "edit" && mode !== "new" ? (
                  <input
                    disabled
                    value={examDraft.duration || "-"}
                    className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                  />
                ) : (
                  <input
                    type="number"
                    min={1}
                    value={examDraft.duration}
                    onChange={(e) => {
                      const newDuration = Number(e.target.value);
                      setExamDraft((prev) => ({
                        ...prev,
                        duration: newDuration,
                      }));
                      onExamChange?.({
                        ...editExam,
                        name: examDraft.name,
                        examDescription: examDraft.examDescription,
                        type: examDraft.type,
                        duration: newDuration,
                      });
                    }}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
                  />
                )}
              </div>
            </div>

            {/* Üçüncü satır: Sınav Açıklaması - tam genişlik */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-900">
                Sınav Açıklaması:
              </label>
              {mode !== "edit" && mode !== "new" ? (
                <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 min-h-[100px]">
                  {examDraft.examDescription || "-"}
                </div>
              ) : (
                <textarea
                  value={examDraft.examDescription}
                  onChange={(e) => {
                    const newDesc = e.target.value;
                    setExamDraft((prev) => ({
                      ...prev,
                      examDescription: newDesc,
                    }));
                    onExamChange?.({
                      ...editExam,
                      name: examDraft.name,
                      examDescription: newDesc,
                      type: examDraft.type,
                      duration: examDraft.duration,
                    });
                  }}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 min-h-[100px] resize-none bg-white"
                  placeholder="Sınav açıklaması yazın..."
                />
              )}
            </div>
          </div>

          {mode !== "view" && (
            <div className="flex justify-end gap-4">
              {/* <button
                onClick={() => {
                  setExamDraft({
                    name: editExam?.name || "",
                    examDescription: editExam?.examDescription || "",
                    type: editExam?.type || examTypes[0].value,
                    duration: editExam?.duration || 60,
                  });
                  handleCancel();
                }}
                className="px-5 py-2 rounded-md bg-gray-500 text-white hover:bg-gray-600 transition-colors"
              >
                Vazgeç
              </button>
              <button
                onClick={handleExamSave}
                className="px-5 py-2 rounded-md bg-green-600 text-white hover:bg-green-700 transition-colors"
              >
                Kaydet
              </button> */}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "assignedQuestions",
      label: "Atanmış Sorular",
      content: (
        <div className="flex flex-col gap-6">
          {isExamAssigned === true && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
              <div className="text-amber-600 font-semibold text-lg">⚠️</div>
              <div className="flex-1">
                <p className="text-amber-800 font-medium">
                  Bu sınav adaya atandı ve çözüldüğü için sorular düzenlenemez
                </p>
                <p className="text-sm text-amber-700 mt-1">
                  Adayın sınav çözüm sonuçlarını değiştir veya adaydan atamayı kaldırdıktan sonra sorulara değişiklik yapabilirsiniz.
                </p>
              </div>
            </div>
          )}
          <AssignedQuestionsSection
            examId={editExam?.id}
            questions={editExam?.questions || editExam?.assignedQuestions || []}
            onQuestionsChange={handleQuestionsChange}
            onValidationChange={handleValidationChange}
            mode={questionsMode}
          />
          {questionsMode === "edit" && (
            <div className="flex flex-col gap-3 mt-2 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Toplam {editExam?.questions?.length || 0} soru atanmış
                {!isValidForSaving && (
                  <div className="text-red-600 font-medium mt-1">
                    ⚠️ Sınav tam olarak 100 puan olmalı
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-4"></div>
            </div>
          )}
          {questionsMode === "edit" && (
            <div className="text-xs text-gray-500 text-right mt-1">
              (Sınav 100 puan olmasa da kaydedebilirsiniz)
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Sekme başlıkları */}
      <div className="flex gap-0 mb-0">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`px-6 py-2 rounded-t-md border border-b-0 ${
              activeTab === tab.key
                ? "bg-white font-bold border-gray-300"
                : "bg-gray-100 text-gray-500 border-gray-200"
            }`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Aktif sekmenin içeriği */}
      <div className="border border-gray-300 rounded-b-md bg-white p-4 min-h-[300px]">
        {tabs.find((tab) => tab.key === activeTab)?.content}
        {mode === "view" && (
          <div className="flex justify-end mt-4">
            {/* <button
              onClick={onEdit}
              className="px-5 py-2 rounded-md font-medium bg-green-600 text-white hover:bg-green-700 transition-colors"
            >
              Düzenle
            </button> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanelExamTabs;
