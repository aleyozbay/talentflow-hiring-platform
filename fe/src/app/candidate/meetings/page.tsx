"use client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Video } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store";
import { setPage } from "@/store/paginationSlice";
import Crud from "@/components/crud/Crud";
import { columns, filterConfig } from "@/constants/TableConfig";
import CandidateService from "@/services/base/CandidateService";
import { usePagination } from "@/hooks/usePagination";
import { useToast } from "@/components/ui/toast/Toast";
import { ErrorState, LoadingState } from "@/components/ui/StateComponents";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { AuthError } from "@/types/ApiErrors";
import { logout } from "@/services/Auth";

interface CandidateMeeting {
  id: number;
  title: string | number;
  topic?: string | number; // Maps to meetingNote/title from backend
  date: string;
  status?: string;
  type?: string;
  url?: string;
}

export default function CandidateMeetingsPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const paginationKey = "candidateMeetingsPage";

  const currentPage = useSelector(
    (state: RootState) => state.pagination[paginationKey] || 1,
  );

  const [meetings, setMeetings] = useState<CandidateMeeting[]>([]);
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

  const fetchCandidateMeetings = useCallback(
    async (currentFilters?: Record<string, string>) => {
      try {
        setLoading(true);
        setFetchError("");
        const role = localStorage.getItem("userRole");
        const candidateId = localStorage.getItem("userId");

        if (!candidateId || role !== "candidate") {
          setMeetings([]);
          return;
        }

        const activeFilters = currentFilters ?? appliedFilters;
        const queryFilters: Record<string, string | number> = {};

        if (activeFilters?.topic) {
          queryFilters.meetingNote = activeFilters.topic;
        }
        if (activeFilters?.date) {
          queryFilters.date = activeFilters.date;
        }
        if (activeFilters?.url) {
          queryFilters.url = activeFilters.url;
        }

        const res = await CandidateService.getMeetings(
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
          // Treat res.data as unknown, try to extract an array from .data or .content or if it's already an array
          let raw: unknown = res.data;

          let meetingArray: unknown[];
          if (Array.isArray(raw)) {
            meetingArray = raw as unknown[];
          } else if (raw && typeof raw === "object") {
            const rawObj = raw as Record<string, unknown>;
            if (Array.isArray(rawObj.data))
              meetingArray = rawObj.data as unknown[];
            else if (Array.isArray(rawObj.content))
              meetingArray = rawObj.content as unknown[];
            else meetingArray = [raw];
          } else {
            meetingArray = [raw];
          }

          const normalizedMeetings: CandidateMeeting[] = meetingArray.map(
            (m) => {
              const obj = (m || {}) as Record<string, unknown>;
              const id =
                typeof obj["meetingId"] === "number"
                  ? (obj["meetingId"] as number)
                  : typeof obj["id"] === "number"
                    ? (obj["id"] as number)
                    : 0;
              const title = (
                typeof obj["topic"] === "string"
                  ? (obj["topic"] as string)
                  : typeof obj["meetingNote"] === "string"
                    ? (obj["meetingNote"] as string)
                    : typeof obj["title"] === "string"
                      ? (obj["title"] as string)
                      : undefined
              ) as string | undefined;
              const date =
                typeof obj["date"] === "string"
                  ? (obj["date"] as string)
                  : typeof obj["startDate"] === "string"
                    ? (obj["startDate"] as string)
                    : typeof obj["created_at"] === "string"
                      ? (obj["created_at"] as string)
                      : new Date().toISOString();
              const url =
                typeof obj["meetingUrl"] === "string"
                  ? (obj["meetingUrl"] as string)
                  : typeof obj["url"] === "string"
                    ? (obj["url"] as string)
                    : undefined;
              const status =
                typeof obj["status"] === "string"
                  ? (obj["status"] as string)
                  : undefined;
              const type =
                typeof obj["type"] === "string"
                  ? (obj["type"] as string)
                  : undefined;
              return {
                id,
                title,
                topic: title, // Add topic field for table config compatibility
                date,
                url,
                status,
                type,
              } as CandidateMeeting;
            },
          );

          // total / pages extraction
          let total: number | undefined;
          let pages: number | undefined;

          if (Array.isArray(meetingArray) && meetingArray.length > 0) {
            let possibleContainer: Record<string, unknown> | undefined;
            if (
              res.data &&
              typeof res.data === "object" &&
              !Array.isArray(res.data)
            ) {
              possibleContainer = res.data as Record<string, unknown>;
            }
            if (possibleContainer && typeof possibleContainer === "object") {
              if (typeof possibleContainer["totalElements"] === "number")
                total = possibleContainer["totalElements"] as number;
              if (typeof possibleContainer["totalPages"] === "number")
                pages = possibleContainer["totalPages"] as number;
            }
          }
          if (total === undefined)
            total =
              typeof res.totalCount === "number"
                ? (res.totalCount as number)
                : meetingArray.length;
          if (pages === undefined)
            pages =
              typeof res.totalPages === "number"
                ? (res.totalPages as number)
                : total
                  ? Math.ceil(total / pageSize)
                  : 0;

          setMeetings(normalizedMeetings);
          setTotalElements(total ?? 0);
          setTotalPages(pages ?? 0);
        } else {
          setMeetings([]);
          setTotalElements(0);
          setTotalPages(0);
        }
      } catch (err) {
        console.error("Toplantılar alınamadı:", err);
        if (err instanceof AuthError) {
          logout(router);
          return;
        }
        setFetchError(formatErrorMessage(err));
        setMeetings([]);
        setTotalElements(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters, page, pageSize, sortBy, sortDirection],
  );

  useEffect(() => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
  }, [dispatch, paginationKey]);

  useEffect(() => {
    fetchCandidateMeetings();
  }, [
    fetchCandidateMeetings,
    page,
    pageSize,
    sortBy,
    sortDirection,
    appliedFilters,
  ]);

  // Dinamik filter config
  const dynamicFilterConfig = useMemo(() => {
    const statusOptions = Array.from(
      new Set(meetings.map((m) => m.status).filter(Boolean)),
    ).map((s) => ({ value: s, label: s }));

    const base =
      (filterConfig && (filterConfig as any).candidateMeetingsPage) || [];
    return base.map((cfg: any) => {
      if (cfg && cfg.name === "status") {
        return {
          ...cfg,
          options: [{ value: "", label: "Tümü" }, ...statusOptions],
        };
      }
      return cfg;
    });
  }, [meetings]);

  const handleFilterApply = (currentFilters?: Record<string, string>) => {
    dispatch(setPage({ key: paginationKey, page: 1 }));
    setPaginationPage(0);
    setAppliedFilters(currentFilters || filters);
  };

  const handleJoinMeeting = (meeting: CandidateMeeting) => {
    router.push(`/candidate/meetings/${meeting.id}/join`);
  };

  // Show loading state
  if (
    loading &&
    meetings.length === 0 &&
    Object.keys(appliedFilters || {}).length === 0
  ) {
    return <LoadingState message="Toplantılar yükleniyor..." />;
  }

  // Show error state
  if (
    fetchError &&
    meetings.length === 0 &&
    Object.keys(appliedFilters || {}).length === 0
  ) {
    return (
      <ErrorState
        error={fetchError}
        onRetry={() => {
          setFetchError("");
          fetchCandidateMeetings(appliedFilters);
        }}
      />
    );
  }

  return (
    <Crud
      title="Toplantılarım"
      columns={columns.candidateMeetingsPage}
      data={meetings}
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
      joinButton={{
        show: true,
        icon: <Video size={16} />,
        onClick: (item) => handleJoinMeeting(item),
      }}
    />
  );
}
