"use client";
import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Tabs, {
  GeneralInfoTab,
  EvaluationsTab,
  MeetingsTab,
} from "@/components/tabs/Tabs";
import PersonnelService from "@/services/base/PersonnelService";
import { useToast } from "@/components/ui/toast/Toast";
import CrudDetails from "@/components/crud/CrudDetails";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

export default function PersonnelDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [personel, setPersonel] = useState<any>(null);
  const [personelDraft, setPersonelDraft] = useState<any>(null);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchPerson = async () => {
      try {
        const response = await PersonnelService.getById("/personnel/read", id);
        setPersonel(response.data);
        setPersonelDraft(response.data);
      } catch (err) {
        console.error("Personel verisi alınamadı:", err);
        setError(formatErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    const fetchMeetings = async () => {
      try {
        const res = await PersonnelService.getMeetings(id);
        setMeetings(res.data);
      } catch (err) {
        console.error("Toplantılar alınamadı", err);
      }
    };

    fetchPerson();
    fetchMeetings();
  }, [id]);

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleSave = async () => {
    if (!personelDraft) return;

    const updateId = personelDraft.userId ?? personelDraft.id ?? id;

    if (updateId === undefined || updateId === null || updateId === "") {
      showToast("Güncelleme için geçerli personel ID bulunamadı.", "error");
      return;
    }

    const payload = {
      firstName: personelDraft.firstName,
      lastName: personelDraft.lastName,
      email: personelDraft.email,
      phone: personelDraft.phone,
      address: personelDraft.address,
      department: personelDraft.department,
      position: personelDraft.position,
    };

    try {
      const response = await PersonnelService.updateProfile(updateId, payload);

      if (response.success) {
        const updatedPersonel = response.data || personelDraft;
        setPersonel(updatedPersonel);
        setPersonelDraft(updatedPersonel);
        setEditMode(false);
        showToast("Personel bilgileri güncellendi!", "success");
      } else {
        showToast(response.message || "Güncelleme hatası oluştu.", "error");
      }
    } catch (err) {
      showToast("Personel güncellenirken hata!", "error");
    }
  };

  const handleCancel = () => {
    setPersonelDraft(personel);
    setEditMode(false);
  };

  const hasChanges = () => {
    if (!personel || !personelDraft) return false;
    return (
      personel.firstName !== personelDraft.firstName ||
      personel.lastName !== personelDraft.lastName ||
      personel.email !== personelDraft.email ||
      personel.phone !== personelDraft.phone ||
      personel.address !== personelDraft.address
    );
  };

  return (
    <CrudDetails
      title="Personel Detayları"
      showBack
      onBackClick={() => router.back()}
      loading={loading}
      errorMessage={error || undefined}
      onRetry={async () => {
        setLoading(true);
        setError(null);
        if (!id) {
          setError("Geçerli personel ID bulunamadı.");
          setLoading(false);
          return;
        }
        try {
          const response = await PersonnelService.getById(
            "/personnel/read",
            id,
          );
          setPersonel(response.data);
          setPersonelDraft(response.data);
          const res = await PersonnelService.getMeetings(id);
          setMeetings(res.data);
        } catch (err) {
          setError(formatErrorMessage(err));
        } finally {
          setLoading(false);
        }
      }}
      isEmpty={!personel}
      emptyMessage="Personel bulunamadı."
      contentClassName="mt-4"
      card={{ title: "Detay İçerik", className: "shadow-md" }}
    >
      <div className="w-full">
        <Tabs
          tabs={[
            {
              key: "general",
              label: "Genel Bilgiler",
              content: (
                <GeneralInfoTab
                  form={personelDraft || personel}
                  mode={editMode ? "edit" : "view"}
                  onFormChange={(updated) => setPersonelDraft(updated)}
                  onEdit={handleEdit}
                  onSave={handleSave}
                  onCancel={handleCancel}
                  userType="personnel"
                  userId={id}
                  hasChanges={hasChanges()}
                />
              ),
            },
            {
              key: "evaluations",
              label: "Değerlendirmeler",
              content: <EvaluationsTab type="personnel" />,
            },
            {
              key: "meetings",
              label: "Toplantılar",
              content: <MeetingsTab meetings={meetings} />,
            },
          ]}
          initialKey="general"
        />
      </div>
    </CrudDetails>
  );
}
