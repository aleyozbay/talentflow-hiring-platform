"use client";

import React from "react";
import InputField, { InputType } from "@/components/ui/input/InputField";

type MeetingDetailContentProps = {
  editMeeting: any;
  date: string;
  time: string;
  editMode: boolean;
  personnelList: any[];
  candidateList: any[];
  onFieldChange: (field: string, value: any) => void;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
  onMeetingChange: (meeting: any) => void;
  onDelete?: () => void;
};

const MeetingDetailContent: React.FC<MeetingDetailContentProps> = ({
  editMeeting,
  date,
  time,
  editMode,
  personnelList,
  candidateList,
  onFieldChange,
  onDateChange,
  onTimeChange,
  onMeetingChange,
}) => {
  if (!editMeeting) return null;

  return (
    <div className="space-y-6">
      {/* Toplantı Bilgileri */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Toplantı Bilgileri
        </h3>
        <InputField
          id="meeting-topic"
          label="Konu"
          type={InputType.TEXT}
          value={editMeeting.meetingNote || ""}
          onChange={(e) => onFieldChange("meetingNote", e.target.value)}
          disabled={!editMode}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField
            id="meeting-date"
            label="Tarih"
            type={InputType.DATE}
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            disabled={!editMode}
          />
          <InputField
            id="meeting-time"
            label="Saat"
            type={InputType.TIME}
            value={time}
            onChange={(e) => onTimeChange(e.target.value)}
            disabled={!editMode}
          />
        </div>
        <InputField
          id="meeting-url"
          label="Toplantı URL'si"
          type={InputType.TEXT}
          value={editMeeting.meetingUrl || ""}
          onChange={(e) => onFieldChange("meetingUrl", e.target.value)}
          disabled={true}
        />
      </div>

      {/* Katılımcı Seçimi (Sadece Edit Modda) */}
      {editMode && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Katılımcı Seçimi
          </h3>

          {/* Personel Seç */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Personel Seç
            </label>
            <div className="w-full border rounded-md p-3 bg-white h-32 overflow-y-auto space-y-2">
              {personnelList.map((person) => (
                <div key={person.id} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`personnel-${person.id}`}
                    checked={
                      editMeeting.personnelList?.some(
                        (p: any) => p.id === person.id
                      ) || false
                    }
                    onChange={(e) => {
                      const isChecked = e.target.checked;
                      if (isChecked) {
                        const newPersonnel = {
                          id: person.id,
                          firstName: person.firstName || person.first_name,
                          lastName: person.lastName || person.last_name,
                          selected: true,
                        };
                        onMeetingChange({
                          ...editMeeting,
                          personnelList: [
                            ...(editMeeting.personnelList || []),
                            newPersonnel,
                          ],
                        });
                      } else {
                        onMeetingChange({
                          ...editMeeting,
                          personnelList:
                            editMeeting.personnelList?.filter(
                              (p: any) => p.id !== person.id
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
                    {(() => {
                      const p = person as any;
                      return (
                        p.name ||
                        p.fullName ||
                        p.full_name ||
                        ((p.first_name || p.firstName) &&
                        (p.last_name || p.lastName)
                          ? `${p.first_name || p.firstName} ${
                              p.last_name || p.lastName
                            }`
                          : "") ||
                        JSON.stringify(p)
                      );
                    })()}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Aday Seç */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Aday Seç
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
                          p.id === candidate.id && p.role === "ROLE_ADAY"
                      ) || false
                    }
                    onChange={() => {
                      const newCandidate = {
                        id: candidate.id,
                        firstName: candidate.firstName || candidate.first_name,
                        lastName: candidate.lastName || candidate.last_name,
                        role: "ROLE_ADAY",
                        selected: true,
                      };

                      const filteredPersonnel =
                        editMeeting.personnelList?.filter(
                          (p: any) => p.role !== "ROLE_ADAY"
                        ) || [];

                      onMeetingChange({
                        ...editMeeting,
                        personnelList: [...filteredPersonnel, newCandidate],
                      });
                    }}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label
                    htmlFor={`candidate-${candidate.id}`}
                    className="ml-3 text-sm text-gray-900"
                  >
                    {(() => {
                      const c = candidate as any;
                      return (
                        c.name ||
                        c.fullName ||
                        c.full_name ||
                        ((c.first_name || c.firstName) &&
                        (c.last_name || c.lastName)
                          ? `${c.first_name || c.firstName} ${
                              c.last_name || c.lastName
                            }`
                          : "") ||
                        JSON.stringify(c)
                      );
                    })()}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Katılımcı Listesi */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Atanmış Katılımcılar
        </h3>
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-2">
          {editMode ? (
            <div className="space-y-1">
              {Array.isArray(editMeeting?.personnelList) &&
              editMeeting.personnelList.length > 0 ? (
                editMeeting.personnelList.map((p: any, i: number) => {
                  return (
                    <div key={p.id || i} className="text-gray-800">
                      {(p.firstName || "") + " " + (p.lastName || "")}{" "}
                      <span className="text-gray-500 text-sm">({p.role})</span>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-gray-500">Katılımcı atanmamış.</p>
              )}
            </div>
          ) : (
            <>
              {Array.isArray(editMeeting?.personnelList) &&
              editMeeting.personnelList.length > 0 ? (
                editMeeting.personnelList.map((p: any, i: number) => {
                  let role = p.role || "";
                  if (role.startsWith("ROLE_"))
                    role = role.replace("ROLE_", "");
                  role =
                    role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

                  return (
                    <div key={p.id || i} className="text-gray-800">
                      {(p.firstName || "") + " " + (p.lastName || "")}{" "}
                      <span className="text-gray-500 text-sm">({role})</span>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-gray-500">Katılımcı atanmamış.</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MeetingDetailContent;
