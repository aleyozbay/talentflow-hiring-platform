"use client";
import React, { useCallback, useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import Crud from "@/components/crud/Crud";
import { getRoleInfo } from "@/services/Auth";
import { columns, filterConfig } from "@/constants/TableConfig";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import { usePagination } from "@/hooks/usePagination";
import BaseApiService from "@/services/base/BaseApiService";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import ApplicationForm from "@/components/applications/ApplicationForm";
import { Button } from "@/components/ui/buttons/Button";
import TagModal from "@/components/question-pool/modals/TagModal";
import ApplicationService, {
  ApplicationType,
  Application,
  checkApplicationDeleteControl,
} from "@/services/base/ApplicationService";

export default function AdminApplicationsPage() {
  const { showToast } = useToast();
  const router = useRouter();
  const dispatch = useDispatch();
  const paginationKey = "applicationPage";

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
    initialSortBy: "id", // created_at yerine id kullan (backend'de created_at property'si bulunamıyor)
    initialSortDirection: "desc",
  });

  const [data, setData] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addTypeError, setAddTypeError] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [showPanel, setShowPanel] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [addTypeLoading, setAddTypeLoading] = useState(false);
  const [applicationTypes, setApplicationTypes] = useState<ApplicationType[]>(
    [],
  );
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    const { role } = getRoleInfo();
    if (role !== "admin") {
      router.replace("/");
    }
  }, [dispatch, router]);

  // Başvuruları ve başvuru türlerini yükle
  const fetchData = useCallback(
    async (currentFilters?: Record<string, string>) => {
      setLoading(true);
      setError("");
      try {
        // Başvuru türlerini önce yükle
        const typesRes = await ApplicationService.getAllApplicationTypes();
        let applicationTypesMap: { [key: number]: string } = {};
        let fetchedTypes: ApplicationType[] = [];

        if (typesRes.success) {
          fetchedTypes = typesRes.data || [];
          setApplicationTypes(fetchedTypes);
          // ID'yi isimle eşleştirmek için map oluştur
          applicationTypesMap = fetchedTypes.reduce(
            (acc: any, type: ApplicationType) => {
              acc[type.id] = type.typeName;
              return acc;
            },
            {},
          );
        } else {
          showToast("Başvuru türleri yüklenirken hata oluştu", "error");
        }

        // Başvuruları paginated API ile yükle
        const paginationParams = {
          page,
          size: pageSize,
          sortBy,
          sortDirection,
        };

        // Filtreleri backend formatına çevir
        const activeFilters = currentFilters ?? appliedFilters;
        const queryFilters: any = {};
        if (activeFilters) {
          Object.keys(activeFilters).forEach((key) => {
            if (activeFilters[key]) {
              if (key === "applicationType") {
                // applicationType string'den Long'a çevir
                const sourceTypes =
                  fetchedTypes && fetchedTypes.length > 0
                    ? fetchedTypes
                    : applicationTypes;
                const appType = sourceTypes.find(
                  (t) => t.typeName === activeFilters[key],
                );
                if (appType) {
                  queryFilters["applicationType"] = appType.id;
                }
              } else if (key === "applicationDate") {
                queryFilters["applicationDate"] = activeFilters[key];
              } else {
                queryFilters[key] = activeFilters[key];
              }
            }
          });
        }

        const applicationsRes =
          await ApplicationService.getApplicationsWithPagination(
            {
              page,
              size: pageSize,
              sortBy,
              sortDirection,
            },
            Object.keys(queryFilters).length > 0 ? queryFilters : undefined,
          );

        if (applicationsRes.success && applicationsRes.data) {
          const payload: any = applicationsRes.data;
          const content = Array.isArray(payload)
            ? payload
            : payload?.content || [];

          const formattedData = content.map((item: any) => ({
            id: item.id,
            applicationType: item.applicationType || "-",
            applicationStatus: item.applicationStatus || "-",
            applicationDate: item.applicationDate || "-",
            applicationDetails: item.applicationDetails || "-",
            applicationTitle: item.applicationTitle || "-",
          }));

          const total =
            (payload &&
              typeof payload === "object" &&
              "totalElements" in payload
              ? (payload as any).totalElements
              : undefined) ??
            applicationsRes.totalCount ??
            content.length;

          const pages =
            (payload && typeof payload === "object" && "totalPages" in payload
              ? (payload as any).totalPages
              : undefined) ??
            applicationsRes.totalPages ??
            (total ? Math.ceil(total / paginationParams.size) : 0);

          setData(formattedData || []);
          setTotalElements(total ?? 0);
          setTotalPages(pages ?? 0);
        } else {
          showToast("Başvurular yüklenirken hata oluştu", "error");
          setData([]);
          setTotalElements(0);
          setTotalPages(0);
        }
      } catch (err) {
        console.error("Veriler alınamadı:", err);
        setError(formatErrorMessage(err));
        setData([]);
        setTotalElements(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters, page, pageSize, sortBy, sortDirection, showToast],
  );

  useEffect(() => {
    const { role } = getRoleInfo();
    if (role !== "admin") {
      router.replace("/");
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [appliedFilters, fetchData, page, pageSize, sortBy, sortDirection]);

  // Filtre değişince sayfa başa dönsün (sadece filtre butonuna basınca)
  const handleFilterApply = (currentFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(currentFilters || filters);
  };

  // Başvuru türü seçenekleri
  const applicationTypeOptions = useMemo(() => {
    const typeSet = new Set<string>();
    applicationTypes.forEach((type) => {
      // "Tümü" ve "" hariç ekle
      if (type.typeName && type.typeName !== " " && type.typeName !== "Tümü") {
        typeSet.add(type.typeName);
      }
    });
    return [
      { value: "", label: "Tümü" },
      ...Array.from(typeSet).map((v) => ({ value: v, label: v })),
    ];
  }, [applicationTypes]);

  const applicationStatusOptions = filterConfig.applicationPage.find(
    (f) => f.name === "applicationStatus",
  )?.options;

  // Dinamik filter config
  const dynamicFilterConfig = useMemo(() => {
    return filterConfig.applicationPage.map((cfg) => {
      if (cfg.name === "applicationType" && applicationTypeOptions) {
        return {
          ...cfg,
          options: applicationTypeOptions,
        };
      }

      if (cfg.name === "applicationType" && applicationTypeOptions) {
        return { ...cfg, options: applicationStatusOptions };
      }
      return cfg;
    });
  }, [applicationTypeOptions, applicationStatusOptions]);

  // Özel filtreleme fonksiyonu
  const customFilterData = (data: any[], filters: Record<string, string>) => {
    return data.filter((item) => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value || value === "") return true;

        if (key === "applicationStatus") {
          // Status filtresi için ham veriyi kullan
          return item.rawStatus === value;
        }

        // Diğer alanlar için normal filtreleme
        const itemValue = item[key];
        if (!itemValue) return false;
        return itemValue.toString().toLowerCase().includes(value.toLowerCase());
      });
    });
  };

  const paginatedData = data;

  const handleDelete = async (item: Application) => {
    try {
      const canDelete = await checkApplicationDeleteControl(item.id);
      if (canDelete !== true) {
        showToast("Bu başvuru adaylara atanmış! Silinemez.", "error");
        return;
      }

      confirmAlert({
        title: "Silme Onayı",
        message: "Başvuruyu silmek istediğinize emin misiniz?",
        buttons: [
          {
            label: "Evet",
            onClick: async () => {
              try {
                setLoading(true);
                const response = await ApplicationService.deleteApplication(
                  item.id,
                );
                if (response.success) {
                  showToast("Başvuru başarıyla silindi", "success");
                  fetchData();
                } else {
                  showToast(response.message || "Başvuru silinemedi", "error");
                }
              } catch (err) {
                console.error("Silme hatası:", err);
                const message = formatErrorMessage(err);
                showToast(message, "error");
              } finally {
                setLoading(false);
              }
            },
          },
          {
            label: "Hayır",
            onClick: () => { },
          },
        ],
      });
    } catch (error) {
      const message = formatErrorMessage(error);
      showToast(message, "error");
    }
  };

  // Başvuru türü ekleme fonksiyonu - Anında kaydetme için güncellenmiş
  const handleAddType = async (newType: string) => {
    setAddTypeLoading(true);
    setAddTypeError("");
    try {
      // Önce mevcut türlerde kontrol et
      const typeExists = applicationTypes.some(
        (type) =>
          type.typeName &&
          type.typeName.toLowerCase().trim() === newType.toLowerCase().trim(),
      );

      if (typeExists) {
        setAddTypeError("Bu başvuru türü zaten mevcut");
        return;
      }

      const response = await ApplicationService.createApplicationType({
        typeName: newType,
      });

      if (response.success) {
        const newApplicationType: ApplicationType = {
          id: response.data?.id || Date.now(),
          typeName: newType,
        };
        setApplicationTypes((prev) => [...prev, newApplicationType]);

        setShowTypeModal(false);
        showToast("Başvuru türü başarıyla eklendi", "success");

        fetchData();
      } else {
        console.error("Başvuru türü ekleme hatası:", response);
      }
    } catch (err: any) {
      setAddTypeError("Başvuru türü eklenemedi");
      showToast("Başvuru türü eklenemedi", "error");
    } finally {
      setAddTypeLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen p-0">
        <Crud
          title="Başvuru Yönetimi"
          columns={columns.applicationPage}
          data={paginatedData}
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
          error={error}
          onRetry={() => {
            setError("");
            fetchData();
          }}
          addButton={{
            show: true,
            onClick: () => setShowPanel(true),
            label: "Ekle",
          }}
          exportButton={{
            show: true,
            label: "Dışa Aktar",
            onClick: async () => { },
            typeKey: "application",
            exportConfigKey: "applicationPage",
          }}
          filterButton={{
            show: true,
            label: "Uygula",
            onClick: handleFilterApply,
          }}
          viewButton={{
            show: true,
            label: "Görüntüle",
            onClick: (item) => router.push(`/admin/applications/${item.id}`),
          }}
          deleteButton={{
            show: true,
            label: "Sil",
            onClick: handleDelete,
          }}
        >
          <Button
            key="add-type"
            size="sm"
            variant="secondary"
            className="mr-2"
            onClick={() => setShowTypeModal(true)}
          >
            Başvuru Türü Ekle
          </Button>
        </Crud>

        {/* SlideOverPanel */}
        <SlideOverPanel
          open={showPanel}
          onClose={() => setShowPanel(false)}
          title="Başvuru Ekle"
        >
          <ApplicationForm
            applicationTypes={applicationTypes}
            onSuccess={async () => {
              await fetchData(); // Anında güncelle
              setShowPanel(false);
            }}
            onCancel={() => setShowPanel(false)}
          />
        </SlideOverPanel>
      </div>
      ){/* Başvuru Türü Ekle Modalı */}
      {showTypeModal && (
        <TagModal
          onClose={() => {
            setShowTypeModal(false);
            setAddTypeError(""); // Modal kapandığında hata mesajını temizle
          }}
          onAdd={handleAddType}
          loading={addTypeLoading}
          error={addTypeError}
          tags={[]}
          title="Başvuru Türü Ekle"
        />
      )}
    </>
  );
}
