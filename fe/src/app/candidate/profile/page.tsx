"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import UserService from "@/services/base/UserService";
import CandidateService from "@/services/base/CandidateService";
import ResetPasswordModal from "@/components/modal/ResetPasswordModal";
import { useToast } from "@/components/ui/toast/Toast";
import { FaTrash } from "react-icons/fa";
import CrudDetails from "@/components/crud/CrudDetails";
import CrudFormField from "@/components/crud/CrudFormField";
import { Button } from "@/components/ui/buttons/Button";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import { validateField, VALIDATION_PATTERNS } from "@/utils/validationUtils";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import { AuthError } from "@/types/ApiErrors";
import { logout } from "@/services/Auth";

interface UserProfile {
  id?: number;
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  phone?: string;
  address?: string;
  tcNo?: string;
}

export default function CandidateProfilePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<UserProfile | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof UserProfile, string>>
  >({});
  const [saving, setSaving] = useState(false);
  const [cvName, setCvName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] =
    useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      setErrors({});
      setFetchError(null);

      const storedInfo = UserService.getStoredUserInfo();
      if (storedInfo.userRole !== "candidate") {
        router.push("/");
        return;
      }

      const profile: any = await UserService.getUserProfile();

      if (profile) {
        const mappedProfile: UserProfile = {
          id: profile.id || null,
          firstName: profile.firstName || "",
          lastName: profile.lastName || "",
          username: profile.username || "",
          email: profile.email || "",
          phone: profile.phone || "",
          address: profile.address || "",
          tcNo: profile.tcNo || "",
        };

        setUserProfile(mappedProfile);
        setFormData(mappedProfile);

        // CV bilgisini kontrol et
        if (profile.cvUrl) {
          const fileName = profile.cvUrl.split("/").pop() || "CV dosyası";
          setCvName(fileName);
        }
      } else {
        setFetchError("Profil verileri bulunamadı.");
      }
    } catch (error: any) {
      console.error("Profile load error:", error);
      if (error instanceof AuthError) {
        logout(router);
        return;
      }
      setFetchError(formatErrorMessage(error));
      if (error.message === "Username not found") {
        UserService.redirectToLogin(router);
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditMode(true);
    setErrors({});
  };

  const validateAndSave = async () => {
    if (!formData) return;

    // Validasyon kontrolleri
    const newErrors: Partial<Record<keyof UserProfile, string>> = {};

    const firstNameError = validateField(formData.firstName, {
      label: "İsim",
      required: true,
    });
    if (firstNameError) newErrors.firstName = firstNameError;

    const lastNameError = validateField(formData.lastName, {
      label: "Soyisim",
      required: true,
    });
    if (lastNameError) newErrors.lastName = lastNameError;

    const emailError = validateField(formData.email, {
      label: "E-posta",
      type: "email",
      required: true,
    });
    if (emailError) newErrors.email = emailError;

    const phoneError = validateField(formData.phone, {
      label: "Telefon",
      type: "tel",
      required: true,
      minLength: 11,
      maxLength: 11,
    });
    if (phoneError) newErrors.phone = phoneError;

    const addressError = validateField(formData.address, {
      label: "Adres",
      required: true,
    });
    if (addressError) newErrors.address = addressError;

    // Hataları set et
    setErrors(newErrors);

    // Eğer hata varsa kaydetme
    if (Object.values(newErrors).some((err) => err)) {
      return;
    }

    // Validation başarılı, kaydet
    try {
      setSaving(true);
      setErrors({});

      if (userProfile?.id) {
        const response = await CandidateService.updateProfile(
          userProfile.id,
          formData,
        );

        if (response.success) {
          setUserProfile(formData);
          setFormData(formData);
          setEditMode(false);
          showToast("Profil başarıyla güncellendi!");

          // Header'ı güncellemek için custom event gönder
          window.dispatchEvent(new CustomEvent("profileUpdated"));
        } else {
          showToast(
            response.message || "Profil güncellenirken hata oluştu!",
            "error",
          );
        }
      }
    } catch (error: any) {
      console.error("Candidate profile save error:", error);
      if (error instanceof AuthError) {
        logout(router);
        return;
      }
      showToast(formatErrorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(userProfile);
    setEditMode(false);
    setErrors({});
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      showToast("Lütfen PDF, DOC veya DOCX formatında bir dosya seçin.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Dosya boyutu 5MB'dan küçük olmalıdır.");
      return;
    }

    try {
      if (userProfile?.id) {
        const response = await CandidateService.uploadCv(file, userProfile.id);
        console.log("response", response);

        if (response.success) {
          setCvName(response.data?.fileName || file.name);
          showToast("CV başarıyla yüklendi!");
          console.log("CV uploaded successfully");
          loadUserProfile();
        }
      }
    } catch (err) {
      console.error("CV upload error:", err);
      if (err instanceof AuthError) {
        logout(router);
        return;
      }
      showToast(formatErrorMessage(err), "error");
    }
  };
  const candidateIdStr = localStorage.getItem("userId");
  const candidateId = candidateIdStr ? Number(candidateIdStr) : null;
  const handleDeleteCv = async () => {
    if (candidateId === null || isNaN(candidateId)) {
      showToast("Kullanıcı bilgisi bulunamadı.");
      return;
    }

    confirmAlert({
      title: "Silme Onayı",
      message: "CV'yi silmek istediğinize emin misiniz?",
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              const deleteResponse =
                await CandidateService.deleteCV(candidateId);
              if (deleteResponse.success) {
                setCvName("");
                showToast("CV başarıyla silindi!");
                loadUserProfile();
              } else {
                showToast(
                  `CV silinirken hata: ${
                    deleteResponse.message || "Bilinmeyen hata"
                  }`,
                );
              }
            } catch (err) {
              console.error("CV silme hatası:", err);
              if (err instanceof AuthError) {
                logout(router);
                return;
              }
              showToast(formatErrorMessage(err), "error");
            }
          },
        },
        {
          label: "Hayır",
          onClick: () => {},
        },
      ],
    });
  };

  const renderContent = () => {
    if (!userProfile) return null;

    return (
      <>
        <div className="flex flex-col lg:flex-row gap-8 text-gray-700 text-sm items-stretch">
          {/* Sol sütun - Kişisel Bilgiler */}
          <div className="flex-1 flex flex-col gap-4 h-full">
            <h2 className="text-lg font-semibold text-blue-700">
              Kişisel Bilgiler
            </h2>

            <CrudFormField
              label="İsim"
              value={
                editMode
                  ? formData?.firstName || ""
                  : userProfile.firstName || ""
              }
              onChange={(val) => setFormData({ ...formData!, firstName: val })}
              editMode={editMode}
              type="text"
              placeholder="İsim girin"
              error={errors.firstName}
            />

            <CrudFormField
              label="Soyisim"
              value={
                editMode ? formData?.lastName || "" : userProfile.lastName || ""
              }
              onChange={(val) => setFormData({ ...formData!, lastName: val })}
              editMode={editMode}
              type="text"
              placeholder="Soyisim girin"
              error={errors.lastName}
            />

            <CrudFormField
              label="Kullanıcı Adı"
              value={userProfile.username || ""}
              editMode={false}
              type="text"
              placeholder="Kullanıcı adı"
              onChange={function (value: any): void {
                throw new Error("Function not implemented.");
              }}
            />
          </div>

          <div className="hidden lg:block w-px bg-gray-200 self-stretch" />

          {/* Sağ sütun - İletişim Bilgileri */}
          <div className="flex-1 flex flex-col gap-4 text-sm h-full">
            <h2 className="text-lg font-semibold text-blue-700">
              İletişim Bilgileri
            </h2>

            <CrudFormField
              label="E-posta"
              value={editMode ? formData?.email || "" : userProfile.email || ""}
              onChange={(val) => setFormData({ ...formData!, email: val })}
              editMode={editMode}
              type="email"
              placeholder="E-posta girin"
              error={errors.email}
              pattern={VALIDATION_PATTERNS.EMAIL_STR}
              required
            />

            <CrudFormField
              label="Telefon"
              value={editMode ? formData?.phone || "" : userProfile.phone || ""}
              onChange={(val) => setFormData({ ...formData!, phone: val })}
              editMode={editMode}
              type="tel"
              placeholder="05xxxxxxxxx"
              error={errors.phone}
              pattern={VALIDATION_PATTERNS.PHONE_STR}
              minLength={11}
              maxLength={11}
              required
            />

            <CrudFormField
              label="Adres"
              value={
                editMode ? formData?.address || "" : userProfile.address || ""
              }
              onChange={(val) => setFormData({ ...formData!, address: val })}
              editMode={editMode}
              type="textarea"
              placeholder="Adres girin"
              error={errors.address}
            />
          </div>
        </div>

        {/* CV Yükleme Bölümü */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex flex-col">
            <label className="mb-2 text-sm font-bold text-gray-700">CV:</label>
            <div className="rounded-md p-4 bg-gray-100">
              {cvName ? (
                <div className="flex items-center w-full justify-between gap-4">
                  <p className="text-sm text-green-700 mb-0">Yüklü: {cvName}</p>
                  <div className="flex-1 flex justify-end">
                    <button
                      className="ml-2 text-red-600 hover:text-red-800 p-2 rounded-full transition-colors"
                      title="CV'yi Sil"
                      onClick={handleDeleteCv}
                    >
                      <FaTrash size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center w-full justify-between gap-4">
                  <p className="text-sm text-red-500 mb-0">
                    Henüz CV yüklenmedi
                  </p>
                  <div className="flex-1 flex justify-end">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      ref={fileInputRef}
                      className="hidden"
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      CV Yükle
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <CrudDetails
      title="Profilim"
      showBack
      onBackClick={() => router.back()}
      loading={loading}
      errorMessage={fetchError || undefined}
      onRetry={loadUserProfile}
      isEmpty={!userProfile}
      emptyMessage="Profil bulunamadı."
      editState={{
        mode: editMode ? "edit" : "view",
        onEdit: handleEdit,
        onSave: validateAndSave,
        onCancel: handleCancel,
        viewButtons: [
          {
            label: "Şifre Sıfırla",
            variant: "secondary",
            onClick: () => setIsResetPasswordModalOpen(true),
          },
          {
            label: "Düzenle",
            variant: "primary",
            onClick: handleEdit,
          },
        ],
        editButtons: [
          {
            label: saving ? "Kaydediyor..." : "Düzenlemeyi Bitir",
            variant: "primary",
            onClick: validateAndSave,
            loading: saving,
            disabled: saving,
          },
        ],
      }}
      card={{ title: "Detay İçerik", bodyClassName: "p-6" }}
      className="flex-1 flex flex-col text-sm px-4 py-6"
    >
      {renderContent()}
      <ResetPasswordModal
        open={isResetPasswordModalOpen}
        onClose={() => setIsResetPasswordModalOpen(false)}
        userId={userProfile?.id}
        userType="candidate"
        onSuccess={() => setIsResetPasswordModalOpen(false)}
      />
    </CrudDetails>
  );
}
