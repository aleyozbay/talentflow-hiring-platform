"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import CandidateService from "@/services/base/CandidateService";
import Crud from "@/components/crud/Crud";
import { columns, filterConfig } from "@/constants/TableConfig";
import { usePagination } from "@/hooks/usePagination";
import { useToast } from "@/components/ui/toast/Toast";
import { ErrorState, LoadingState } from "@/components/ui/StateComponents";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { AuthError } from "@/types/ApiErrors";
import { logout } from "@/services/Auth";

interface CandidateExam {
  id: number;
  examName: string;
  date: string;
  type?: string;
  duration?: number;
  numberOfQuestions?: number;
  activeCount?: number;
  status?: string;
  isCompleted?: boolean;
  startedAt?: string; // Sınav başlatıldı mı?
}

export default function CandidateExamTemplate() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const paginationKey = "candidateExamsPage";

  const currentPage = useSelector(
    (state: RootState) => state.pagination[paginationKey] || 1,
  );

  const [exams, setExams] = useState<CandidateExam[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [fetchError, setFetchError] = useState("");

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

  const fetchCandidateExams = useCallback(
    async (currentFilters?: Record<string, string>) => {
      try {
        setLoading(true);
        setFetchError("");
        const role = localStorage.getItem("userRole");
        const candidateId = localStorage.getItem("userId");

        if (!candidateId || role !== "candidate") {
          setExams([]);
          return;
        }

        const activeFilters = currentFilters ?? appliedFilters;
        const queryFilters: Record<string, string | number> = {};

        if (activeFilters) {
          Object.keys(activeFilters).forEach((key) => {
            if (activeFilters[key]) {
              if (key === "created_at") {
                queryFilters["createdAtFrom"] =
                  activeFilters[key] + "T00:00:00";
                queryFilters["createdAtTo"] = activeFilters[key] + "T23:59:59";
              } else {
                queryFilters[key] = activeFilters[key];
              }
            }
          });
        }

        const res = await CandidateService.getExams(
          Number(candidateId),
          {
            page,
            size: pageSize,
            sortBy,
            sortDirection,
          },
          Object.keys(queryFilters).length > 0 ? queryFilters : undefined,
        );

        if (res.success && res.data) {
          const payload = res.data as any;
          const examData =
            payload.content || (Array.isArray(payload) ? payload : [payload]);

          const normalizedExams: CandidateExam[] = examData.map(
            (exam: any) => ({
              id: exam.examId ?? exam.id,
              examName: exam.examName || exam.name || "İsimsiz Sınav",
              date:
                exam.dueDate ||
                exam.date ||
                exam.startDate ||
                exam.created_at ||
                new Date().toISOString(),
              type: exam.examType || exam.type || "Genel",
              duration: exam.duration,
              numberOfQuestions: exam.numberOfQuestions,
              activeCount: exam.activeCandidateCount || exam.activeCount || 0,
              status: exam.status || "Bekliyor",
              isCompleted: exam.isCompleted || false,
              startedAt: exam.startedAt, // Backend'den gelen başlangıç zamanı
            }),
          );

          const total =
            payload.totalElements ?? res.totalCount ?? examData.length;
          const pages =
            payload.totalPages ??
            res.totalPages ??
            (total ? Math.ceil(total / pageSize) : 0);

          setExams(normalizedExams);
          setTotalElements(total);
          setTotalPages(pages);
        } else {
          setExams([]);
          setTotalElements(0);
          setTotalPages(0);
        }
      } catch (err) {
        console.error("Sınavlar alınamadı:", err);
        if (err instanceof AuthError) {
          logout(router);
          return;
        }
        setFetchError(formatErrorMessage(err));
        setExams([]);
        setTotalElements(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters, page, pageSize, sortBy, sortDirection, showToast],
  );

  useEffect(() => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
  }, [dispatch, paginationKey]);

  useEffect(() => {
    fetchCandidateExams();
  }, [
    fetchCandidateExams,
    page,
    pageSize,
    sortBy,
    sortDirection,
    appliedFilters,
  ]);

  // Dinamik filter config
  const dynamicFilterConfig = useMemo(() => {
    return filterConfig.candidateExamsPage.map((cfg) => {
      if (cfg.name === "status") {
        return {
          ...cfg,
          options: [
            { value: "", label: "Tümü" },
            { value: "Çözüldü", label: "Çözüldü" },
            { value: "Çözülmedi", label: "Çözülmedi" },
          ],
        };
      }
      return cfg;
    });
  }, []);

  const handleFilterApply = () => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(filters);
  };

  const handleSolve = (item: CandidateExam) => {
    router.push(`/candidate/exams/${item.id}/solve`);
  };

  // Show loading state
  if (
    loading &&
    exams.length === 0 &&
    Object.keys(appliedFilters || {}).length === 0
  ) {
    return <LoadingState message="Sınavlarınız yükleniyor..." />;
  }

  // Show error state
  if (
    fetchError &&
    exams.length === 0 &&
    Object.keys(appliedFilters || {}).length === 0
  ) {
    return (
      <ErrorState
        error={fetchError}
        onRetry={() => {
          setFetchError("");
          fetchCandidateExams(appliedFilters);
        }}
      />
    );
  }

  return (
    <Crud
      title="Sınavlarım"
      columns={columns.candidateExamsPage}
      data={exams}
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
        onClick: (item) => router.push(`/candidate/exams/${item.id}`),
      }}
      renderActions={(item: CandidateExam) => {
        //startedAt kontrolü: Sınava girdiyse "Çözüldü", girmediyse "Çöz"
        const isStarted = !!item.startedAt;
        const buttonText = isStarted ? "Çözüldü" : "Çöz";

        return (
          <button
            className={`w-full px-3 py-2 text-xs border rounded-md transition-colors duration-200 ${
              isStarted
                ? "border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed"
                : "border-blue-800 text-blue-800 hover:bg-blue-800 hover:text-white"
            }`}
            disabled={isStarted}
            onClick={() => handleSolve(item)}
          >
            {buttonText}
          </button>
        );
      }}
    />
  );
}
