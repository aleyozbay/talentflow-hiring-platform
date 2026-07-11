"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import CrudDetails from "@/components/crud/CrudDetails";
import ExamService from "@/services/base/ExamService";
import type { Exam } from "@/services/base/ExamService";
import AdminPanelExamTabs from "@/components/tabs/AdminPanelExamsTabs";
import { useToast } from "@/components/ui/toast/Toast";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import BaseApiService from "@/services/base/BaseApiService";

interface ExamDetailTemplateProps {
  role: "admin" | "supervisor";
}

export default function ExamDetailTemplate({ role }: ExamDetailTemplateProps) {
  const router = useRouter();
  const params = useParams();
  const id = (Array.isArray(params.id) ? params.id[0] : params.id) as string;
  const { showToast } = useToast();

  const [exam, setExam] = useState<Exam | null>(null);
  const [editExam, setEditExam] = useState<Exam | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isExamAssigned, setIsExamAssigned] = useState<boolean | null>(null);

  useEffect(() => {
    const fetchExam = async () => {
      try {
        setLoading(true);
        const response = await ExamService.getExamById(id);

        if (response.success && response.data) {
          const cleanExam = {
            ...response.data,
            examDescription: response.data.examDescription || "",
            questions: response.data.questions || [],
          } as Exam;

          setExam(cleanExam);
          setEditExam(cleanExam);

          // Check if exam is assigned to a candidate using deleteControl endpoint
          const baseApi = new BaseApiService();
          const deleteControlResponse = await baseApi.getById<boolean>(
            "/exam/deleteControl",
            id
          );
          if (deleteControlResponse.success) {
            // false = assigned (cannot edit), true = not assigned (can edit)
            setIsExamAssigned(deleteControlResponse.data === false);
          }
        } else {
          console.error("Sınav yüklenirken hata:", response.message);
          setExam(null);
          setEditExam(null);
        }
      } catch (error) {
        console.error("Sınav yükleme hatası:", error);
        showToast("Sınav verileri alınamadı", "error");
        setExam(null);
        setEditExam(null);
      } finally {
        setLoading(false);
      }
    };

    fetchExam();
  }, [id, showToast]);

  const handleEdit = () => {
    if (isExamAssigned) {
      showToast(
        "Bu sınav adaya atandığı ve çözüldüğü için düzenlenemez.",
        "error"
      );
      return;
    }
    setEditMode(true);
  };

  const handleSave = async () => {
    try {
      if (!editExam) return;

      const updateData = {
        name: editExam.name,
        examDescription: editExam.examDescription || "",
        duration: editExam.duration,
        type: editExam.type,
        totalScore: 100,
        questions: (
          editExam.questions ||
          editExam?.assignedQuestions ||
          []
        ).map((q: { id: number | string } | number | string) => {
          if (typeof q === "object" && q !== null && "id" in q) {
            return q.id;
          }
          return q;
        }),
      };

      const response = await ExamService.updateExam(id, updateData);

      if (response.success) {
        showToast("Sınav başarıyla güncellendi!", "success");
        const fetchResponse = await ExamService.getExamById(id);
        if (fetchResponse.success && fetchResponse.data) {
          const cleanExam = {
            ...fetchResponse.data,
            examDescription: fetchResponse.data.examDescription || "",
            questions: fetchResponse.data.questions || [],
            assignedQuestions: fetchResponse.data.questions || [],
          } as Exam;
          setExam(cleanExam);
          setEditExam(cleanExam);
        }
        setEditMode(false);
      } else {
        showToast("Güncelleme hatası oluştu.", "error");
      }
    } catch (_error) {
      showToast("Sınav güncellenirken hata!", "error");
    }
  };

  const handleBackClick = () => {
    router.back();
  };

  const handleCancel = () => {
    setEditExam(exam);
    setEditMode(false);
  };

  const handleDelete = async () => {
    confirmAlert({
      title: "Silme Onayı",
      message: "Bu sınavı silmek istediğinize emin misiniz?",
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              const response = await ExamService.deleteExam(id);

              if (response.success) {
                showToast("Sınav başarıyla silindi!", "success");
                router.push(`/${role}/exams`);
              } else {
                console.error("Sınav silinirken hata:", response.message);
                showToast("Sınav silinirken hata!", "error");
              }
            } catch (error) {
              console.error("Sınav silme hatası:", error);
              showToast("Sınav silinirken hata!", "error");
            }
          },
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  const pageTitle = editExam?.title || editExam?.name || "Sınav Detayı";

  return (
    <CrudDetails
      title={pageTitle}
      showBack
      onBackClick={handleBackClick}
      loading={loading}
      errorMessage={!loading && !exam ? "Sınav bulunamadı." : undefined}
      card={{ title: "Detay İçerik", bodyClassName: "p-6 " }}
      editState={
        exam
          ? {
              mode: editMode ? "edit" : "view",
              onEdit: handleEdit,
              onSave: handleSave,
              onCancel: handleCancel,
              viewButtons: [
                {
                  label: "Düzenle",
                  variant: "primary",
                  onClick: handleEdit,
                },
              ],
              editButtons: [
                {
                  label: "Düzenlemeyi Sonlandır",
                  variant: "primary",
                  onClick: handleSave,
                },
              ],
            }
          : undefined
      }
    >
      {exam ? (
        <AdminPanelExamTabs
          editExam={editExam}
          handleSave={handleSave}
          handleDelete={handleDelete}
          handleCancel={handleCancel}
          onExamChange={setEditExam}
          mode={editMode ? "edit" : "view"}
          onEdit={handleEdit}
          isExamAssigned={isExamAssigned}
        />
      ) : null}
    </CrudDetails>
  );
}
