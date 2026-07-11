"use client";

import React, { useCallback, useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import Crud from "@/components/crud/Crud";
import { columns, filterConfig } from "@/constants/TableConfig";
import BaseApiService from "@/services/base/BaseApiService";
import { useToast } from "@/components/ui/toast/Toast";
import {
  ErrorState,
  LoadingState,
  EmptyState,
} from "@/components/ui/StateComponents";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { usePagination } from "@/hooks/usePagination";
import EvaluationService from "@/services/base/EvaluationService";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import NewEvaluationForm from "@/components/evaluation/NewEvaluationForm";
import TagModal from "@/components/question-pool/modals/TagModal";
import { Button } from "@/components/ui/buttons/Button";

interface EvaluationManagementTemplateProps {
  role: "admin" | "supervisor";
  mode?: "management" | "my-evaluations";
}

export default function EvaluationManagementTemplate({
  role,
  mode,
}: EvaluationManagementTemplateProps) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const baseApi = useMemo(() => new BaseApiService(), []);

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [fetchError, setFetchError] = useState("");
  const [error, setError] = useState("");

  const [groups, setGroups] = useState<any[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);

  const [showNewEvaluationSlideOver, setShowNewEvaluationSlideOver] =
    useState(false);
  const [newEvaluationLoading, setNewEvaluationLoading] = useState(false);
  const [newEvaluationError, setNewEvaluationError] = useState("");
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [showGroupModal, setShowGroupModal] = useState(false);
  const [addGroupLoading, setAddGroupLoading] = useState(false);
  const [addGroupError, setAddGroupError] = useState("");

  const viewMode = mode ?? (role === "admin" ? "management" : "my-evaluations");
  const isManagementView = viewMode === "management";

  const paginationKey = isManagementView
    ? role === "admin"
      ? "evaluationPage"
      : "supervisorEvaluationManagementPage"
    : "supervisorEvaluationPage";
  const currentPage = useSelector(
    (state: RootState) => state.pagination[paginationKey] || 1,
  );

  const {
    currentPage: page,
    pageSize,
    sortBy,
    sortDirection,
    setPage: setPaginationPage,
    setPageSize,
  } = usePagination({
    initialPage: currentPage - 1,
    initialSize: 10,
    initialSortBy: "id",
    initialSortDirection: "desc",
  });

  const fetchGroups = useCallback(async () => {
    try {
      setLoadingGroups(true);
      const groupsResult = await baseApi.getAll<any>(
        "/evaluation-group/readAll",
        {
          page: 0,
          size: 1000,
          sortBy: "id",
          sortDirection: "desc",
        },
      );

      if (groupsResult.success && groupsResult.data) {
        const payload = groupsResult.data as any;
        const content = Array.isArray(payload)
          ? payload
          : payload?.content || [];
        setGroups(content);
      }
    } catch (_err) {
      setGroups([]);
    } finally {
      setLoadingGroups(false);
    }
  }, [baseApi]);

  const fetchEvaluations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const queryFilters: Record<string, any> = {};
      if (appliedFilters) {
        Object.keys(appliedFilters).forEach((key) => {
          if (appliedFilters[key]) {
            // Aday ismi filtresini firstName ve lastName'e ayır
            if (key === "candidateName") {
              const nameParts = appliedFilters[key].split(" ").filter(Boolean);
              if (nameParts.length > 1) {
                queryFilters.candidateFirstName = nameParts[0];
                queryFilters.candidateLastName = nameParts.slice(1).join(" ");
              } else {
                queryFilters.candidateFirstName = appliedFilters[key];
              }
            }
            // evaluationTitle'ı title'a map et (supervisor için)
            else if (key === "evaluationTitle") {
              queryFilters.title = appliedFilters[key];
            }
            // Diğer filtreler olduğu gibi gönderilir
            else {
              queryFilters[key] = appliedFilters[key];
            }
          }
        });
      }

      let result;
      if (isManagementView) {
        result = await EvaluationService.getEvaluationsWithPagination(
          "/evaluation-item",
          { page, size: pageSize, sortBy, sortDirection },
          queryFilters,
        );
      } else {
        const userId = localStorage.getItem("userId");
        if (!userId) throw new Error("Kullanıcı ID bulunamadı.");
        result = await EvaluationService.getEvaluationItemResultsWithPagination(
          userId,
          { page, size: pageSize, sortBy, sortDirection },
          queryFilters,
        );
      }

      if (result.success && result.data) {
        const payload = result.data as any;
        const content = Array.isArray(payload)
          ? payload
          : payload?.content || [];

        let mapped;
        if (isManagementView) {
          mapped = content.map((item: any) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            maxScore: item.maxScore,
            evaluationQuestion: item.evaluationQuestion,
            expectedResult: item.expectedResult,
            evaluationGroupId: item.evaluationGroupId,
            evaluationGroupName:
              item.evaluationGroups?.map((g: any) => g.name).join(", ") || "-",
          }));
        } else {
          mapped = content.map((item: any) => ({
            id: item.id || item.evaluationItemResultId || item.evaluationId,
            evaluationTitle: item.title || item.evaluationTitle || "-",
            evaluationGroupName:
              item.evaluationGroupName ||
              item.evaluationGroup?.name ||
              "Grup Belirtilmemiş",
            candidateName:
              `${item.candidateFirstName || ""} ${item.candidateLastName || ""}`.trim() ||
              "Aday Belirtilmemiş",
            date:
              item.created_at ||
              item.evaluationDate ||
              item.createdDate ||
              new Date().toISOString(),
            status: item.result ? "Tamamlandı" : "Bekliyor",
          }));
        }

        const total =
          (payload && typeof payload === "object" && "totalElements" in payload
            ? payload.totalElements
            : undefined) ??
          result.totalCount ??
          content.length;
        const pages =
          (payload && typeof payload === "object" && "totalPages" in payload
            ? payload.totalPages
            : undefined) ??
          result.totalPages ??
          (total ? Math.ceil(total / pageSize) : 0);

        setData(mapped);
        setTotalElements(total ?? 0);
        setTotalPages(pages ?? 0);
      } else {
        const errorMsg = formatErrorMessage(
          result.message || "Değerlendirmeler getirilemedi.",
        );
        setError(errorMsg);
        setData([]);
        setTotalElements(0);
        setTotalPages(0);
      }
    } catch (err: any) {
      const errorMsg = formatErrorMessage(
        err,
        "Veriler getirilirken bir hata oluştu.",
      );
      setError(errorMsg);
      setData([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, isManagementView, page, pageSize, sortBy, sortDirection]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  useEffect(() => {
    fetchEvaluations();
  }, [fetchEvaluations]);

  const handleFilterApply = (newFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(newFilters || filters);
  };

  const handleAddNewEvaluation = async (formData: any) => {
    setNewEvaluationLoading(true);
    setNewEvaluationError("");

    try {
      const payload = {
        title: formData.title,
        evaluationQuestion: formData.evaluationQuestion,
        expectedResult: formData.expectedResult,
        description: formData.description || "",
        evaluationGroupId: formData.evaluationGroupId,
        maxScore: formData.maxScore,
      };

      const result = await EvaluationService.create(
        "/evaluation-item/create",
        payload,
      );

      if (result.success) {
        showToast("Değerlendirme başarıyla kaydedildi.", "success");
        setShowNewEvaluationSlideOver(false);
        dispatch(setPage({ key: paginationKey, page: 1 }));
        setPaginationPage(0);
        fetchEvaluations();
      } else {
        setNewEvaluationError(
          result.message || "Değerlendirme kaydedilirken bir hata oluştu.",
        );
      }
    } catch (err: any) {
      setNewEvaluationError(
        err.message || "Değerlendirme kaydedilirken bir hata oluştu.",
      );
    } finally {
      setNewEvaluationLoading(false);
    }
  };

  const handleAddGroup = async (newGroupName: string) => {
    setAddGroupLoading(true);
    setAddGroupError("");
    try {
      const existingGroupsRes =
        await EvaluationService.getAllEvaluationGroups();
      if (existingGroupsRes.success && Array.isArray(existingGroupsRes.data)) {
        if (
          existingGroupsRes.data.some(
            (g: any) =>
              g.name?.toLowerCase().trim() ===
              newGroupName.toLowerCase().trim(),
          )
        ) {
          setAddGroupError("Bu isimde bir grup zaten mevcut!");
          return;
        }
      }
      const res = await EvaluationService.create("/evaluation-group/create", {
        name: newGroupName,
      });
      if (res.success) {
        fetchGroups();
        setShowGroupModal(false);
        showToast("Değerlendirme grubu başarıyla eklendi!", "success");
      } else {
        setAddGroupError(res.message || "Grup eklenemedi.");
      }
    } catch (err: any) {
      setAddGroupError(err.message || "Bir hata oluştu.");
    } finally {
      setAddGroupLoading(false);
    }
  };

  const evaluationGroupOptions = useMemo(() => {
    const groupSet = new Set<string>();
    groups.forEach((group) => {
      if (group.name && group.name.trim() !== "") {
        groupSet.add(group.name);
      }
    });
    return Array.from(groupSet).map((v) => ({ value: v, label: v }));
  }, [groups]);

  const dynamicFilterConfig = useMemo(() => {
    const config =
      isManagementView
        ? filterConfig.evaluationPage
        : filterConfig.supervisorEvaluationPage;
    return config.map((cfg) => {
      if (cfg.name === "evaluationGroupName") {
        return {
          ...cfg,
          options: [{ value: "", label: "Tümü" }, ...evaluationGroupOptions],
        };
      }
      return cfg;
    });
  }, [evaluationGroupOptions, isManagementView]);

  const handleDelete = async (id: number) => {
    try {
      const canDelete = await EvaluationService.getById<boolean>(
        `/evaluation-item/deleteControl`,
        id,
      );
      if (canDelete.data !== true) {
        showToast("Adaya atanmış değerlendirme silinemez!", "error");
        return;
      }
      confirmAlert({
        title: "Silme Onayı",
        message: "Bu değerlendirmeyi silmek istediğinize emin misiniz?",
        buttons: [
          {
            label: "Evet",
            onClick: async () => {
              try {
                const result = await EvaluationService.delete(
                  "/evaluation-item/delete",
                  id,
                );
                if (result.success) {
                  showToast("Değerlendirme başarıyla silindi.", "success");
                  fetchEvaluations();
                } else {
                  showToast(
                    result.message || "Silme sırasında hata oluştu.",
                    "error",
                  );
                }
              } catch (err: any) {
                showToast(
                  err.message || "Silme sırasında hata oluştu.",
                  "error",
                );
              }
            },
          },
          { label: "Hayır", onClick: () => {} },
        ],
      });
    } catch (_err) {
      showToast("Silme sırasında hata oluştu.", "error");
    }
  };

  return (
    <>
      {loading &&
        data.length === 0 &&
        !appliedFilters &&
        Object.keys(appliedFilters || {}).length === 0 && (
          <LoadingState message="Değerlendirmeler yükleniyor..." />
        )}
      {error &&
        data.length === 0 &&
        !appliedFilters &&
        Object.keys(appliedFilters || {}).length === 0 && (
          <ErrorState error={error} onRetry={fetchEvaluations} />
        )}

      {(!loading ||
        data.length > 0 ||
        Object.keys(appliedFilters || {}).length > 0) && (
        <Crud
          title={isManagementView ? "Değerlendirme Yönetimi" : "Değerlendirmelerim"}
          columns={
            isManagementView
              ? columns.evaluationPage
              : columns.supervisorEvaluationPage
          }
          data={data}
          filters={filters}
          setFilters={setFilters}
          serverSideFiltering={true}
          filterConfig={dynamicFilterConfig}
          paginationKey={paginationKey}
          currentPage={page}
          totalPages={totalPages}
          pageSize={pageSize}
          totalElements={totalElements}
          onPageChange={(newPage) => {
            setPaginationPage(newPage);
            dispatch(setPage({ key: paginationKey, page: newPage + 1 }));
          }}
          onPageSizeChange={setPageSize}
          loading={loading}
          filterButton={{
            show: true,
            label: "Uygula",
            onClick: handleFilterApply,
          }}
          deleteButton={
            isManagementView
              ? {
                  show: true,
                  onClick: (item) => handleDelete(Number(item.id)),
                }
              : undefined
          }
          viewButton={{
            show: true,
            label: "Görüntüle",
            onClick: (row) => {
              const basePath = isManagementView
                ? `/${role}/evaluation`
                : `/${role}/evaluation/my-evaluations`;
              router.push(`${basePath}/${String(row.id)}`);
            },
            variant: isManagementView ? "primary" : "secondary",
            size: isManagementView ? "md" : "sm",
          }}
          addButton={
            isManagementView
              ? {
                  show: true,
                  label: "Ekle",
                  onClick: () => setShowNewEvaluationSlideOver(true),
                }
              : undefined
          }
          exportButton={{
            show: isManagementView,
            label: "Dışa Aktar",
            onClick: async () => {},
            typeKey: "evaluationitem",
            exportConfigKey: "evaluationPage",
          }}
        >
          {isManagementView && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowGroupModal(true)}
            >
              Değerlendirme Grubu Ekle
            </Button>
          )}
        </Crud>
      )}
      {isManagementView && (
        <SlideOverPanel
          open={showNewEvaluationSlideOver}
          onClose={() => setShowNewEvaluationSlideOver(false)}
          title="Yeni Değerlendirme Ekle"
        >
          <NewEvaluationForm
            onSubmit={handleAddNewEvaluation}
            onCancel={() => setShowNewEvaluationSlideOver(false)}
            loading={newEvaluationLoading}
            error={newEvaluationError}
            groups={groups}
            loadingGroups={loadingGroups}
          />
        </SlideOverPanel>
      )}

      {showGroupModal && (
        <TagModal
          onClose={() => setShowGroupModal(false)}
          onAdd={handleAddGroup}
          loading={addGroupLoading}
          error={addGroupError}
          tags={groups}
          title="Değerlendirme Grubu Ekle"
        />
      )}
    </>
  );
}
