"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect, use } from "react";
import BaseApiService from "@/services/base/BaseApiService";
import { useToast } from "@/components/ui/toast/Toast";
import CrudDetails from "@/components/crud/CrudDetails";
import CrudFormField from "@/components/crud/CrudFormField";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import EvaluationService from "@/services/base/EvaluationService";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

const EvaluationDetailPage = ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [evaluation, setEvaluation] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [editEvaluation, setEditEvaluation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Gruplar için state
  const [groups, setGroups] = useState<any[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  useEffect(() => {
    async function fetchEvaluation() {
      setLoading(true);
      setFetchError(null);
      try {
        const api = new BaseApiService();
        const res = await api.getById("/evaluation-item/read", id);
        console.log("API Response:", res.data);
        if (res.success) setEvaluation(res.data);
        else {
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

  // Grupları yükle
  useEffect(() => {
    async function fetchGroups() {
      setLoadingGroups(true);
      try {
        const api = new BaseApiService();
        const res = await EvaluationService.getAllEvaluationGroups();
        if (res.success) setGroups(res.data || []);
        else showToast("Gruplar yüklenemedi.", "error");
      } catch {
        showToast("Gruplar yüklenirken hata oluştu.", "error");
      } finally {
        setLoadingGroups(false);
      }
    }
    fetchGroups();
  }, []);

  const handleEdit = () => {
    setEditEvaluation(
      evaluation
        ? {
            ...evaluation,
            evaluationGroupId: evaluation.evaluationGroups?.[0]?.id || "",
          }
        : null,
    );
    setEditMode(true);
    setUpdateError("");
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditEvaluation(null);
    setUpdateError("");
  };

  const hasChanges = () => {
    if (!evaluation || !editEvaluation) return false;
    return (
      evaluation.evaluationQuestion !== editEvaluation.evaluationQuestion ||
      evaluation.expectedResult !== editEvaluation.expectedResult ||
      evaluation.title !== editEvaluation.title ||
      evaluation.evaluationGroups?.[0]?.id !==
        editEvaluation.evaluationGroupId ||
      evaluation.maxScore !== editEvaluation.maxScore
    );
  };

  const handleSaveEdit = async () => {
    if (!editEvaluation) return;
    setUpdating(true);
    setUpdateError("");
    try {
      const api = new BaseApiService();
      const payload = { ...editEvaluation };
      const res = await EvaluationService.updateEvaluationWithoutId(payload);
      if (res.success) {
        setEvaluation(res.data);
        setEditMode(false);
        setEditEvaluation(null);
        showToast("Değerlendirme güncellendi.", "success");
      } else setUpdateError("Güncelleme başarısız.");
    } catch {
      setUpdateError("Güncelleme sırasında hata oluştu.");
    } finally {
      setUpdating(false);
    }
  };

  const renderContent = () => {
    if (!evaluation) return null;

    return (
      <>
        <div className="flex flex-col lg:flex-row gap-8 text-gray-700 text-sm items-stretch">
          <div className="flex-1 flex flex-col gap-4 h-full">
            <h2 className="text-lg font-semibold text-blue-700">Soru</h2>

            <CrudFormField
              label="Soru Metni"
              value={
                editMode
                  ? editEvaluation?.evaluationQuestion
                  : evaluation.evaluationQuestion
              }
              onChange={(val) =>
                setEditEvaluation({
                  ...editEvaluation,
                  evaluationQuestion: val,
                })
              }
              editMode={editMode}
              type="textarea"
              placeholder="Soru metnini buraya yazın..."
              className="mb-6"
            />

            <CrudFormField
              label="Beklenen Cevap"
              value={
                editMode
                  ? editEvaluation?.expectedResult
                  : evaluation.expectedResult
              }
              onChange={(val) =>
                setEditEvaluation({
                  ...editEvaluation,
                  expectedResult: val,
                })
              }
              editMode={editMode}
              type="textarea"
              placeholder="Beklenen cevabı yazın..."
            />
          </div>

          <div className="hidden lg:block w-px bg-gray-200 self-stretch" />

          <div className="flex-1 flex flex-col gap-4 text-sm h-full">
            <h2 className="text-lg font-semibold text-blue-700">
              Değerlendirme Bilgileri
            </h2>

            <CrudFormField
              label="Başlık"
              value={editMode ? editEvaluation?.title : evaluation.title}
              onChange={(val) =>
                setEditEvaluation({
                  ...editEvaluation,
                  title: val,
                })
              }
              editMode={editMode}
              type="text"
              placeholder="Başlık girin"
            />

            {loadingGroups ? (
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1 text-gray-900">
                  Grup:
                </label>
                <div className="text-sm text-gray-500">
                  Gruplar yükleniyor...
                </div>
              </div>
            ) : (
              <CrudFormField
                label="Grup"
                value={
                  editMode
                    ? editEvaluation?.evaluationGroupId
                    : evaluation.evaluationGroups?.[0]?.id
                }
                onChange={(val) =>
                  setEditEvaluation({
                    ...editEvaluation,
                    evaluationGroupId: Number(val),
                  })
                }
                editMode={editMode}
                type="select"
                options={groups.map((group) => ({
                  value: group.id,
                  label: group.name,
                }))}
                placeholder="Grup seçin..."
                renderValue={(val) =>
                  evaluation.evaluationGroups
                    ?.map((g: any) => g.name)
                    .join(", ") || "-"
                }
              />
            )}

            <CrudFormField
              label="Max Puan"
              value={editMode ? editEvaluation?.maxScore : evaluation.maxScore}
              onChange={(val) =>
                setEditEvaluation({
                  ...editEvaluation,
                  maxScore: val,
                })
              }
              editMode={editMode}
              type="number"
            />
          </div>
        </div>

        {updateError && (
          <div className="mt-4 text-center text-red-600">{updateError}</div>
        )}
      </>
    );
  };

  const refetchEvaluation = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const api = new BaseApiService();
      const res = await api.getById("/evaluation-item/read", id);
      if (res.success) setEvaluation(res.data);
      else setFetchError("Değerlendirme bulunamadı.");
    } catch (err) {
      setFetchError(formatErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CrudDetails
      title="Değerlendirme Detayı"
      showBack
      onBackClick={() => router.back()}
      loading={loading}
      errorMessage={fetchError || undefined}
      onRetry={refetchEvaluation}
      isEmpty={!evaluation}
      emptyMessage="Değerlendirme bulunamadı."
      editState={{
        mode: editMode ? "edit" : "view",
        onEdit: handleEdit,
        onSave: handleSaveEdit,
        onCancel: handleCancelEdit,
        viewButtons: [
          {
            label: "Düzenle",
            variant: "primary",
            onClick: handleEdit,
          },
        ],
        hasChanges: hasChanges(),
      }}
      card={{ title: "Detay İçerik", bodyClassName: "p-6" }}
      className="flex-1 flex flex-col text-sm px-4 py-6"
    >
      {renderContent()}
    </CrudDetails>
  );
};

export default EvaluationDetailPage;
