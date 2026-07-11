"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { USE_MOCK_MEETINGS } from "@/constants/ApiFields";
import { adminPanelMeetings2 } from "@/constants/DummyData";
import CrudDetails from "@/components/crud/CrudDetails";
import BaseApiService from "@/services/base/BaseApiService";
import PersonnelService from "@/services/base/PersonnelService";
import { useToast } from "@/components/ui/toast/Toast";
import MeetingService from "@/services/base/MeetingService";

interface MeetingDetailTemplateProps {
  role: "admin" | "supervisor";
}

export default function MeetingDetailTemplate({
  role,
}: MeetingDetailTemplateProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const params = useParams();
  const id = Array.isArray(params.id)
    ? Number(params.id[0])
    : Number(params.id);

  const [meeting, setMeeting] = useState<any>(null);
  const [editMeeting, setEditMeeting] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [personnelList, setPersonnelList] = useState<any[]>([]);
  const [candidateList, setCandidateList] = useState<any[]>([]);

  useEffect(() => {
    const fetchMeeting = async () => {
      try {
        setLoading(true);
        if (USE_MOCK_MEETINGS) {
          const found = adminPanelMeetings2.find(
            (m) => String(m.id) === String(id),
          );
          if (!found) throw new Error("Toplantı bulunamadı");
          setMeeting(found);
          setEditMeeting({ ...found, id: found.id ?? id });
        } else {
          const baseApi = new BaseApiService();
          const { data, success } = await baseApi.getById("/meeting/read", id);
          if (!success || !data) throw new Error("Toplantı yüklenemedi");
          setMeeting(data);
          setEditMeeting({ ...data, id });
        }
      } catch (error) {
        console.error("Toplantı yükleme hatası:", error);
        showToast("Toplantı yüklenirken hata!", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchMeeting();
  }, [id, showToast]);

  useEffect(() => {
    if (editMode && role === "admin") {
      const fetchData = async () => {
        try {
          const baseApi = new BaseApiService();

          // Use BaseApiService for personnel
          const personnelRes = await baseApi.getAll<any>("/personnel/readAll");
          let personnelArray: any[] = [];
          if (personnelRes.success && personnelRes.data) {
            const data = personnelRes.data as { content?: any[] };
            personnelArray = Array.isArray(personnelRes.data)
              ? personnelRes.data
              : data.content || [];
          }

          // Use BaseApiService for candidates
          const candidateRes = await baseApi.getAll<any>("/candidate/readAll");
          let candidateArray: any[] = [];
          if (candidateRes.success && candidateRes.data) {
            const data = candidateRes.data as { content?: any[] };
            candidateArray = Array.isArray(candidateRes.data)
              ? candidateRes.data
              : data.content || [];
          }

          setPersonnelList(personnelArray);
          setCandidateList(candidateArray);

          console.log("Personnel loaded:", personnelArray.length);
          console.log("Candidates loaded:", candidateArray.length);
        } catch (error) {
          console.error("Veri alınamadı:", error);
          setPersonnelList([]);
          setCandidateList([]);
        }
      };
      fetchData();
    }
  }, [editMode, role]);

  useEffect(() => {
    if (editMeeting?.meetingDate) {
      const dt = new Date(editMeeting.meetingDate);
      setDate(dt.toLocaleDateString("en-CA"));
      setTime(
        dt.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }),
      );
    }
  }, [editMeeting]);

  const handleEdit = () => setEditMode(true);
  const handleCancelEdit = () => {
    setEditMode(false);
    setEditMeeting({ ...meeting });
    // Reset date and time to original values
    if (meeting?.meetingDate) {
      const dt = new Date(meeting.meetingDate);
      setDate(dt.toLocaleDateString("en-CA"));
      setTime(
        dt.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }),
      );
    }
  };

  const hasChanges = () => {
    if (!meeting || !editMeeting) return false;

    // Compare basic fields
    if (meeting.meetingNote !== editMeeting.meetingNote) return true;
    if (meeting.meetingUrl !== editMeeting.meetingUrl) return true;

    // Extract original date and time from meeting.meetingDate
    const origDate = meeting.meetingDate
      ? new Date(meeting.meetingDate).toLocaleDateString("en-CA")
      : "";
    const origTime = meeting.meetingDate
      ? new Date(meeting.meetingDate).toLocaleTimeString("it-IT", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

    // Compare date and time with current state values
    if (origDate !== date) return true;
    if (origTime !== time) return true;

    // Compare personnelList (deep comparison)
    const origPersonnel = meeting.personnelList || [];
    const editPersonnel = editMeeting.personnelList || [];

    if (origPersonnel.length !== editPersonnel.length) return true;

    // Sort both arrays by id and compare
    const origSorted = [...origPersonnel].sort((a, b) => a.id - b.id);
    const editSorted = [...editPersonnel].sort((a, b) => a.id - b.id);

    for (let i = 0; i < origSorted.length; i++) {
      if (origSorted[i].id !== editSorted[i].id) return true;
      if (origSorted[i].role !== editSorted[i].role) return true;
    }

    return false;
  };

  const handleSave = async () => {
    if (!editMeeting) return;
    setUpdating(true);

    try {
      if (role === "supervisor" && USE_MOCK_MEETINGS) {
        setMeeting(editMeeting);
        setEditMode(false);
        showToast("Simülasyon: Kaydedildi!", "success");
        return;
      }

      const meetingDateTime = date && time ? `${date}T${time}:00` : undefined;
      const selectedCandidate = editMeeting.personnelList?.find(
        (p: any) => p.role === "ROLE_ADAY",
      );

      const payload = {
        id: editMeeting.id,
        meetingNote: editMeeting.meetingNote,
        meetingDate: meetingDateTime,
        meetingUrl: editMeeting.meetingUrl,
        personnelIdList:
          editMeeting.personnelList
            ?.filter((p: any) => p.role !== "ROLE_ADAY")
            .map((p: any) => p.id) || [],
        candidates: selectedCandidate ? [selectedCandidate.id] : [],
        userId: selectedCandidate?.id || null,
      };

      const { data, success } = await MeetingService.updateMeeting(payload);
      if (success) {
        showToast("Toplantı başarıyla güncellendi!", "success");
        setMeeting(data);
        setEditMeeting({ ...data });
        setEditMode(false);
      } else {
        showToast("Güncelleme başarısız oldu.", "error");
      }
    } catch (error) {
      console.error("Güncelleme hatası:", error);
      showToast("Güncelleme sırasında hata oluştu.", "error");
    } finally {
      setUpdating(false);
    }
  };

  const renderContent = () => {
    if (!meeting) return null;

    return (
      <div className="flex flex-col lg:flex-row gap-8 text-gray-700 text-sm items-stretch">
        <div className="flex-1 flex flex-col gap-4 h-full">
          <h2 className="text-lg font-semibold text-blue-700">
            Toplantı Bilgileri
          </h2>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Konu:
            </label>
            {editMode ? (
              <input
                value={editMeeting?.meetingNote || ""}
                onChange={(e) =>
                  setEditMeeting({
                    ...editMeeting,
                    meetingNote: e.target.value,
                  })
                }
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 italic">
                {editMeeting?.meetingNote || "-"}
              </div>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Tarih:
            </label>
            {editMode ? (
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
              />
            ) : (
              <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800">
                {date || "-"}
              </div>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Saat:
            </label>
            {editMode ? (
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
              />
            ) : (
              <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800">
                {time || "-"}
              </div>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Toplantı URL'si:
            </label>
            <input
              disabled
              value={editMeeting?.meetingUrl || ""}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-gray-100"
            />
          </div>
        </div>

        <div className="hidden lg:block w-px bg-gray-200 self-stretch" />

        <div className="flex-1 flex flex-col gap-4 text-sm h-full">
          <h2 className="text-lg font-semibold text-blue-700">Katılımcılar</h2>

          {editMode && role === "admin" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-900">
                  Personel Seç:
                </label>
                <div className="w-full border rounded-md p-3 bg-white h-32 overflow-y-auto space-y-2">
                  {personnelList.map((person) => (
                    <div key={person.id} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`personnel-${person.id}`}
                        checked={
                          editMeeting.personnelList?.some(
                            (p: any) => p.id === person.id,
                          ) || false
                        }
                        onChange={(e) => {
                          const isChecked = e.target.checked;
                          if (isChecked) {
                            const newPersonnel = {
                              id: person.id,
                              firstName: person.firstName || person.first_name,
                              lastName: person.lastName || person.last_name,
                              role: "ROLE_PERSONEL",
                              selected: true,
                            };
                            setEditMeeting({
                              ...editMeeting,
                              personnelList: [
                                ...(editMeeting.personnelList || []),
                                newPersonnel,
                              ],
                            });
                          } else {
                            setEditMeeting({
                              ...editMeeting,
                              personnelList:
                                editMeeting.personnelList?.filter(
                                  (p: any) => p.id !== person.id,
                                ) || [],
                            });
                          }
                        }}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label
                        htmlFor={`personnel-${person.id}`}
                        className="ml-3 text-sm text-gray-900"
                      >
                        {(person.firstName || person.first_name) +
                          " " +
                          (person.lastName || person.last_name)}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-900">
                  Aday Seç:
                </label>
                <div className="w-full border rounded-md p-3 bg-white h-32 overflow-y-auto space-y-2">
                  {candidateList.map((candidate) => (
                    <div key={candidate.id} className="flex items-center">
                      <input
                        type="radio"
                        name="candidate"
                        id={`candidate-${candidate.id}`}
                        checked={
                          editMeeting.personnelList?.some(
                            (p: any) =>
                              p.id === candidate.id &&
                              (p.role === "ROLE_ADAY" ||
                                p.role === "ROLE_CANDIDATE"),
                          ) || false
                        }
                        onChange={() => {
                          const newCandidate = {
                            id: candidate.id,
                            firstName:
                              candidate.firstName || candidate.first_name,
                            lastName: candidate.lastName || candidate.last_name,
                            role: "ROLE_ADAY",
                            selected: true,
                          };
                          const filtered =
                            editMeeting.personnelList?.filter(
                              (p: any) =>
                                p.role !== "ROLE_ADAY" &&
                                p.role !== "ROLE_CANDIDATE",
                            ) || [];
                          setEditMeeting({
                            ...editMeeting,
                            personnelList: [...filtered, newCandidate],
                          });
                        }}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <label
                        htmlFor={`candidate-${candidate.id}`}
                        className="ml-3 text-sm text-gray-900"
                      >
                        {(candidate.firstName || candidate.first_name) +
                          " " +
                          (candidate.lastName || candidate.last_name)}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-900">
              {editMode && role === "admin"
                ? "Seçili Katılımcılar:"
                : "Atanmış Katılımcılar:"}
            </label>
            <div className="border border-gray-200 rounded-md bg-gray-100 px-3 py-2 min-h-[100px]">
              {Array.isArray(editMeeting?.personnelList) &&
              editMeeting.personnelList.length > 0 ? (
                <div className="space-y-1">
                  {editMeeting.personnelList.map((p: any, i: number) => {
                    let roleDisplay = p.role || "";
                    if (roleDisplay.startsWith("ROLE_"))
                      roleDisplay = roleDisplay.replace("ROLE_", "");
                    roleDisplay =
                      roleDisplay.charAt(0).toUpperCase() +
                      roleDisplay.slice(1).toLowerCase();
                    return (
                      <div key={p.id || i} className="text-gray-800 text-sm">
                        {(p.firstName || "") + " " + (p.lastName || "")}{" "}
                        <span className="text-gray-500 text-xs">
                          ({roleDisplay})
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Katılımcı atanmamış.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <CrudDetails
      title={editMeeting?.meetingNote || "Toplantı Detayı"}
      showBack
      onBackClick={() => {
        const path = window.location.pathname;
        path.includes("my-meetings")
          ? router.push(`/${role}/meetings/my-meetings`)
          : router.push(`/${role}/meetings`);
      }}
      loading={loading}
      errorMessage={!loading && !meeting ? "Toplantı bulunamadı." : undefined}
      editState={{
        mode: editMode ? "edit" : "view",
        onEdit: handleEdit,
        onSave: handleSave,
        onCancel: handleCancelEdit,
        viewButtons: [
          { label: "Düzenle", variant: "primary", onClick: handleEdit },
        ],
        hasChanges: hasChanges(),
      }}
      card={{ title: "Detay İçerik", bodyClassName: "p-6" }}
      className="flex-1 flex flex-col text-sm px-4 py-6"
    >
      {renderContent()}
    </CrudDetails>
  );
}
