"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import Crud from "@/components/crud/Crud";
import { columns, filterConfig } from "@/constants/TableConfig";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import EvaluationService from "@/services/base/EvaluationService";
import BaseApiService from "@/services/base/BaseApiService";
import { usePagination } from "@/hooks/usePagination";

interface SupervisorEvaluation {
  id: number;
  evaluationTitle: string; // Değerlendirme Başlığı
  evaluationGroupName: string; // Değerlendirme Grubu
  candidateName: string; // Aday (firstName + lastName)
  date: string;
  status?: string;
}

export default function SupervisorEvaluationPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const paginationKey = "supervisorEvaluationPage";
  const currentPage = useSelector(
    (state: RootState) => state.pagination[paginationKey] || 1,
  );

  const { showToast } = useToast();
  const [data, setData] = useState<SupervisorEvaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [fetchError, setFetchError] = useState("");
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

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

  const userId = localStorage.getItem("userId");
  const fetchEvaluations = useCallback(
    async (currentFilters?: Record<string, string>) => {
      try {
        setLoading(true);
        setFetchError("");

        const activeFilters = currentFilters ?? appliedFilters;
        const queryFilters: Record<string, string | number> = {};

        if (activeFilters?.evaluationGroupName) {
          queryFilters.evaluationGroupName = activeFilters.evaluationGroupName;
        }
        if (activeFilters?.evaluationTitle) {
          queryFilters.title = activeFilters.evaluationTitle;
        }
        if (activeFilters?.candidateName) {
          const nameParts = activeFilters.candidateName
            .split(" ")
            .filter(Boolean);
          if (nameParts.length > 1) {
            queryFilters.candidateFirstName = nameParts[0];
            queryFilters.candidateLastName = nameParts.slice(1).join(" ");
          } else {
            queryFilters.candidateFirstName = activeFilters.candidateName;
          }
        }

        const res =
          await EvaluationService.getEvaluationItemResultsWithPagination(
            userId!,
            {
              page,
              size: pageSize,
              sortBy,
              sortDirection,
            },
            Object.keys(queryFilters).length > 0 ? queryFilters : undefined,
          );

        if (res.success && res.data) {
          const payload: any = res.data;
          const content = Array.isArray(payload)
            ? payload
            : payload?.content || [];

          console.log("Raw response content:", content);

          const normalizedEvaluations: SupervisorEvaluation[] = content.map(
            (item: any, index: number) => {
              console.log(`Item ${index}:`, item);
              return {
                id:
                  item.id ||
                  item.evaluationId ||
                  item.evaluationItemResultId ||
                  index,
                evaluationTitle: item.title || item.evaluationTitle || "-",
                evaluationGroupName:
                  item.evaluationGroupName ||
                  item.evaluationGroup?.name ||
                  "Grup Belirtilmemiş",
                candidateName:
                  `${item.candidateFirstName || ""} ${
                    item.candidateLastName || ""
                  }`.trim() || "Aday Belirtilmemiş",
                date:
                  item.created_at ||
                  item.evaluationDate ||
                  item.createdDate ||
                  new Date().toISOString(),
                status: item.result ? "Tamamlandı" : "Bekliyor",
              };
            },
          );

          const total =
            (payload &&
            typeof payload === "object" &&
            "totalElements" in payload
              ? (payload as any).totalElements
              : undefined) ??
            res.totalCount ??
            content.length;

          const pages =
            (payload && typeof payload === "object" && "totalPages" in payload
              ? (payload as any).totalPages
              : undefined) ??
            res.totalPages ??
            (total ? Math.ceil(total / pageSize) : 0);

          setData(normalizedEvaluations);
          setTotalElements(total ?? 0);
          setTotalPages(pages ?? 0);
        } else {
          setData([]);
          setTotalElements(0);
          setTotalPages(0);
          setFetchError(res.message || "Değerlendirmeler getirilemedi.");
        }
      } catch (err) {
        console.error("Değerlendirmeler alınamadı:", err);
        setFetchError(formatErrorMessage(err));
        setData([]);
        setTotalElements(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters, page, pageSize, showToast, sortBy, sortDirection],
  );

  useEffect(() => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
  }, [dispatch, paginationKey]);

  useEffect(() => {
    fetchEvaluations();
  }, [fetchEvaluations, page, pageSize, sortBy, sortDirection, appliedFilters]);

  // Değerlendirme grubu seçenekleri
  const evaluationGroupOptions = useMemo(() => {
    const groupSet = new Set<string>();
    data.forEach((item) => {
      if (item.evaluationGroupName && item.evaluationGroupName.trim() !== "") {
        groupSet.add(item.evaluationGroupName);
      }
    });
    return Array.from(groupSet).map((v) => ({ value: v, label: v }));
  }, [data]);

  // Dinamik filter config
  const dynamicFilterConfig = useMemo(() => {
    return filterConfig.supervisorEvaluationPage.map((cfg) => {
      if (cfg.name === "evaluationGroupName") {
        return {
          ...cfg,
          options: [{ value: "", label: "Tümü" }, ...evaluationGroupOptions],
        };
      }
      return cfg;
    });
  }, [evaluationGroupOptions]);

  const handleFilterApply = (currentFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(currentFilters || filters);
  };

  const handleDelete = async (item: SupervisorEvaluation) => {
    confirmAlert({
      title: "Silme Onayı",
      message: "Bu değerlendirmeyi silmek istediğinize emin misiniz?",
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              console.log("Silme başlatıldı - ID:", item.id);
              const baseApi = new BaseApiService();
              const result = await baseApi.delete(
                "/evaluation-item-result/delete",
                item.id,
              );
              console.log("Silme sonucu:", result);
              if (result.success) {
                showToast("Değerlendirme başarıyla silindi.", "success");
                // Clear data immediately to avoid key conflicts
                setData([]);
                // Small delay to ensure React reconciliation
                setTimeout(() => {
                  fetchEvaluations();
                }, 100);
              } else {
                showToast(
                  result.message || "Silme sırasında hata oluştu.",
                  "error",
                );
              }
            } catch (err: any) {
              console.error("Silme hatası:", err);
              showToast(err.message || "Silme sırasında hata oluştu.", "error");
            }
          },
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  const handleView = (item: SupervisorEvaluation) =>
    router.push(`/admin/evaluation/my-evaluations/${item.id}`);

  return (
    <>
      <Crud
        title="Değerlendirmelerim"
        columns={columns.supervisorEvaluationPage}
        data={data}
        filters={filters}
        setFilters={setFilters}
        filterConfig={dynamicFilterConfig}
        serverSideFiltering={true}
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
        error={fetchError}
        onRetry={() => {
          setFetchError("");
          fetchEvaluations();
        }}
        filterButton={{
          show: true,
          label: "Uygula",
          onClick: handleFilterApply,
        }}
        viewButton={{
          show: true,
          label: "Görüntüle",
          size: "sm",
          variant: "secondary",
          onClick: handleView,
        }}
        deleteButton={{
          show: true,
          label: "Sil",
          onClick: (item) => handleDelete(item),
        }}
      />
    </>
  );
}
