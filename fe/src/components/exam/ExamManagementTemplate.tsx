"use client";

import { useCallback, useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import Crud from "@/components/crud/Crud";
import { columns, filterConfig } from "@/constants/TableConfig";
import ExamService, {
  checkExamDeleteControl,
} from "@/services/base/ExamService";
import type { Exam } from "@/services/base/ExamService";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { usePagination } from "@/hooks/usePagination";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import NewExamForm from "@/components/exam/NewExamForm";
import { useRouter } from "next/navigation";
import QuestionGroupModal from "@/components/question-pool/modals/QuestionGroupModal";
import TagModal from "@/components/question-pool/modals/TagModal";
import { Button } from "@/components/ui/buttons/Button";
import BaseApiService from "@/services/base/BaseApiService";

interface ExamManagementTemplateProps {
  role: "admin" | "supervisor";
}

export default function ExamManagementTemplate({
  role,
}: ExamManagementTemplateProps) {
  const { showToast } = useToast();
  const dispatch = useDispatch();
  const paginationKey = "examsPage";
  const currentPage = useSelector(
    (state: RootState) => state.pagination[paginationKey] || 1,
  );
  const router = useRouter();
  const baseApi = new BaseApiService();

  const [data, setData] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [showPanel, setShowPanel] = useState(false);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [groupOptions, setGroupOptions] = useState<
    { id: string; value: string; label: string }[]
  >([]);
  const [labelOptions, setLabelOptions] = useState<
    { id: string; value: string; label: string }[]
  >([]);

  const {
    currentPage: page,
    pageSize,
    sortBy,
    sortDirection,
    setPage: setPaginationPage,
    setPageSize,
    setSortBy,
    toggleSortDirection,
  } = usePagination({
    initialPage: currentPage - 1,
    initialSize: 10,
    initialSortBy: "id",
    initialSortDirection: "desc",
  });

  const fetchExams = useCallback(
    async (currentFilters?: Record<string, string>) => {
      const paginationParams = {
        page,
        size: pageSize,
        sortBy,
        sortDirection,
      };
      setLoading(true);
      setFetchError("");
      try {
        const queryFilters: Record<string, string | number | boolean> = {};
        if (currentFilters || appliedFilters) {
          const activeFilters = currentFilters ?? appliedFilters;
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

        const response = await ExamService.getExamsWithPagination(
          paginationParams,
          Object.keys(queryFilters).length > 0 ? queryFilters : undefined,
        );

        if (response.success && response.data) {
          const payload = response.data as Record<string, unknown> | Exam[];
          const content = (
            Array.isArray(payload)
              ? payload
              : (payload?.content as Exam[]) || []
          ) as Exam[];

          const mapped = content.map((exam: Exam) => ({
            ...exam,
            name: exam.name,
            totalQuestions:
              exam.totalQuestions || exam.assignedQuestions?.length || 0,
            created_at: exam.created_at,
            date: exam.created_at
              ? new Date(exam.created_at).toLocaleDateString()
              : "-",
            assignedQuestions: exam.assignedQuestions || [],
          }));

          const totalFromPayload =
            (payload &&
              typeof payload === "object" &&
              "totalElements" in payload
              ? ((payload as Record<string, unknown>).totalElements as number)
              : undefined) ?? response.totalCount;

          const total = totalFromPayload ?? content.length;
          const pages =
            (payload && typeof payload === "object" && "totalPages" in payload
              ? ((payload as Record<string, unknown>).totalPages as number)
              : undefined) ??
            response.totalPages ??
            (total ? Math.ceil(total / paginationParams.size) : 0);

          setData(mapped);
          setTotalElements(total ?? 0);
          setTotalPages(pages ?? 0);
        } else {
          setFetchError(
            response.message || "Sınavlar yüklenirken bir hata oluştu.",
          );
          setData([]);
          setTotalElements(0);
          setTotalPages(0);
        }
      } catch (error) {
        const errorMsg = formatErrorMessage(
          error,
          "Sınavlar yüklenirken bir hata oluştu.",
        );
        setFetchError(errorMsg);
        setData([]);
        setTotalElements(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters, page, pageSize, showToast, sortBy, sortDirection],
  );

  const fetchOptions = useCallback(async () => {
    try {
      const groupRes = await baseApi.getAll("/question-group/readAll");
      if (groupRes.success && Array.isArray(groupRes.data)) {
        setGroupOptions(
          (groupRes.data as { id: string; name: string }[]).map((g) => ({
            id: g.id,
            value: g.name,
            label: g.name,
          })),
        );
      }

      const labelRes = await baseApi.getAll("/labels/readAll");
      if (labelRes.success && Array.isArray(labelRes.data)) {
        setLabelOptions(
          (labelRes.data as { id: string; name: string }[]).map((l) => ({
            id: l.id,
            value: l.name,
            label: l.name,
          })),
        );
      }
    } catch (err) { }
  }, []);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  useEffect(() => {
    fetchExams();
  }, [appliedFilters, fetchExams, page, pageSize, sortBy, sortDirection]);

  const handleFilterApply = (newFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(newFilters || filters);
  };

  const handleSaveExam = async (formData: Record<string, any>) => {
    try {
      setFormLoading(true);
      setFormError("");

      const examData = {
        name: formData.name,
        examDescription: formData.examDescription || "",
        duration: formData.duration,
        status: formData.status || "draft",
        type: formData.type,
        passingScore: formData.passingScore,
        startDate: formData.startDate,
        endDate: formData.endDate,
      };

      const response = await ExamService.createExam(examData);

      if (response.success) {
        showToast("Sınav başarıyla kaydedildi!", "success");
        setShowPanel(false);
        fetchExams();
      } else {
        setFormError(response.message || "Sınav kaydedilirken hata!");
        showToast("Sınav kaydedilirken hata!", "error");
      }
    } catch (error) {
      const msg = formatErrorMessage(error, "Sınav kaydedilirken hata!");
      setFormError(msg);
      showToast(msg, "error");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const canDelete = await checkExamDeleteControl(id);
      if (canDelete !== true) {
        showToast("Bu sınav adaya atanmış! Silinemez.", "error");
        return;
      }

      confirmAlert({
        title: "Silme Onayı",
        message: "Bu sınavı silmek istediğinizden emin misiniz?",
        buttons: [
          {
            label: "Evet",
            onClick: async () => {
              try {
                const response = await ExamService.deleteExam(id);

                if (response.success) {
                  showToast("Sınav başarıyla silindi.", "success");
                  fetchExams();
                } else {
                  showToast(response.message || "Silme başarısız.", "error");
                }
              } catch (error) {
                const message = formatErrorMessage(error, "Silme sırasında hata oluştu.");
                showToast(message, "error");
              }
            },
          },
          { label: "Hayır", onClick: () => { } },
        ],
      });
    } catch (error) {
      const message = formatErrorMessage(error, "Kontrol sırasında hata oluştu.");
      showToast(message, "error");
    }
  };

  const onPageChange = (newPage: number) => {
    setPaginationPage(newPage);
    dispatch(setPage({ key: paginationKey, page: newPage + 1 }));
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      toggleSortDirection();
    } else {
      setSortBy(column);
    }
  };

  return (
    <>
      <Crud
        title="Sınav Yönetimi"
        columns={columns.examsPage}
        data={data}
        filters={filters}
        setFilters={setFilters}
        serverSideFiltering={true}
        filterConfig={filterConfig.examsPage}
        currentPage={page}
        totalPages={totalPages}
        pageSize={pageSize}
        totalElements={totalElements}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onPageChange={onPageChange}
        onPageSizeChange={handlePageSizeChange}
        onSortChange={handleSort}
        loading={loading}
        error={fetchError}
        onRetry={() => {
          setFetchError("");
          fetchExams();
        }}
        addButton={{
          show: true,
          label: "Ekle",
          onClick: () => setShowPanel(true),
        }}
        exportButton={{
          show: true,
          label: "Dışa Aktar",
          onClick: async () => { },
          typeKey: "exam",
          exportConfigKey: "examsPage",
        }}
        filterButton={{
          show: true,
          label: "Uygula",
          onClick: handleFilterApply,
        }}
        assignQuestionButton={{
          show: true,
          label: "Soru Ata",
          onClick: (row) =>
            router.push(`/${role}/exams/${row.id}/assign-questions`),
          variant: "secondary",
          size: "sm",
        }}
        viewButton={{
          show: true,
          label: "Görüntüle",
          onClick: (row) => router.push(`/${role}/exams/${row.id}`),
          variant: "secondary",
          size: "sm",
        }}
        deleteButton={{
          show: true,
          label: "Sil",
          onClick: (row) => handleDelete(Number(row.id)),
          variant: "secondary",
          size: "sm",
        }}
      ></Crud>

      <SlideOverPanel
        open={showPanel}
        onClose={() => setShowPanel(false)}
        title="Yeni Sınav Oluştur"
      >
        <NewExamForm
          onSubmit={handleSaveExam}
          onCancel={() => setShowPanel(false)}
          loading={formLoading}
          error={formError}
        />
      </SlideOverPanel>
    </>
  );
}
