"use client";

import { useCallback, useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import Crud from "@/components/crud/Crud";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import QuestionPoolMultiForm from "@/components/question-pool/QuestionPoolMultiForm";
import TagModal from "@/components/question-pool/modals/TagModal";
import { Button } from "@/components/ui/buttons/Button";
import { columns, filterConfig } from "@/constants/TableConfig";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import BaseApiService from "@/services/base/BaseApiService";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { usePagination } from "@/hooks/usePagination";

const baseApi = new BaseApiService();

// Helper function to truncate text
const truncateText = (text: string, maxLength: number = 50): string => {
  if (!text) return text;
  return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
};

interface QuestionPoolTemplateProps {
  role: "admin" | "supervisor";
}

interface QuestionPoolItem extends Record<string, any> {
  id: number;
  questionGroup: string;
  label: string[];
  questionType: string;
  questionText: string;
  difficulty: string;
  questionPoint: number | string;
}

export default function QuestionPoolTemplate({
  role,
}: QuestionPoolTemplateProps) {
  const { showToast } = useToast();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const router = useRouter();
  const dispatch = useDispatch();
  const paginationKey = "questionPoolPage";
  const currentPage = useSelector(
    (state: RootState) => state.pagination[paginationKey] || 1,
  );

  const [groupOptions, setGroupOptions] = useState<
    { id: string; value: string; label: string }[]
  >([]);
  const [labelOptions, setLabelOptions] = useState<
    { id: string; value: string; label: string }[]
  >([]);
  const [data, setData] = useState<QuestionPoolItem[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [showPanel, setShowPanel] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [addGroupLoading, setAddGroupLoading] = useState(false);
  const [addTagLoading, setAddTagLoading] = useState(false);
  const [addGroupError, setAddGroupError] = useState("");
  const [addTagError, setAddTagError] = useState("");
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
    } catch (err) {
      // Sessizce başarısız ol - dropdown'lar boş kalacak ve kullanıcı manual girdi yapabilecek
    }
  }, []);

  useEffect(() => {
    fetchOptions();
  }, [fetchOptions]);

  const fetchQuestions = useCallback(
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
        const activeFilters = currentFilters ?? appliedFilters;
        const queryFilters: Record<string, string | number | boolean> = {};
        if (activeFilters) {
          Object.keys(activeFilters).forEach((key) => {
            if (activeFilters[key] && activeFilters[key].trim() !== "") {
              if (key === "questionGroup") {
                const group = groupOptions.find(
                  (g) =>
                    g.label === activeFilters[key] ||
                    g.value === activeFilters[key],
                );
                if (group && group.id) {
                  const groupId =
                    typeof group.id === "string"
                      ? parseInt(group.id)
                      : group.id;
                  if (!isNaN(groupId)) {
                    queryFilters["questionGroup"] = groupId;
                  }
                }
              } else if (key === "label") {
                const label = labelOptions.find(
                  (l) =>
                    l.label === activeFilters[key] ||
                    l.value === activeFilters[key],
                );
                if (label && label.id) {
                  const labelId =
                    typeof label.id === "string"
                      ? parseInt(label.id)
                      : label.id;
                  if (!isNaN(labelId)) {
                    queryFilters["label"] = labelId;
                  }
                }
              } else {
                queryFilters[key] = activeFilters[key];
              }
            }
          });
        }

        const res = await baseApi.getAllWithPagination(
          "/question",
          paginationParams,
          Object.keys(queryFilters).length > 0 ? queryFilters : undefined,
        );

        if (res.success && res.data) {
          const payload = res.data as Record<string, any>;
          const content = Array.isArray(payload)
            ? payload
            : payload?.content || [];

          const mapped = content.map((item: Record<string, any>) => {
            const rawGroupId =
              item.questionGroupId ??
              item.categoryId ??
              item.category ??
              item.questionGroup;
            let groupName = "";
            if (rawGroupId != null && rawGroupId !== "") {
              const foundGroup = groupOptions.find(
                (g) => String(g.id) === String(rawGroupId),
              );
              if (foundGroup) groupName = foundGroup.label;
            }
            if (!groupName) {
              groupName =
                item.questionGroupName ??
                (typeof item.questionGroup === "string" &&
                !/^\d+$/.test(item.questionGroup)
                  ? item.questionGroup
                  : "");
            }

            const rawLabelIds =
              item.labelIds ?? item.labels ?? item.tagIds ?? [];
            let labelNames: string[] = [];
            if (Array.isArray(rawLabelIds) && labelOptions.length > 0) {
              labelNames = rawLabelIds
                .map((id: unknown) => {
                  const found = labelOptions.find(
                    (l) => String(l.id) === String(id),
                  );
                  return found ? found.label : null;
                })
                .filter(
                  (v: unknown): v is string => typeof v === "string" && !!v,
                );
            }
            if (labelNames.length === 0) {
              const rawNames = item.labelNames ?? item.labels ?? item.label;
              if (Array.isArray(rawNames)) {
                labelNames = rawNames.filter(
                  (v: unknown): v is string => typeof v === "string" && !!v,
                );
              } else if (typeof rawNames === "string" && rawNames) {
                labelNames = rawNames
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);
              }
            }

            return {
              ...item,
              questionGroup: groupName || "",
              label: labelNames,
              questionText: truncateText(item.questionText || "", 50),
            };
          });

          const total =
            payload?.totalElements ?? res.totalCount ?? content.length;
          const pages =
            payload?.totalPages ??
            res.totalPages ??
            (total ? Math.ceil(total / paginationParams.size) : 0);

          setData(mapped);
          setTotalElements(total ?? 0);
          setTotalPages(pages ?? 0);
        } else {
          setFetchError(res.message || "Sorular getirilemedi.");
          setData([]);
          setTotalElements(0);
          setTotalPages(0);
        }
      } catch (err) {
        const message = formatErrorMessage(
          err,
          "Sorular yüklenirken bir hata oluştu.",
        );
        setFetchError(message);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    [
      appliedFilters,
      groupOptions,
      labelOptions,
      page,
      pageSize,
      sortBy,
      sortDirection,
    ],
  );

  useEffect(() => {
    fetchQuestions();
  }, [appliedFilters, fetchQuestions, page, pageSize, sortBy, sortDirection]);

  const handleFilterApply = (newFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(newFilters || filters);
  };

  async function handleAddGroup(newGroup: string) {
    setAddGroupLoading(true);
    setAddGroupError("");
    try {
      const existingGroups = await baseApi.getAll("/question-group/readAll");
      if (existingGroups.success && Array.isArray(existingGroups.data)) {
        if (
          (existingGroups.data as { name?: string }[]).some(
            (g) =>
              g.name?.toLowerCase().trim() === newGroup.toLowerCase().trim(),
          )
        ) {
          setAddGroupError("Bu isimde bir soru grubu zaten mevcut!");
          return;
        }
      }
      const res = await baseApi.post("/question-group/create", {
        name: newGroup,
      });
      if (res.success) {
        await fetchOptions();
        await fetchQuestions();
        setShowGroupModal(false);
        showToast("Soru grubu başarıyla eklendi!", "success");
      } else {
        setAddGroupError(res.message || "Grup eklenemedi.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Bir hata oluştu.";
      setAddGroupError(message);
    } finally {
      setAddGroupLoading(false);
    }
  }

  async function handleAddTag(newTag: string) {
    setAddTagLoading(true);
    setAddTagError("");
    try {
      const existingLabels = await baseApi.getAll("/labels/readAll");
      if (existingLabels.success && Array.isArray(existingLabels.data)) {
        if (
          (existingLabels.data as { name?: string }[]).some(
            (l) => l.name?.toLowerCase().trim() === newTag.toLowerCase().trim(),
          )
        ) {
          setAddTagError("Bu isimde bir etiket zaten mevcut!");
          return;
        }
      }
      const res = await baseApi.post("/labels/create", { name: newTag });
      if (res.success) {
        await fetchOptions();
        await fetchQuestions();
        setShowTagModal(false);
        showToast("Etiket başarıyla eklendi!", "success");
      } else {
        setAddTagError(res.message || "Etiket eklenemedi.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Bir hata oluştu.";
      setAddTagError(message);
    } finally {
      setAddTagLoading(false);
    }
  }

  const soruGrubuOptions = useMemo(() => {
    const groupSet = new Set<string>();
    groupOptions.forEach((group) => {
      if (group.label && group.label !== "" && group.label !== "Tümü") {
        groupSet.add(group.label);
      }
    });
    return [
      { value: "", label: "Tümü" },
      ...Array.from(groupSet).map((v) => ({ value: v, label: v })),
    ];
  }, [groupOptions]);

  const soruEtiketiOptions = useMemo(() => {
    const labelSet = new Set<string>();
    labelOptions.forEach((label) => {
      if (label.label && label.label !== "" && label.label !== "Tümü") {
        labelSet.add(label.label);
      }
    });
    return [
      { value: "", label: "Tümü" },
      ...Array.from(labelSet).map((v) => ({ value: v, label: v })),
    ];
  }, [labelOptions]);

  const dynamicFilterConfig = useMemo(() => {
    return filterConfig.questionPoolPage.map((cfg) => {
      if (cfg.name === "questionGroup")
        return { ...cfg, options: soruGrubuOptions };
      if (cfg.name === "label") return { ...cfg, options: soruEtiketiOptions };
      if (cfg.name === "questionType")
        return {
          ...cfg,
          options: [{ value: "", label: "Tümü" }, ...(cfg.options || [])],
        };
      return cfg;
    });
  }, [soruGrubuOptions, soruEtiketiOptions]);

  async function handleDelete(item: Record<string, any>) {
    const id = item.id;
    try {
      const controlResponse = await baseApi.get(
        `/question/deleteControl/${id}`,
      );
      const controlResult = await controlResponse.json();
      if (controlResult !== true) {
        showToast("Bu soru sınava atanmış! Silinemez.", "error");
        return;
      }

      confirmAlert({
        title: "Soru Silme",
        message: "Bu soruyu silmek istediğinize emin misiniz?",
        buttons: [
          {
            label: "Evet",
            onClick: async () => {
              setDeletingId(id);
              try {
                const res = await baseApi.delete(
                  "/question/deleteQuestion",
                  id,
                );
                if (res.success) {
                  await fetchQuestions();
                  dispatch(setPage({ key: paginationKey, page: 1 }));
                  setPaginationPage(0);
                  showToast("Soru başarıyla silindi!", "success");
                } else {
                  setDeleteError(res.message || "Silme işlemi başarısız oldu.");
                }
              } catch (err) {
                const message =
                  err instanceof Error ? err.message : "Bir hata oluştu.";
                setDeleteError(message);
              } finally {
                setDeletingId(null);
              }
            },
          },
          { label: "Hayır", onClick: () => {} },
        ],
      });
    } catch (error) {
      showToast("Soru kontrolü yapılamadı!", "error");
    }
  }

  return (
    <>
      <Crud
        title="Soru Havuzu"
        columns={columns.questionPoolPage}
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
        error={fetchError}
        onRetry={() => {
          setFetchError("");
          fetchQuestions();
        }}
        filterButton={{
          show: true,
          label: "Uygula",
          onClick: handleFilterApply,
        }}
        viewButton={{
          show: true,
          label: "Görüntüle",
          onClick: (item) => router.push(`/${role}/question-pool/${item.id}`),
        }}
        deleteButton={{
          show: true,
          label: "Sil",
          onClick: handleDelete,
          loadingId: deletingId,
        }}
        addButton={{
          show: true,
          label: "Ekle",
          onClick: () => setShowPanel(true),
        }}
        exportButton={{
          show: true,
          label: "Dışa Aktar",
          onClick: async () => {},
          typeKey: "question",
          exportConfigKey: "questionPoolPage",
        }}
      >
        <Button
          size="sm"
          variant="secondary"
          className="mr-2"
          onClick={() => setShowGroupModal(true)}
        >
          Soru Grubu Ekle
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className="mr-2"
          onClick={() => setShowTagModal(true)}
        >
          Etiket Ekle
        </Button>
      </Crud>

      <SlideOverPanel
        open={showPanel}
        onClose={() => setShowPanel(false)}
        title="Soru Ekle"
      >
        <QuestionPoolMultiForm
          onClose={() => setShowPanel(false)}
          groupOptions={groupOptions}
          labelOptions={labelOptions}
          onSubmit={async (data) => {
            try {
              const res = await baseApi.create(
                "/question/createWithAnswers",
                data,
              );
              if (res.success) {
                await fetchOptions();
                await fetchQuestions();
                setShowPanel(false);
              } else {
                alert(res.message || "Soru eklenemedi.");
              }
            } catch (_err) {
              alert("Bir hata oluştu.");
            }
          }}
        />
      </SlideOverPanel>

      {showGroupModal && (
        <TagModal
          onClose={() => setShowGroupModal(false)}
          onAdd={handleAddGroup}
          loading={addGroupLoading}
          error={addGroupError}
          tags={[]}
          title="Soru Grubu Ekle"
        />
      )}
      {showTagModal && (
        <TagModal
          onClose={() => setShowTagModal(false)}
          onAdd={handleAddTag}
          loading={addTagLoading}
          error={addTagError}
          tags={[]}
        />
      )}
    </>
  );
}
