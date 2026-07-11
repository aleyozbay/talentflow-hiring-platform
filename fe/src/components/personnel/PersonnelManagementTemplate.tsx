"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import Crud from "@/components/crud/Crud";
import { filterConfig, columns } from "@/constants/TableConfig";
import PersonnelService from "@/services/base/PersonnelService";
import CandidateMultiForm from "@/components/modal/CandidateMultiform";
import Modal from "@/components/modal/Modal";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import { Button } from "@/components/ui/buttons/Button";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { usePagination } from "@/hooks/usePagination";
import { useToast } from "@/components/ui/toast/Toast";

type ConfirmationState = {
  open: boolean;
  title: string;
  message: string;
  onConfirm: null | (() => Promise<void>);
};

export default function PersonnelManagementTemplate() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const paginationKey = "personnelPage";
  const currentPage = useSelector(
    (state: RootState) => state.pagination[paginationKey] || 1,
  );

  const {
    pagination,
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

  const [data, setData] = useState<any[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationState>({
    open: false,
    title: "",
    message: "",
    onConfirm: null,
  });
  const [confirmLoading, setConfirmLoading] = useState(false);

  const fetchPersonnelData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await PersonnelService.getPersonnelWithPagination(
        { page, size: pageSize, sortBy, sortDirection },
        appliedFilters,
      );

      if (response.success && response.data) {
        const items = (response.data.content || []).map((item: any) => ({
          id: item.id,
          firstName: item.firstName,
          lastName: item.lastName,
          email: item.email,
          phone: item.phone,
          role: item.role,
        }));

        setData(items);
        setTotalElements(response.data.totalElements || 0);
        setTotalPages(response.data.totalPages || 0);
      } else {
        setError(response.message || "Personel verileri yüklenemedi.");
        setData([]);
        setTotalElements(0);
        setTotalPages(0);
      }
    } catch (err) {
      const errorMsg = formatErrorMessage(
        err,
        "Personel verisi yüklenirken bir hata oluştu.",
      );
      setError(errorMsg);
      setData([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortBy, sortDirection, appliedFilters]);

  useEffect(() => {
    fetchPersonnelData();
  }, [fetchPersonnelData]);

  const handleFilterApply = (newFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(newFilters || filters);
  };

  const openConfirmation = (
    title: string,
    message: string,
    onConfirm: () => Promise<void>,
  ) => {
    setConfirmation({
      open: true,
      title,
      message,
      onConfirm,
    });
  };

  const closeConfirmation = () => {
    if (confirmLoading) return;
    setConfirmation({
      open: false,
      title: "",
      message: "",
      onConfirm: null,
    });
  };

  const handleConfirm = async () => {
    if (!confirmation.onConfirm) return;

    setConfirmLoading(true);
    try {
      await confirmation.onConfirm();
      setConfirmation({
        open: false,
        title: "",
        message: "",
        onConfirm: null,
      });
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleDelete = (item: any) => {
    openConfirmation(
      "Silme Onayı",
      `"${item.firstName} ${item.lastName}" kaydını silmek istediğinize emin misiniz?`,
      async () => {
        try {
          await PersonnelService.delete("/personnel/delete", item.id);
          showToast(`"${item.firstName} ${item.lastName}" silindi.`, "success");
          fetchPersonnelData();
        } catch (error) {
          showToast(
            formatErrorMessage(error, "Silme işlemi sırasında hata oluştu."),
            "error",
          );
        }
      },
    );
  };

  const handleSetRole = (item: any) => {
    openConfirmation(
      "Admin Yetkisi Ver",
      `"${item.firstName} ${item.lastName}" kullanıcısına admin yetkisi vermek istediğinize emin misiniz?`,
      async () => {
        try {
          const response = await PersonnelService.setRole(item.id);
          if (response.success) {
            showToast(
              `"${item.firstName} ${item.lastName}" admin yetkisi verildi.`,
              "success",
            );
            fetchPersonnelData();
          } else {
            showToast(response.message || "Yetki verme işlemi başarısız.", "error");
          }
        } catch (error) {
          showToast(
            formatErrorMessage(error, "Yetki verme işlemi sırasında hata oluştu."),
            "error",
          );
        }
      },
    );
  };

  const handleRemoveRole = (item: any) => {
    openConfirmation(
      "Admin Yetkisini Geri Al",
      `"${item.firstName} ${item.lastName}" kullanıcısının admin yetkisini geri almak istediğinize emin misiniz?`,
      async () => {
        try {
          const response = await PersonnelService.removeAdminRole(item.id);
          if (response.success) {
            showToast(
              `"${item.firstName} ${item.lastName}" admin yetkisi geri alındı.`,
              "success",
            );
            fetchPersonnelData();
          } else {
            showToast(response.message || "Yetki geri alma işlemi başarısız.", "error");
          }
        } catch (error) {
          showToast(
            formatErrorMessage(error, "Yetki geri alma işlemi sırasında hata oluştu."),
            "error",
          );
        }
      },
    );
  };

  return (
    <div className="p-0">
      <SlideOverPanel
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Personel Ekle"
      >
        <CandidateMultiForm
          onSuccess={() => {
            setShowModal(false);
            fetchPersonnelData();
          }}
          onCancel={() => setShowModal(false)}
        />
      </SlideOverPanel>

      <Modal
        open={confirmation.open}
        onClose={closeConfirmation}
        title={confirmation.title}
      >
        <p className="text-sm text-gray-700">{confirmation.message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="cancel"
            onClick={closeConfirmation}
            disabled={confirmLoading}
          >
            Hayır
          </Button>
          <Button
            type="button"
            variant="save"
            onClick={handleConfirm}
            isLoading={confirmLoading}
            disabled={confirmLoading}
          >
            Evet
          </Button>
        </div>
      </Modal>

      <Crud
        title="Personel Yönetimi"
        columns={columns.personnelPage}
        data={data}
        filters={filters}
        setFilters={setFilters}
        serverSideFiltering={true}
        filterConfig={filterConfig.personnelPage}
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
          fetchPersonnelData();
        }}
        addButton={{
          show: true,
          label: "Ekle",
          onClick: () => setShowModal(true),
        }}
        exportButton={{
          show: true,
          label: "Dışa Aktar",
          onClick: async () => {},
          typeKey: "personnel",
          exportConfigKey: "personnelPage",
        }}
        filterButton={{
          show: true,
          label: "Uygula",
          onClick: handleFilterApply,
        }}
        viewButton={{
          show: true,
          label: "Görüntüle",
          onClick: (item) => router.push(`/admin/personnel/read/${item.id}`),
        }}
        setRoleButton={{
          show: true,
          label: "Admin Yetkisi Ver",
          onClick: handleSetRole,
        }}
        removeRoleButton={{
          show: true,
          label: "Admin Yetkisini Geri Al",
          onClick: handleRemoveRole,
        }}
        deleteButton={{
          show: true,
          label: "Sil",
          onClick: handleDelete,
        }}
      />
    </div>
  );
}
