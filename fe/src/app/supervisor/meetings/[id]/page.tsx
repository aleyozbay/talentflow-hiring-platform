"use client";
import React, { useEffect, useState } from "react";
import Crud from "@/components/crud/Crud";
import { columns, filterConfig } from "@/constants/TableConfig";
import { useRouter } from "next/navigation";
import PersonnelService from "@/services/base/PersonnelService";
import BaseApiService from "@/services/base/BaseApiService";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

interface SupervisorMeeting {
  id: number;
  topic: string | number;
  date: string;
  url?: string;
  attendeeNames?: string;
}

export default function SupervisorMeetingsPage() {
  const [meetings, setMeetings] = useState<SupervisorMeeting[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchSupervisorMeetings = async () => {
      try {
        setLoading(true);
        const role = localStorage.getItem("userRole");
        const supervisorId = localStorage.getItem("userId");
        if (!supervisorId || (role !== "supervisor" && role !== "personel")) {
          setMeetings([]);
          return;
        }

        const res = await PersonnelService.getMeetings(Number(supervisorId));

        if (res.success && res.data) {
          let meetingData: any = res.data;
          if (!Array.isArray(meetingData)) {
            meetingData = meetingData?.data ||
              meetingData?.content || [meetingData];
          }

          const normalizedMeetings: SupervisorMeeting[] = meetingData.map(
            (m: any) => {
              // Katılımcı isimlerini birleştir
              let attendeeNames = "-";
              if (Array.isArray(m.personnelList)) {
                attendeeNames = m.personnelList
                  .map((p: any) => `${p.firstName} ${p.lastName}`)
                  .join(", ");
              } else if (Array.isArray(m.attendees)) {
                attendeeNames = m.attendees.map((a: any) => a.name).join(", ");
              } else if (m.attendeeNames) {
                attendeeNames = m.attendeeNames;
              }

              return {
                id: m.meetingId ?? m.id,
                topic: m.meetingNote,
                date:
                  m.date ||
                  m.startDate ||
                  m.created_at ||
                  new Date().toISOString(),
                url: m.meetingUrl,
                attendeeNames,
              };
            },
          );

          setMeetings(normalizedMeetings);
        } else {
          setMeetings([]);
        }
      } catch (err) {
        console.error("Toplantılar alınamadı:", err);
        alert(formatErrorMessage(err));
        setMeetings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSupervisorMeetings();
  }, []);

  const handleJoinMeeting = (meeting: SupervisorMeeting) => {
    router.push(`/supervisor/meetings/${meeting.id}/join`);
  };

  return (
    <div className="w-full px-2 p-0 relative pb-16 min-h-[600px] overflow-auto">
      <Crud
        title="Toplantılarım"
        columns={columns.supervisorMeetingsPage}
        data={meetings}
        filters={filters}
        setFilters={setFilters}
        filterConfig={filterConfig.supervisorMeetingsPage}
        currentPage={1}
        totalPages={1}
        onPageChange={() => {}}
        loading={loading}
        addButton={{
          show: true,
          label: "Ekle",
          onClick: () => router.push("/supervisor/meetings/new"),
        }}
        exportButton={{
          show: true,
          label: "Dışa Aktar",
          onClick: async () => {},
          typeKey: "meeting",
          exportConfigKey: "supervisorMeetingsPage",
        }}
        joinButton={{
          show: true,
          label: "Katıl",
          onClick: (item) => handleJoinMeeting(item),
        }}
      />
    </div>
  );
}
