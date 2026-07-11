"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Tabs, {
  GeneralInfoTab,
  EvaluationsTab,
  MeetingsTab,
  CvTab,
} from "@/components/tabs/Tabs";
import CandidateExamsTab from "@/components/tabs/CandidateExamsTab";
import CandidateService, { Candidate } from "@/services/base/CandidateService";
import ApplicationService from "@/services/base/ApplicationService";
import { useToast } from "@/components/ui/toast/Toast";
import CrudDetails from "@/components/crud/CrudDetails";

export default function CandidateDetailsTemplate() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const normalizedId = Array.isArray(id) ? id[0] : id;

  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();
  const [editMode, setEditMode] = useState(false);
  const [candidateDraft, setCandidateDraft] = useState<Candidate | null>(null);

  const [applicationTypes, setApplicationTypes] = useState<any[]>([]);
  const [loadingApplicationTypes, setLoadingApplicationTypes] = useState(false);
  const [applicationTitles, setApplicationTitles] = useState<any[]>([]);
  const [loadingApplicationTitles, setLoadingApplicationTitles] =
    useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchAllData = async () => {
      setLoading(true);
      try {
        const res = await CandidateService.getById(
          "/candidate/read",
          id as string,
        );
        if (res.success && res.data) {
          const candData = res.data as Candidate;
          setCandidate(candData);
          setCandidateDraft(candData);

          const mRes = await CandidateService.getMeetings(id as string);
          if (mRes?.success) setMeetings(mRes.data || []);
        } else {
          throw new Error(res.message || "Aday verisi alınamadı.");
        }
      } catch (err: any) {
        console.error("API Error:", err);
        setError(err.message);
        setCandidate(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [id]);

  useEffect(() => {
    async function fetchApplicationTypes() {
      setLoadingApplicationTypes(true);
      try {
        const res = await ApplicationService.getAllApplicationTypes();
        if (res.success) setApplicationTypes(res.data || []);
      } catch {
        showToast("Başvuru tipleri yüklenirken hata oluştu.", "error");
      } finally {
        setLoadingApplicationTypes(false);
      }
    }
    fetchApplicationTypes();
  }, []);

  useEffect(() => {
    async function fetchApplicationTitles() {
      setLoadingApplicationTitles(true);
      try {
        const res = await ApplicationService.getAllApplicationTitles();
        if (res.success) setApplicationTitles(res.data || []);
      } catch {
        showToast("Başvuru başlıkları yüklenirken hata oluştu.", "error");
      } finally {
        setLoadingApplicationTitles(false);
      }
    }
    fetchApplicationTitles();
  }, []);

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleSave = async () => {
    if (!candidateDraft) return;

    const updateId =
      candidateDraft.userid ?? candidateDraft.userId ?? normalizedId;

    if (updateId === undefined || updateId === null) {
      showToast("Güncelleme için geçerli aday ID bulunamadı.", "error");
      return;
    }

    const payload = {
      firstName: candidateDraft.firstName,
      lastName: candidateDraft.lastName,
      email: candidateDraft.email,
      phone: candidateDraft.phone,
      address: candidateDraft.address,
    };

    try {
      const response = await CandidateService.updateCandidate(
        updateId,
        payload,
      );
      if (response.success) {
        const updatedCandidate = response.data || candidateDraft;
        setCandidate(updatedCandidate);
        setCandidateDraft(updatedCandidate);
        setEditMode(false);
        showToast("Aday bilgileri güncellendi!", "success");
      } else {
        showToast(response.message || "Güncelleme hatası oluştu.", "error");
      }
    } catch (err) {
      showToast("Aday güncellenirken hata!", "error");
    }
  };

  const handleCancel = () => {
    setCandidateDraft(candidate);
    setEditMode(false);
  };

  const hasChanges = () => {
    if (!candidate || !candidateDraft) return false;
    return (
      candidate.firstName !== candidateDraft.firstName ||
      candidate.lastName !== candidateDraft.lastName ||
      candidate.email !== candidateDraft.email ||
      candidate.phone !== candidateDraft.phone ||
      candidate.address !== candidateDraft.address
    );
  };

  return (
    <CrudDetails
      title="Aday Detayları"
      showBack
      onBackClick={() => router.back()}
      loading={loading}
      errorMessage={error || undefined}
      onRetry={() => window.location.reload()}
      isEmpty={!candidate}
      emptyMessage="Aday bulunamadı."
      contentClassName="mt-4"
      card={{
        title: "Detay İçerik",
        className: "shadow-md",
      }}
    >
      <div className="w-full">
        <Tabs
          tabs={[
            {
              key: "general",
              label: "Genel Bilgiler",
              content: (
                <GeneralInfoTab
                  form={candidateDraft || candidate}
                  mode={editMode ? "edit" : "view"}
                  onFormChange={(updated) =>
                    setCandidateDraft(updated as Candidate)
                  }
                  onEdit={handleEdit}
                  onSave={handleSave}
                  onCancel={handleCancel}
                  userType="candidate"
                  userId={normalizedId}
                  applicationTypes={applicationTypes}
                  loadingApplicationTypes={loadingApplicationTypes}
                  applicationTitles={applicationTitles}
                  loadingApplicationTitles={loadingApplicationTitles}
                  hasChanges={hasChanges()}
                />
              ),
            },
            {
              key: "cv",
              label: "CV",
              content: <CvTab candidateId={normalizedId as string} />,
            },
            {
              key: "exams",
              label: "Sınavlar",
              content: (
                <CandidateExamsTab candidateId={normalizedId as string} />
              ),
            },
            {
              key: "meetings",
              label: "Toplantılar",
              content: <MeetingsTab meetings={meetings} />,
            },
            {
              key: "evaluations",
              label: "Değerlendirmeler",
              content: <EvaluationsTab type="candidate" />,
            },
          ]}
          initialKey="general"
        />
      </div>
    </CrudDetails>
  );
}
