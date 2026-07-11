"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { Video } from "lucide-react";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import Crud from "@/components/crud/Crud";
import { columns, filterConfig } from "@/constants/TableConfig";
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { usePagination } from "@/hooks/usePagination";
import MeetingService from "@/services/base/MeetingService";
import PersonnelService from "@/services/base/PersonnelService";

interface MeetingManagementTemplateProps {
  role: "admin" | "supervisor";
}

// Helper function to truncate text
const truncateText = (text: string, maxLength: number = 50): string => {
  if (!text) return text;
  return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
};

export default function MeetingManagementTemplate({
  role,
}: MeetingManagementTemplateProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const dispatch = useDispatch();
  const paginationKey =
    role === "admin" ? "meetingsPage" : "supervisorMeetingsPage";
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

  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>(
    {},
  );
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const searchParams = useSearchParams();
  const candidateIdParam = searchParams.get("candidateId");

  const fetchMeetings = useCallback(
    async (currentFilters?: Record<string, string>) => {
      setLoading(true);
      try {
        if (role === "admin") {
          const queryFilters: any = {};
          const activeFilters = currentFilters ?? appliedFilters;
          if (activeFilters) {
            Object.keys(activeFilters).forEach((key) => {
              if (activeFilters[key]) {
                if (key === "date") {
                  queryFilters["meetingDateFrom"] =
                    activeFilters[key] + "T00:00:00";
                  queryFilters["meetingDateTo"] =
                    activeFilters[key] + "T23:59:59";
                } else {
                  queryFilters[key] = activeFilters[key];
                }
              }
            });
          }
          const res = await MeetingService.getMeetingsWithPagination(
            { page, size: pageSize, sortBy, sortDirection },
            Object.keys(queryFilters).length > 0 ? queryFilters : undefined,
          );
          if (res.success && res.data) {
            const payload = res.data as any;
            const content = Array.isArray(payload)
              ? payload
              : payload?.content || [];
            const processedData = content.map((m: any) => {
              const attendeeNamesRaw = Array.isArray(m.personnelList)
                ? m.personnelList
                    .map((p: any) => `${p.firstName} ${p.lastName}`)
                    .join(", ")
                : "-";
              return {
                id: m.id,
                date: m.meetingDate || "",
                topic: truncateText(m.meetingNote || "-", 50),
                url: truncateText(m.meetingUrl || "-", 50),
                attendeeNames: truncateText(attendeeNamesRaw, 50),
                candidateId: Array.isArray(m.personnelList)
                  ? m.personnelList.find((p: any) => p.role === "ROLE_ADAY")?.id
                  : null,
              };
            });
            const total =
              (payload &&
              typeof payload === "object" &&
              "totalElements" in payload
                ? payload.totalElements
                : undefined) ??
              res.totalCount ??
              content.length;
            const pages =
              (payload && typeof payload === "object" && "totalPages" in payload
                ? payload.totalPages
                : undefined) ??
              res.totalPages ??
              (total ? Math.ceil(total / pageSize) : 0);
            setData(processedData);
            setTotalElements(total ?? 0);
            setTotalPages(pages ?? 0);
          }
        } else {
          // Supervisor logic
          const supervisorId = localStorage.getItem("userId");
          if (!supervisorId) return;

          const queryFilters: any = {};
          const activeFilters = currentFilters ?? appliedFilters;
          if (activeFilters) {
            Object.keys(activeFilters).forEach((key) => {
              if (activeFilters[key]) {
                if (key === "date") {
                  queryFilters["meetingDateFrom"] =
                    activeFilters[key] + "T00:00:00";
                  queryFilters["meetingDateTo"] =
                    activeFilters[key] + "T23:59:59";
                }
                // topic'i meetingNote'a map et (MeetingFilterDTO için)
                else if (key === "topic") {
                  queryFilters.meetingNote = activeFilters[key];
                }
                // Diğer filtreler (attendeeNames, url) direkt gönderiliyor
                else {
                  queryFilters[key] = activeFilters[key];
                }
              }
            });
          }

          const res = await PersonnelService.getMeetings(
            Number(supervisorId),
            { page, size: pageSize, sortBy, sortDirection },
            Object.keys(queryFilters).length > 0 ? queryFilters : undefined,
          );

          if (res.success && res.data) {
            let meetingData: any = res.data;

            // Handle pagination response
            const content = Array.isArray(meetingData)
              ? meetingData
              : meetingData?.content || meetingData?.data || [meetingData];

            const normalized = content.map((m: any) => {
              const attendeeNamesRaw = Array.isArray(m.personnel)
                ? m.personnel
                    .map((p: any) => `${p.firstName} ${p.lastName}`)
                    .join(", ")
                : "Belirtilmemiş";
              const candidateId = Array.isArray(m.personnel)
                ? m.personnel.find((p: any) => p.role === "ROLE_ADAY")?.id
                : null;
              return {
                id: m.meetingId ?? m.id,
                date: m.meetingDate || "",
                topic: truncateText(m.meetingNote || "-", 50),
                url: truncateText(m.meetingUrl || "-", 50),
                attendeeNames: truncateText(attendeeNamesRaw, 50),
                candidateId,
              };
            });

            const total =
              meetingData?.totalElements ?? res.totalCount ?? normalized.length;
            const pages =
              meetingData?.totalPages ??
              res.totalPages ??
              (total ? Math.ceil(total / pageSize) : 0);

            setData(normalized);
            setTotalElements(total ?? 0);
            setTotalPages(pages ?? 0);
          }
        }
      } catch (error) {
        const errorMsg = formatErrorMessage(
          error,
          "Toplantılar alınırken bir hata oluştu.",
        );
        setError(errorMsg);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters, page, pageSize, role, sortBy, sortDirection],
  );

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings, page, pageSize, sortBy, sortDirection, appliedFilters]);

  const handleFilterApply = (newFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(newFilters || filters);
  };

  const handleDelete = async (row: any) => {
    confirmAlert({
      title: "Silme Onayı",
      message: "Bu toplantıyı silmek istediğinizden emin misiniz?",
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              const res = await MeetingService.deleteMeeting(row.id);
              if (res.success) {
                showToast("Toplantı başarıyla silindi!");
                fetchMeetings();
              } else {
                showToast(res.message || "Toplantı silinemedi.");
              }
            } catch (_err) {
              showToast("Bir hata oluştu.");
            }
          },
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  const handleJoin = (item: any) => {
    const candidateId = item.candidateId;
    const path = window.location.pathname;
    const joinLink = path.includes("my-meetings")
      ? `/admin/meetings/my-meetings/${item.id}/join?candidateId=${candidateId}&token=${Math.random().toString(36).slice(2)}`
      : path.includes("admin")
        ? `/admin/meetings/${item.id}/join?candidateId=${candidateId}&token=${Math.random().toString(36).slice(2)}`
        : `/supervisor/meetings/${item.id}/join${candidateId ? `?candidateId=${candidateId}` : ""}`;
    router.push(joinLink);
  };

  return (
    <>
      <Crud
        title={role === "admin" ? "Toplantı Yönetimi" : "Toplantılarım"}
        columns={
          role === "admin"
            ? columns.meetingsPage
            : columns.supervisorMeetingsPage
        }
        data={data}
        filters={filters}
        setFilters={setFilters}
        serverSideFiltering={true}
        filterConfig={
          role === "admin"
            ? filterConfig.meetingsPage
            : filterConfig.supervisorMeetingsPage
        }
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
          fetchMeetings();
        }}
        addButton={
          role === "admin"
            ? {
                show: true,
                label: "Ekle",
                onClick: () => router.push("/admin/meetings/new"),
              }
            : undefined
        }
        exportButton={{
          show: role === "admin",
          label: "Dışa Aktar",
          onClick: async () => {},
          typeKey: "meeting",
          exportConfigKey: "meetingsPage",
          userId: undefined,
        }}
        filterButton={{
          show: true,
          label: "Uygula",
          onClick: handleFilterApply,
        }}
        viewButton={
          role === "admin"
            ? {
                show: true,
                label: "Görüntüle",
                onClick: (row) => {
                  const path = window.location.pathname;
                  if (path.includes("admin")) {
                    if (role == "admin") {
                      router.push(`/admin/meetings/${row.id}/edit`);
                    } else {
                      router.push(`/admin/meetings/my-meetings/${row.id}/edit`);
                    }
                  } else {
                    router.push(`/supervisor/meetings/${row.id}/edit`);
                  }
                },
                variant: "secondary",
                size: "sm",
              }
            : undefined
        }
        joinButton={{
          show: true,
          label: "Katıl",
          icon: <Video size={16} />,
          onClick: (item) => handleJoin(item),
        }}
        deleteButton={
          role === "admin"
            ? {
                show: true,
                label: "Sil",
                onClick: handleDelete,
              }
            : undefined
        }
      />
    </>
  );
}
