"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BaseApiService from "@/services/base/BaseApiService";
import PersonnelService from "@/services/base/PersonnelService";
import CandidateService from "@/services/base/CandidateService";
import { buildMeetingListUrl } from "@/utils/URLBuilder";
import { useToast } from "@/components/ui/toast/Toast";
import CrudDetails from "@/components/crud/CrudDetails";
import CrudFormField from "@/components/crud/CrudFormField";
import type { User } from "@/constants/DummyData";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

export default function NewMeetingPage() {
  const router = useRouter();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    topic: "",
    date: "",
    time: "",
  });

  const [selectedPersonnelIds, setSelectedPersonnelIds] = useState<number[]>(
    [],
  );
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(
    null,
  );
  const [personnelList, setPersonnelList] = useState<User[]>([]);
  const [candidateList, setCandidateList] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const baseApi = new BaseApiService();

        // Personnel listesini çek
        const personnelRes = await baseApi.getAll<any>("/personnel/readAll");
        let personnelArray: any[] = [];
        if (personnelRes.success && personnelRes.data) {
          personnelArray = Array.isArray(personnelRes.data)
            ? personnelRes.data
            : (personnelRes.data as any)?.content || [];
        }
        setPersonnelList(personnelArray);

        // Candidate listesini çek
        const candidateRes = await baseApi.getAll<any>("/candidate/readAll");
        let candidateArray: any[] = [];
        if (candidateRes.success && candidateRes.data) {
          candidateArray = Array.isArray(candidateRes.data)
            ? candidateRes.data
            : (candidateRes.data as any)?.content || [];
        }
        setCandidateList(candidateArray);

        console.log("Personnel loaded:", personnelArray.length);
        console.log("Candidates loaded:", candidateArray.length);
      } catch (err) {
        console.error("Data fetch error:", err);
        showToast(formatErrorMessage(err), "error");
        setPersonnelList([]);
        setCandidateList([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [showToast]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePersonnelChange = (personnelId: number, isChecked: boolean) => {
    setSelectedPersonnelIds((prevIds) =>
      isChecked
        ? [...prevIds, personnelId]
        : prevIds.filter((id) => id !== personnelId),
    );
  };

  const handleCandidateChange = (candidateId: number) => {
    setSelectedCandidateId((prevId) =>
      prevId === candidateId ? null : candidateId,
    );
  };

  const handleSubmit = async () => {
    if (!formData.date || !formData.time || !formData.topic) {
      showToast("Lütfen tüm zorunlu alanları doldurun.", "error");
      return;
    }

    if (selectedPersonnelIds.length === 0 && selectedCandidateId === null) {
      showToast("Lütfen en az bir katılımcı seçin.", "error");
      return;
    }

    setSaving(true);
    try {
      const baseApi = new BaseApiService();
      const meetingDate = `${formData.date}T${formData.time}:00`;

      const userId =
        selectedCandidateId !== null
          ? selectedCandidateId
          : Number(localStorage.getItem("userId"));

      const payload: any = {
        meetingNote: formData.topic,
        meetingDate,
        userId,
        personnelIdList: selectedPersonnelIds,
      };

      if (selectedCandidateId !== null) {
        payload.candidateId = selectedCandidateId;
      }

      const res = await baseApi.create("/meeting/generate", payload);
      if (res.success) {
        showToast("Toplantı başarıyla oluşturuldu!", "success");
        router.push(buildMeetingListUrl(selectedCandidateId ?? undefined));
      } else {
        showToast(res.message || "Toplantı oluşturulamadı.", "error");
      }
    } catch (err: any) {
      showToast(formatErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const renderContent = () => (
    <div className="flex flex-col lg:flex-row gap-8 text-gray-700 text-sm items-stretch">
      {/* Sol Sütun: Form Alanları */}
      <div className="flex-1 flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-blue-700 mb-2">
          Toplantı Bilgileri
        </h2>

        <CrudFormField
          label="Tarih"
          value={formData.date}
          onChange={(val) => handleChange("date", val)}
          editMode={true}
          type="date"
          required
        />

        <CrudFormField
          label="Saat"
          value={formData.time}
          onChange={(val) => handleChange("time", val)}
          editMode={true}
          type="time"
          required
        />

        <CrudFormField
          label="Konu / Açıklama"
          value={formData.topic}
          onChange={(val) => handleChange("topic", val)}
          editMode={true}
          type="textarea"
          placeholder="Toplantı konusu veya açıklama giriniz"
          required
          rows={5}
        />
      </div>

      <div className="hidden lg:block w-px bg-gray-200 self-stretch" />

      {/* Sağ Sütun: Katılımcı Seçimi */}
      <div className="flex-1 flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-semibold text-blue-700 mb-4">
            Personel Seç
          </h2>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 max-h-[200px] overflow-y-auto space-y-3">
            {personnelList.map((person) => (
              <label
                key={person.id}
                className="flex items-center gap-3 cursor-pointer hover:bg-white p-1 rounded transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedPersonnelIds.includes(person.id)}
                  onChange={(e) =>
                    handlePersonnelChange(person.id, e.target.checked)
                  }
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  {(() => {
                    const p = person as any;
                    return (
                      p.fullName ||
                      p.full_name ||
                      `${p.first_name || p.firstName || ""} ${p.last_name || p.lastName || ""}`.trim() ||
                      p.email ||
                      p.id
                    );
                  })()}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-blue-700 mb-4">Aday Seç</h2>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 max-h-[200px] overflow-y-auto space-y-3">
            {candidateList.map((candidate) => (
              <label
                key={candidate.id}
                className="flex items-center gap-3 cursor-pointer hover:bg-white p-1 rounded transition-colors"
              >
                <input
                  type="radio"
                  name="candidate"
                  checked={selectedCandidateId === candidate.id}
                  onChange={() => handleCandidateChange(candidate.id)}
                  className="w-4 h-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  {(() => {
                    const c = candidate as any;
                    return (
                      c.fullName ||
                      c.full_name ||
                      `${c.first_name || c.firstName || ""} ${c.last_name || c.lastName || ""}`.trim() ||
                      c.email ||
                      c.id
                    );
                  })()}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <CrudDetails
      title="Yeni Toplantı"
      showBack
      onBackClick={() => router.push(buildMeetingListUrl())}
      loading={loading}
      editState={{
        mode: "edit",
        onSave: handleSubmit,
        onCancel: () => router.back(),
        editButtons: [
          {
            label: saving ? "Kaydediliyor..." : "Toplantı Oluştur",
            variant: "primary",
            onClick: handleSubmit,
            loading: saving,
            disabled: saving,
          },
        ],
      }}
      card={{ title: "Toplantı Detayları", bodyClassName: "p-6" }}
      className="flex-1 flex flex-col text-sm px-4 py-6"
    >
      {renderContent()}
    </CrudDetails>
  );
}
