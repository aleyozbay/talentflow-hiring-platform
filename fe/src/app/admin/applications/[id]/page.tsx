"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useToast } from "@/components/ui/toast/Toast";
import CrudDetails from "@/components/crud/CrudDetails";
import { ApplicationStatuses } from "@/constants/TableConfig";
import ApplicationService, {
  ApplicationType,
  Application,
} from "@/services/base/ApplicationService";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/ui/StateComponents";

export default function ApplicationDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const { showToast } = useToast();

  const [application, setApplication] = useState<Application | null>(null);
  const [originalApplication, setOriginalApplication] =
    useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [applicationTypes, setApplicationTypes] = useState<ApplicationType[]>(
    [],
  );
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Sadece ilgili başvurunun detayını ve başvuru türlerini çek
  const fetchApplicationDetails = async () => {
    setLoading(true);
    setFetchError("");
    try {
      // Başvuru türlerini çek
      const typesRes = await ApplicationService.getAllApplicationTypes();
      let applicationTypesMap: { [key: number]: string } = {};
      if (typesRes.success) {
        setApplicationTypes(typesRes.data || []);
        applicationTypesMap = (typesRes.data || []).reduce(
          (acc: any, type: ApplicationType) => {
            acc[type.id] = type.typeName;
            return acc;
          },
          {},
        );
      } else {
        showToast("Başvuru türleri yüklenirken hata oluştu", "error");
      }

      // Sadece ilgili başvuruyu çek
      const applicationRes = await ApplicationService.getApplicationById(
        id as string,
      );
      if (applicationRes.success && applicationRes.data) {
        const app = applicationRes.data;

        // Find the ID for the application type
        let applicationTypeId = app.applicationType;

        // If applicationType is a name (like "Frontend"), find the corresponding ID
        if (typesRes.success && typesRes.data) {
          const foundType = typesRes.data.find(
            (type) =>
              type.typeName === app.applicationType ||
              String(type.id) === String(app.applicationType),
          );
          applicationTypeId = foundType
            ? String(foundType.id)
            : String(app.applicationType);
        }

        // Build human-readable candidates string
        const candidatesDisplay = (() => {
          const cand = (app as any).candidates;
          if (!cand) return [] as string[];
          try {
            if (Array.isArray(cand)) {
              // If objects, try common name fields
              if (cand.length > 0 && typeof cand[0] === "object") {
                const names = cand.map((c: any) => {
                  const full = [c.firstName, c.lastName]
                    .filter(Boolean)
                    .join(" ");
                  if (full) return full;
                  return c.name || c.fullName || JSON.stringify(c);
                });
                return names.filter(Boolean);
              }
              // If primitives, join directly
              return cand.map((c: any) => String(c)).filter(Boolean);
            }
            // Fallback for non-array types
            if (typeof cand === "string") return [cand];
            return [JSON.stringify(cand)];
          } catch {
            return [] as string[];
          }
        })();

        const formattedApp = {
          ...app,
          applicationType: applicationTypeId, // Use ID as string
          applicationDate: app.applicationDate
            ? new Date(app.applicationDate).toISOString().slice(0, 10)
            : "",
          // Select doğru değeri gösterebilsin diye status'u KEY olarak tut (ACIK/KAPALI/...)
          applicationStatus: String(app.applicationStatus || ""),
          candidatesDisplay,
        };
        setApplication(formattedApp);
        setOriginalApplication(JSON.parse(JSON.stringify(formattedApp)));
      } else {
        setApplication(null);
        setOriginalApplication(null);
        showToast("Başvuru bulunamadı.", "error");
      }
    } catch (err) {
      console.error("Veri yükleme hatası:", err);
      setFetchError(formatErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  useEffect(() => {
    if (originalApplication && application) {
      const changed =
        JSON.stringify(originalApplication) !== JSON.stringify(application);
      setHasChanges(changed);
    }
  }, [application, originalApplication]);

  const handleEdit = () => {
    setEditMode(true);
  };

  const handleCancel = () => {
    setEditMode(false);
    setApplication(JSON.parse(JSON.stringify(originalApplication)));
    setHasChanges(false);
  };

  // API ile güncelleme işlemi
  const handleSave = async () => {
    if (!application) return;

    setUpdating(true);
    try {
      // Sadece beklenen alanları gönder (fazla alanlar hataya neden olabiliyor)
      const normalizedType = (() => {
        const raw = application.applicationType;
        const asNumber = Number(raw);
        return isNaN(asNumber) ? String(raw) : String(asNumber);
      })();

      // UI'da kullanıcıya görünen label'ı (Açık/Kapalı/...) backend'e UPPERCASE göndermeden,
      // mümkün olduğunca mevcut değeri bozmadan iletelim. Eğer label geldiyse ters map'le.
      const normalizedStatus = (() => {
        const entries = Object.entries(ApplicationStatuses);
        // Eğer UI'da label tutuluyorsa ("Açık"), enumdan anahtarını bul
        const foundKey = entries.find(
          ([, label]) => label === application.applicationStatus,
        )?.[0];
        if (foundKey) return foundKey; // ACIK
        // Aksi halde girilen değeri olduğu gibi gönder
        return String(application.applicationStatus || "");
      })();

      const dataToSend = {
        id: Number((application as any).id),
        applicationType: normalizedType,
        applicationStatus: normalizedStatus,
        applicationDate: String(application.applicationDate || ""),
        applicationDetails: String(application.applicationDetails || ""),
        applicationTitle: String((application as any).applicationTitle || ""),
      };

      const response =
        await ApplicationService.updateApplicationWithoutId(dataToSend);
      if (response.success && response.data) {
        const updatedApp = {
          ...response.data,
          applicationType: String(response.data.applicationType),
        };
        setOriginalApplication(JSON.parse(JSON.stringify(updatedApp)));
        setHasChanges(false);
        setEditMode(false);
        setApplication(updatedApp);
        showToast("Başvuru başarıyla güncellendi!", "success");
        fetchApplicationDetails();
      } else {
        showToast("Güncelleme işlemi başarısız oldu.", "error");
      }
    } catch (err) {
      console.error("Güncelleme işlemi sırasında hata oluştu:", err);
      showToast("Güncelleme işlemi başarısız oldu.", "error");
    } finally {
      setUpdating(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setApplication((prev: any) => ({
      ...prev,
      [field]: value,
    }));
  };

  const renderContent = () => {
    if (!application) return null;

    return (
      <>
        <div className="flex flex-col lg:flex-row gap-8 text-gray-700 text-sm items-stretch">
          <div className="flex-1 flex flex-col gap-4 h-full">
            <h2 className="text-lg font-semibold text-blue-700">
              Başvuru Bilgileri
            </h2>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1 text-gray-900">
                Başvuru Türü:
              </label>
              {editMode ? (
                <select
                  value={application.applicationType || ""}
                  onChange={(e) =>
                    handleChange("applicationType", e.target.value)
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
                >
                  <option value="">Seçiniz...</option>
                  {applicationTypes.map((type) => (
                    <option key={type.id} value={String(type.id)}>
                      {type.typeName}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  disabled
                  value={
                    applicationTypes.find(
                      (t) =>
                        String(t.id) === String(application.applicationType),
                    )?.typeName || "-"
                  }
                  className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                />
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1 text-gray-900">
                Başvuru Başlığı:
              </label>
              {editMode ? (
                <input
                  value={(application as any).applicationTitle || ""}
                  onChange={(e) =>
                    handleChange("applicationTitle", e.target.value)
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
                  placeholder="Başvuru başlığını yazın..."
                />
              ) : (
                <input
                  disabled
                  value={(application as any).applicationTitle || "-"}
                  className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                />
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1 text-gray-900">
                Oluşturulma Tarihi:
              </label>
              {editMode ? (
                <input
                  type="date"
                  value={application.applicationDate || ""}
                  onChange={(e) =>
                    handleChange("applicationDate", e.target.value)
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
                />
              ) : (
                <input
                  disabled
                  value={application.applicationDate || "-"}
                  className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                />
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1 text-gray-900">
                İlan Durumu:
              </label>
              {editMode ? (
                <select
                  value={application.applicationStatus || ""}
                  onChange={(e) =>
                    handleChange("applicationStatus", e.target.value)
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 bg-white"
                >
                  <option value="">Seçiniz...</option>
                  {Object.entries(ApplicationStatuses).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  disabled
                  value={
                    ApplicationStatuses[
                      application.applicationStatus as keyof typeof ApplicationStatuses
                    ] || "-"
                  }
                  className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                />
              )}
            </div>
          </div>

          <div className="hidden lg:block w-px bg-gray-200 self-stretch" />

          <div className="flex-1 flex flex-col gap-4 text-sm h-full">
            <h2 className="text-lg font-semibold text-blue-700">
              İlan ve Adaylar
            </h2>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1 text-gray-900">
                Başvuran Adaylar:
              </label>
              <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 min-h-[80px]">
                {Array.isArray((application as any).candidatesDisplay) &&
                (application as any).candidatesDisplay.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {(application as any).candidatesDisplay.map(
                      (name: string, index: number) => (
                        <li key={`${name}-${index}`}>{name}</li>
                      ),
                    )}
                  </ul>
                ) : (
                  "Başvuran Aday Yok."
                )}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1 text-gray-900">
                İlan Detayları:
              </label>
              {editMode ? (
                <textarea
                  value={application.applicationDetails || ""}
                  onChange={(e) =>
                    handleChange("applicationDetails", e.target.value)
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 min-h-[120px] resize-none bg-white"
                  placeholder="İlan detaylarını yazın..."
                  rows={5}
                />
              ) : (
                <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 min-h-[120px]">
                  {application.applicationDetails || "-"}
                </div>
              )}
            </div>
          </div>
        </div>
      </>
    );
  };

  if (loading) {
    return <LoadingState message="Yükleniyor..." />;
  }

  if (fetchError) {
    return <ErrorState error={fetchError} onRetry={fetchApplicationDetails} />;
  }

  if (!application) {
    return <EmptyState message="Başvuru bulunamadı." />;
  }

  return (
    <CrudDetails
      title="Başvuru Detayı"
      showBack
      onBackClick={() => router.back()}
      loading={false}
      errorMessage={undefined}
      editState={{
        mode: editMode ? "edit" : "view",
        onEdit: handleEdit,
        onSave: handleSave,
        onCancel: handleCancel,
        includeDefaultCancelButton: true,
        viewButtons: [
          {
            label: "Düzenle",
            variant: "primary",
            onClick: handleEdit,
          },
        ],
        editButtons: [
          {
            label: updating ? "Kaydediliyor..." : "Kaydet",
            variant: "primary",
            onClick: handleSave,
            loading: updating,
            disabled: updating || !hasChanges,
          },
        ],
        hasChanges: hasChanges,
      }}
      card={{ title: "Detay İçerik", bodyClassName: "p-6" }}
      className="flex-1 flex flex-col text-sm px-4 py-6"
    >
      {renderContent()}
    </CrudDetails>
  );
}
