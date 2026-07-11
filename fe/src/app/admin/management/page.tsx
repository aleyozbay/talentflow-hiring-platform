"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Crud from "@/components/crud/Crud";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import BaseApiService from "@/services/base/BaseApiService";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { usePagination } from "@/hooks/usePagination";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { columns, filterConfig } from "@/constants/TableConfig";

const baseApi = new BaseApiService();

type ManagementType =
  | "application-type"
  | "evaluation-group"
  | "question-group"
  | "tag";

interface ManagementItem {
  id: number;
  name: string;
  type: ManagementType;
  typeName: string;
  uniqueKey?: string;
}

export default function ManagementPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [data, setData] = useState<ManagementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );

  const [showAddPanel, setShowAddPanel] = useState(false);
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [editingItem, setEditingItem] = useState<ManagementItem | null>(null);
  const [selectedType, setSelectedType] = useState<ManagementType | "">("");
  const [itemName, setItemName] = useState("");
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");

  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const paginationKey = "managementPage";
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

  const typeConfigs = {
    "application-type": {
      endpoint: "/application-type",
      label: "Başvuru Türü",
      createEndpoint: "/application-type/create",
      deleteEndpoint: "/application-type/delete",
      updateEndpoint: "/application-type/update",
    },
    "evaluation-group": {
      endpoint: "/evaluation-group",
      label: "Değerlendirme Grubu",
      createEndpoint: "/evaluation-group/create",
      deleteEndpoint: "/evaluation-group/delete",
      updateEndpoint: "/evaluation-group/update",
    },
    "question-group": {
      endpoint: "/question-group",
      label: "Soru Grubu",
      createEndpoint: "/question-group/create",
      deleteEndpoint: "/question-group/delete",
      updateEndpoint: "/question-group/update",
    },
    tag: {
      endpoint: "/labels",
      label: "Etiket",
      createEndpoint: "/labels/create",
      deleteEndpoint: "/labels/delete",
      updateEndpoint: "/labels/update",
    },
  };

  // Backend type'larını frontend type'larına çevir
  const typeMapping: Record<string, ManagementType> = {
    APPLICATION_TYPE: "application-type",
    EVALUATION_GROUP: "evaluation-group",
    QUESTION_GROUP: "question-group",
    LABEL: "tag",
  };

  const frontendToBackendType: Record<ManagementType, string> = {
    "application-type": "APPLICATION_TYPE",
    "evaluation-group": "EVALUATION_GROUP",
    "question-group": "QUESTION_GROUP",
    tag: "LABEL",
  };

  const mapBackendType = (backendType: string): ManagementType => {
    return typeMapping[backendType] || ("tag" as ManagementType);
  };

  const fetchAllData = useCallback(
    async (currentFilters?: Record<string, string>) => {
      setLoading(true);
      try {
        // Filtreleri backend formatına çevir
        const activeFilters = currentFilters ?? appliedFilters;
        const queryFilters: any = {};
        if (activeFilters.name) {
          queryFilters.name = activeFilters.name;
        }
        if (activeFilters.typeName) {
          const backendType =
            frontendToBackendType[activeFilters.typeName as ManagementType];
          queryFilters.typeName = backendType || activeFilters.typeName;
        }

        const res = await baseApi.getAllWithPagination<any>(
          "/mixed-entities",
          {
            page: page,
            size: pageSize,
            sortBy: sortBy,
            sortDirection: sortDirection as "asc" | "desc",
          },
          Object.keys(queryFilters).length > 0 ? queryFilters : undefined,
        );

        if (res.success && res.data) {
          // Spring Page format'ından content array'ini al
          const content = res.data.content || res.data;
          const items = (Array.isArray(content) ? content : []).map(
            (item: any) => {
              const mappedType = mapBackendType(item.typeName); // Use typeName (raw) for mapping
              return {
                id: item.id,
                name: item.name, // Use name field directly
                type: mappedType,
                typeName: item.type, // Use type (Turkish label) for display
                uniqueKey: `${mappedType}-${item.id}`,
              };
            },
          );

          // Frontend filtre: type seçiliyse uygula (backend'de typeName filtresi yoksa)
          let filteredItems = items;
          const activeFilters = currentFilters ?? appliedFilters;
          if (activeFilters.typeName && activeFilters.typeName.trim()) {
            const typeMapping: Record<string, ManagementType> = {
              "application-type": "application-type",
              "evaluation-group": "evaluation-group",
              "question-group": "question-group",
              tag: "tag",
            };
            const selectedType =
              typeMapping[activeFilters.typeName] ||
              (activeFilters.typeName as ManagementType);
            filteredItems = filteredItems.filter(
              (item) => item.type === selectedType,
            );
          }

          setData(filteredItems);
          setTotalElements(res.data.totalElements || filteredItems.length);
          setTotalPages(res.data.totalPages || 1);
        } else {
          setData([]);
          setTotalElements(0);
          setTotalPages(0);
        }
      } catch (err: any) {
        console.error("Veriler alınamadı:", err);
        setError(formatErrorMessage(err));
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
    fetchAllData();
  }, [appliedFilters, fetchAllData, page, pageSize, sortBy, sortDirection]);

  // Filtre değişince sayfa başa dönsün (sadece filtre butonuna basınca)
  const handleFilterApply = (currentFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(currentFilters || filters);
  };

  const handleAdd = async () => {
    if (!selectedType || !itemName.trim()) {
      setAddError("Lütfen tür seçin ve isim girin.");
      return;
    }

    setAddLoading(true);
    setAddError("");

    try {
      const config = typeConfigs[selectedType];
      const payload =
        selectedType === "application-type"
          ? { typeName: itemName.trim() }
          : { name: itemName.trim() };

      const res = await baseApi.post(config.createEndpoint, payload);

      if (res.success) {
        showToast(`${config.label} başarıyla eklendi!`, "success");
        setShowAddPanel(false);
        setItemName("");
        setSelectedType("");
        fetchAllData();
      } else {
        setAddError(res.message || "Eklenirken bir hata oluştu.");
      }
    } catch (err: any) {
      setAddError(err.message || "Eklenirken bir hata oluştu.");
    } finally {
      setAddLoading(false);
    }
  };

  const handleDelete = async (item: ManagementItem) => {
    try {
      let controlResponse;
      if (item.type === "tag") {
        controlResponse = await baseApi.get(`/labels/deleteControl/${item.id}`);
      } else {
        controlResponse = await baseApi.get(
          `/${item.type}/deleteControl/${item.id}`,
        );
      }
      const controlResult = await controlResponse.json();
      console.log(
        "Delete control result:",
        controlResult.success,
        controlResult.data,
      );
      if (controlResult !== true) {
        showToast(
          `${item.typeName} "${item.name}" kullanıldığı için silinemez.`,
          "error",
        );
        return;
      }
    } catch (err: any) {
      showToast(
        err.message || "Silme kontrolü sırasında hata oluştu.",
        "error",
      );
      return;
    }
    console.log("Deleting item:", item);
    confirmAlert({
      title: "Silme Onayı",
      message: `${item.typeName} "${item.name}" silmek istediğinize emin misiniz?`,
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              const config = typeConfigs[item.type];
              const res = await baseApi.delete(config.deleteEndpoint, item.id);

              if (res.success) {
                showToast(`${item.typeName} başarıyla silindi.`, "success");
                fetchAllData();
              } else {
                showToast(
                  res.message || "Silme sırasında hata oluştu.",
                  "error",
                );
              }
            } catch (err: any) {
              showToast(err.message || "Silme sırasında hata oluştu.", "error");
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

  const handleEdit = (item: ManagementItem) => {
    setEditingItem(item);
    setItemName(item.name);
    setSelectedType(item.type);
    setShowEditPanel(true);
    setAddError("");
  };

  const handleUpdate = async () => {
    if (!editingItem || !itemName.trim()) {
      setAddError("Lütfen isim girin.");
      return;
    }

    setAddLoading(true);
    setAddError("");

    try {
      const config = typeConfigs[editingItem.type];
      // application-type için typeName, diğerleri için name gönder
      const payload =
        editingItem.type === "application-type"
          ? { id: editingItem.id, typeName: itemName.trim() }
          : { id: editingItem.id, name: itemName.trim() };

      const res = await baseApi.put(config.updateEndpoint, payload);

      if (res.success) {
        showToast(`${config.label} başarıyla güncellendi!`, "success");
        setShowEditPanel(false);
        setEditingItem(null);
        setItemName("");
        setSelectedType("");
        fetchAllData();
      } else {
        setAddError(res.message || "Güncellenirken bir hata oluştu.");
      }
    } catch (err: any) {
      setAddError(err.message || "Güncellenirken bir hata oluştu.");
    } finally {
      setAddLoading(false);
    }
  };

  return (
    <>
      <Crud
        title="Genel Tanımlama"
        columns={columns.managementPage}
        data={data}
        filters={filters}
        setFilters={setFilters}
        serverSideFiltering={true}
        filterConfig={filterConfig.managementPage}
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
          fetchAllData();
        }}
        filterButton={{
          show: true,
          label: "Uygula",
          onClick: handleFilterApply,
        }}
        deleteButton={{
          show: true,
          onClick: (item) => handleDelete(item as ManagementItem),
        }}
        viewButton={{
          label: "Düzenle",
          show: true,
          onClick: (item) => handleEdit(item as ManagementItem),
        }}
        exportButton={{
          show: true,
          label: "Dışa Aktar",
          onClick: async () => {},
          typeKey: "mixedentity",
          exportConfigKey: "managementPage",
        }}
        addButton={{
          show: true,
          label: "Ekle",
          onClick: () => setShowAddPanel(true),
        }}
      />

      <SlideOverPanel
        open={showAddPanel}
        onClose={() => {
          setShowAddPanel(false);
          setItemName("");
          setSelectedType("");
          setAddError("");
        }}
        title="Yeni Öğe Ekle"
      >
        <div className="space-y-4">
          <InputField
            label="Tür Seçin"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as ManagementType)}
            type={InputType.SELECT}
            id="itemType"
            options={[
              { value: "application-type", label: "Başvuru Türü" },
              { value: "evaluation-group", label: "Değerlendirme Grubu" },
              { value: "question-group", label: "Soru Grubu" },
              { value: "tag", label: "Etiket" },
            ]}
          />

          <InputField
            label="İsim"
            placeholder="İsim giriniz"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            type={InputType.TEXT}
            id="itemName"
          />

          {addError && (
            <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
              {addError}
            </div>
          )}

          <div className="flex gap-2 pt-4 justify-center">
            <button
              onClick={() => {
                setShowAddPanel(false);
                setItemName("");
                setSelectedType("");
                setAddError("");
              }}
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-gray-600 text-white hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
              disabled={addLoading}
            >
              İptal
            </button>
            <button
              onClick={handleAdd}
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
              disabled={addLoading || !selectedType || !itemName.trim()}
            >
              {addLoading ? "Ekleniyor..." : "Ekle"}
            </button>
          </div>
        </div>
      </SlideOverPanel>

      <SlideOverPanel
        open={showEditPanel}
        onClose={() => {
          setShowEditPanel(false);
          setEditingItem(null);
          setItemName("");
          setSelectedType("");
          setAddError("");
        }}
        title="Öğe Düzenle"
      >
        <div className="space-y-4">
          <InputField
            label="Tür"
            value={editingItem ? typeConfigs[editingItem.type].label : ""}
            onChange={() => {}}
            type={InputType.TEXT}
            id="itemTypeEdit"
            disabled={true}
          />

          <InputField
            label="İsim"
            placeholder="İsim giriniz"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            type={InputType.TEXT}
            id="itemNameEdit"
          />

          {addError && (
            <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
              {addError}
            </div>
          )}

          <div className="flex gap-2 pt-4 justify-center">
            <button
              onClick={() => {
                setShowEditPanel(false);
                setEditingItem(null);
                setItemName("");
                setSelectedType("");
                setAddError("");
              }}
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-gray-600 text-white hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
              disabled={addLoading}
            >
              İptal
            </button>
            <button
              onClick={handleUpdate}
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
              disabled={
                addLoading || !itemName.trim() || itemName === editingItem?.name
              }
            >
              {addLoading ? "Güncelleniyor..." : "Güncelle"}
            </button>
          </div>
        </div>
      </SlideOverPanel>
    </>
  );
}
