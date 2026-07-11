"use client";

import React, {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import Crud from "@/components/crud/Crud";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import CandidateMultiForm from "@/components/modal/CandidateMultiform";
import { panelConfigs } from "@/constants/PanelConfigs";
import { columns, filterConfig } from "@/constants/TableConfig";
import { setPage } from "@/store/paginationSlice";
import CandidateService from "@/services/base/CandidateService";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import ApplicationService from "@/services/base/ApplicationService";
import { usePagination } from "@/hooks/usePagination";
import ActionMenu from "@/components/ui/ActionMenu";

interface CandidateManagementTemplateProps {
  role: "admin" | "supervisor";
}

export default function CandidateManagementTemplate({
  role,
}: CandidateManagementTemplateProps) {
  const { showToast } = useToast();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const config =
    panelConfigs[role === "admin" ? "admin" : "supervisor"] ||
    panelConfigs.admin;
  const paginationKey = "candidatePage";

  interface CandidateItem {
    id?: number;
    created_at?: string;
    date?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    applicationType?: string;
    applicationTitle?: string;
    accepted?: boolean | null;
  }

  const currentPage = useAppSelector(
    (state) => (state.pagination as Record<string, number>)[paginationKey] || 1,
  );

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

  const [data, setData] = useState<CandidateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showPanel, setShowPanel] = useState(false);
  const [applicationTypes, setApplicationTypes] = useState<
    { id: number; typeName: string }[]
  >([]);
  const loadingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchCandidates = useCallback(async () => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }
    const startTime = Date.now();
    setLoading(true);
    setError("");
    try {
      const typesRes = await ApplicationService.getAllApplicationTypes();
      if (typesRes.success) {
        setApplicationTypes(typesRes.data || []);
      }

      const queryFilters: Record<string, string> = {};
      if (appliedFilters) {
        Object.keys(appliedFilters).forEach((key) => {
          const value = appliedFilters[key];
          if (value) {
            if (key === "created_at") {
              queryFilters["createdAtFrom"] = value + "T00:00:00";
              queryFilters["createdAtTo"] = value + "T23:59:59";
            } else {
              queryFilters[key] = value;
            }
          }
        });
      }

      const candidatesRes = await CandidateService.getCandidatesWithPagination(
        { page, size: pageSize, sortBy, sortDirection },
        queryFilters,
      );

      if (candidatesRes.success && candidatesRes.data) {
        const items = (candidatesRes.data.content || []).map(
          (item: unknown) => {
            const it = item as Record<string, unknown>;
            const created =
              typeof it["created_at"] === "string"
                ? (it["created_at"] as string)
                : undefined;
            return {
              id:
                typeof it["id"] === "number" ? (it["id"] as number) : undefined,
              created_at: created,
              date: created ? new Date(created).toLocaleDateString() : "-",
              firstName:
                (it["firstName"] as string) ||
                (it["first_name"] as string) ||
                undefined,
              lastName:
                (it["lastName"] as string) ||
                (it["last_name"] as string) ||
                undefined,
              email: it["email"] as string | undefined,
              phone: it["phone"] as string | undefined,
              applicationType: it["applicationType"] as string | undefined,
              applicationTitle: it["applicationTitle"] as string | undefined,
              accepted: it["accepted"] as boolean | null | undefined,
            } as CandidateItem;
          },
        );

        setData(items);
        setTotalElements(candidatesRes.data.totalElements || 0);
        setTotalPages(candidatesRes.data.totalPages || 0);
      } else {
        setError(candidatesRes.message || "Aday verileri yüklenemedi.");
        setData([]);
        setTotalElements(0);
        setTotalPages(0);
      }
    } catch (err) {
      console.error("Aday verileri alınamadı:", err);
      setError(formatErrorMessage(err));
      setData([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      const elapsed = Date.now() - startTime;
      const remaining = 300 - elapsed;
      if (remaining > 0) {
        loadingTimeoutRef.current = setTimeout(() => {
          setLoading(false);
          loadingTimeoutRef.current = null;
        }, remaining);
      } else {
        setLoading(false);
      }
    }
  }, [appliedFilters, page, pageSize, sortBy, sortDirection]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  useEffect(() => {
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  const handleFilterApply = (newFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(newFilters || filters);
  };

  const applicationTypeOptions = useMemo(() => {
    const typeSet = new Set<string>();
    applicationTypes.forEach((type) => {
      if (type.typeName && type.typeName.trim() !== "") {
        typeSet.add(type.typeName);
      }
    });
    return Array.from(typeSet).map((v) => ({ value: v, label: v }));
  }, [applicationTypes]);

  const dynamicFilterConfig = useMemo(() => {
    return filterConfig.candidatePage.map((cfg) => {
      if (cfg.name === "applicationType") {
        return {
          ...cfg,
          options: [{ value: "", label: "Tümü" }, ...applicationTypeOptions],
        };
      }
      return cfg;
    });
  }, [applicationTypeOptions]);

  const handleDelete = (item: CandidateItem) => {
    confirmAlert({
      title: "Silme Onayı",
      message: `"${item.firstName ?? ""} ${item.lastName ?? ""}" kaydını silmek istediğinize emin misiniz?`,
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              await CandidateService.delete("/candidate/delete", item.id ?? 0);
              showToast(
                `"${item.firstName ?? ""} ${item.lastName ?? ""}" silindi.`,
              );
              fetchCandidates();
            } catch {
              showToast("Silme işlemi sırasında hata oluştu.");
            }
          },
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  const handleAccept = (item: any) => {
    confirmAlert({
      title: "Kabul Onayı",
      message: `"${item.firstName} ${item.lastName}" adayını kabul etmek istediğinize emin misiniz?`,
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              const response = await CandidateService.acceptCandidate(item.id);
              if (response.success) {
                showToast(`"${item.firstName} ${item.lastName}" kabul edildi.`);
                fetchCandidates();
              } else {
                showToast("Kabul işlemi sırasında hata oluştu.");
              }
            } catch {
              showToast("Kabul işlemi sırasında hata oluştu.");
            }
          },
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  const handleReject = (item: any) => {
    confirmAlert({
      title: "Reddetme Onayı",
      message: `"${item.firstName} ${item.lastName}" adayını reddetmek istediğinize emin misiniz?`,
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              const response = await CandidateService.rejectCandidate(item.id);
              if (response.success) {
                showToast(`"${item.firstName} ${item.lastName}" reddedildi.`);
                fetchCandidates();
              } else {
                showToast("Reddetme işlemi sırasında hata oluştu.");
              }
            } catch {
              showToast("Reddetme işlemi sırasında hata oluştu.");
            }
          },
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  const viewButtonConfig = {
    show: true,
    label: "Görüntüle",
    onClick: (item: CandidateItem) =>
      router.push(`/${role}/candidate/read/${item.id}`),
  };

  const deleteButtonConfig = {
    show: role === "admin", // Sadece admin silebilir
    label: "Sil",
    onClick: handleDelete,
  };

  return (
    <div className="min-h-screen p-0">
      <Crud
        title={"Aday Yönetimi"}
        columns={columns.candidatePage}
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
        sortBy={sortBy}
        sortDirection={sortDirection}
        onPageChange={(newPage) => {
          setPaginationPage(newPage);
          dispatch(setPage({ key: paginationKey, page: newPage + 1 }));
        }}
        onPageSizeChange={setPageSize}
        onSortChange={(column) => {
          if (sortBy === column) toggleSortDirection();
          else setSortBy(column);
        }}
        loading={loading}
        error={error}
        onRetry={() => {
          setError("");
          fetchCandidates();
        }}
        addButton={{
          show: true,
          onClick: () => setShowPanel(true),
          label: "Ekle",
        }}
        exportButton={{
          show: true,
          label: "Dışa Aktar",
          onClick: async () => {},
          typeKey: "candidate",
          exportConfigKey: "candidatePage",
        }}
        filterButton={{
          show: true,
          label: "Uygula",
          onClick: handleFilterApply,
        }}
        viewButton={viewButtonConfig}
        deleteButton={deleteButtonConfig}
        renderActions={(item) => {
          const accepted = item.accepted;
          return (
            <div className="flex gap-1 justify-end">
              {viewButtonConfig.show && (
                <button
                  className="w-8 h-8 flex items-center justify-center border border-[#6D28D9] text-[#6D28D9] hover:bg-[#6D28D9] hover:text-white rounded-md transition-colors duration-200"
                  onClick={() => viewButtonConfig.onClick(item)}
                  title={viewButtonConfig.label ?? "Görüntüle"}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>
              )}
              {deleteButtonConfig.show && (
                <button
                  className="w-8 h-8 flex items-center justify-center border border-[#B91C1C] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white rounded-md transition-colors duration-200"
                  onClick={() => deleteButtonConfig.onClick(item)}
                  title={deleteButtonConfig.label ?? "Sil"}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              )}
              <ActionMenu
                items={[
                  {
                    label: "Kabul Et",
                    onClick: () => handleAccept(item),
                    disabled: accepted === true,
                  },
                  {
                    label: "Reddet",
                    onClick: () => handleReject(item),
                    disabled: accepted === false,
                    variant: "danger",
                  },
                ]}
              />
            </div>
          );
        }}
        getRowClassName={(item) => {
          if (item.accepted === null || item.accepted === undefined) {
            return "bg-white hover:bg-gray-50";
          }
          if (item.accepted === true) {
            return "bg-green-100 hover:bg-green-200";
          }
          if (item.accepted === false) {
            return "bg-red-100 hover:bg-red-200";
          }
          return "bg-white hover:bg-gray-50";
        }}
      />

      <SlideOverPanel
        open={showPanel}
        onClose={() => setShowPanel(false)}
        title="Aday Ekle"
      >
        <CandidateMultiForm
          onSuccess={() => {
            setShowPanel(false);
            fetchCandidates();
          }}
          onCancel={() => setShowPanel(false)}
        />
      </SlideOverPanel>
    </div>
  );
}
