"use client";
import React, { useEffect, useState, useCallback } from "react";
import { Panel } from "@/components/tabs/Tabs";
import CandidateService from "@/services/base/CandidateService";
import Pagination from "@/components/ui/Pagination";
import { formatDate } from "@/utils/dateFormat";

type MeetingsTabProps = {
  candidateId: string;
};

export default function CandidateMeetingsTab({ candidateId }: MeetingsTabProps) {
  const [assignedMeetings, setAssignedMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination and Filtering State
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [meetingNoteFilter, setMeetingNoteFilter] = useState("");

  const fetchAssignedMeetings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await CandidateService.getMeetings(candidateId,
        { page: currentPage, size: pageSize },
        { meetingNote: meetingNoteFilter }
      );

      if (res.success && res.data) {
        let meetingData: any = res.data;

        if (meetingData.content) {
          setTotalElements(meetingData.totalElements);
          setTotalPages(meetingData.totalPages);
          meetingData = meetingData.content;
        }

        setAssignedMeetings(Array.isArray(meetingData) ? meetingData : []);
      } else {
        setAssignedMeetings([]);
      }
    } catch (error) {
      console.error("Atanmış toplantılar alınamadı:", error);
      setAssignedMeetings([]);
    } finally {
      setLoading(false);
    }
  }, [candidateId, currentPage, pageSize, meetingNoteFilter]);

  useEffect(() => {
    fetchAssignedMeetings();
  }, [fetchAssignedMeetings]);

  return (
    <Panel>
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h3 className="text-lg font-semibold">Atanmış Toplantılar ({totalElements})</h3>
          <div className="w-full md:w-64">
            <input
              type="text"
              placeholder="Toplantı notu ile filtrele..."
              value={meetingNoteFilter}
              onChange={(e) => {
                setMeetingNoteFilter(e.target.value);
                setCurrentPage(0);
              }}
              className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500">Yükleniyor...</p>
        ) : assignedMeetings.length === 0 ? (
          <p className="py-8 text-center text-gray-500">Henüz atanmış toplantı yok.</p>
        ) : (
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Toplantı Notu</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Katılımcılar</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {assignedMeetings.map((m: any, index: number) => (
                  <tr key={m.id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {m.meetingNote || "Toplantı"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {m.meetingDate ? formatDate(m.meetingDate) : "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex flex-wrap gap-1">
                        {m.personnel?.map((p: any, i: number) => (
                          <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                            {p.firstName} {p.lastName}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="pt-4">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              totalElements={totalElements}
              onPageChange={(page) => setCurrentPage(page)}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(0);
              }}
              showPageSizeSelector={true}
              showInfo={true}
            />
          </div>
        )}
      </div>
    </Panel>
  );
}