"use client";
import React, { useState } from "react";
import CrudForm from "@/components/crud/CrudForm";
import { useToast } from "../ui/toast/Toast";
import ApplicationService, {
  ApplicationType,
} from "@/services/base/ApplicationService";

interface ApplicationFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  applicationTypes?: ApplicationType[];
}

export default function ApplicationForm({
  onSuccess,
  onCancel,
  applicationTypes = [],
}: ApplicationFormProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Bugünün tarihini YYYY-MM-DD formatında al
  const today = new Date().toISOString().slice(0, 10);

  const handleSubmit = async (values: {
    applicationType: string;
    applicationStatus: string;
    applicationDate: string;
    applicationTitle: string; // 👈 artık tipte mevcut
    applicationDetails: string;
  }) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const applicationDate = values.applicationDate
        ? new Date(values.applicationDate).toISOString().slice(0, 10)
        : today;

      const payload = {
        applicationType: values.applicationType,
        applicationStatus: values.applicationStatus,
        applicationDate,
        applicationTitle: values.applicationTitle, // 👈 ekledik
        applicationDetails: values.applicationDetails,
      };

      console.log("Sending payload:", payload);

      const response = await ApplicationService.createApplication(payload);

      if (response.success) {
        setSuccess("Başvuru başarıyla kaydedildi!");
        showToast("Başvuru kaydedildi!", "success");
        if (onSuccess) onSuccess();
      } else {
        setError("Başvuru kaydedilemedi");
      }
    } catch (err: any) {
      console.error("Başvuru kayıt hatası:", err);
      setError("Başvuru kaydedilirken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div>
        {(error || success) && (
          <div
            className={`mb-4 p-2 rounded text-center ${
              error ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
            }`}
          >
            {error || success}
          </div>
        )}
      </div>
      <CrudForm<{
        applicationType: string;
        applicationStatus: string;
        applicationDate: string;
        applicationTitle: string; // 👈 tip tanımı
        applicationDetails: string;
      }>
        key={applicationTypes.length}
        fields={[
          {
            key: "applicationType",
            label: "Başvuru Türü",
            type: "select",
            required: true,
            options: applicationTypes.map((type) => ({
              value: type.id.toString(),
              label: type.typeName,
            })),
          },
          {
            key: "applicationStatus",
            label: "İlan Durumu",
            type: "select",
            required: true,
            options: [
              { value: "ACIK", label: "Açık" },
              { value: "KAPALI", label: "Kapalı" },
              { value: "DONDURULDU", label: "Donduruldu" },
            ],
            disabled: true,
          },
          {
            key: "applicationDate",
            label: "Başvuru Oluşturulma Tarihi",
            type: "date",
            required: true,
          },
          {
            key: "applicationTitle", // 👈 Yeni alan
            label: "Başvuru Başlığı",
            type: "text",
            required: true,
          },
          {
            key: "applicationDetails",
            label: "İlan Detayları",
            type: "textarea",
            required: true,
          },
        ]}
        initialValues={{
          applicationType: "",
          applicationStatus: "ACIK",
          applicationDate: today,
          applicationTitle: "", // 👈 Başlangıç değeri
          applicationDetails: "",
        }}
        onSave={handleSubmit}
        disabled={loading}
        submitLabel="Kaydet"
      />
    </main>
  );
}
