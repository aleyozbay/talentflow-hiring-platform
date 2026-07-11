"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import UserService from "@/services/base/UserService";
import ResetPasswordModal from "@/components/modal/ResetPasswordModal";
import CrudDetails from "@/components/crud/CrudDetails";
import CrudFormField from "@/components/crud/CrudFormField";
import { useToast } from "@/components/ui/toast/Toast";
import { validateField, VALIDATION_PATTERNS } from "@/utils/validationUtils";

interface UserProfile {
  id?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  tcNo?: string;
}

interface ProfileTemplateProps {
  role: "admin" | "supervisor";
}

export default function ProfileTemplate({ role }: ProfileTemplateProps) {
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
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] =
    useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      setErrors({});

      const storedInfo = UserService.getStoredUserInfo();
      if (role === "admin") {
        if (storedInfo.userRole !== "admin") {
          router.push("/");
          return;
        }
      } else {
        if (
          storedInfo.userRole !== "supervisor" &&
          storedInfo.userRole !== "personel"
        ) {
          router.push("/");
          return;
        }
      }

      // Check if username exists before making API call
      if (!storedInfo.username) {
        console.error("Username not found in localStorage");
        UserService.redirectToLogin(router);
        return;
      }

      const profile = (await UserService.getUserProfile()) as any;

      if (profile) {
        const mappedProfile: UserProfile = {
          id: profile.id || null,
          firstName: profile.firstName || "",
          lastName: profile.lastName || "",
          email: profile.email || "",
          phone: profile.phone || "",
          address: profile.address || "",
          tcNo: profile.tcNo || "",
        };

        setUserProfile(mappedProfile);
        setFormData(mappedProfile);
      } else {
        // Profile is null - user session might be invalid
        console.error("Profile data is null - redirecting to login");
        showToast(
          "Profil bilgileri yüklenemedi. Lütfen tekrar giriş yapın.",
          "error",
        );
        UserService.redirectToLogin(router);
        return;
      }
    } catch (error: any) {
      console.error("Profile loading error:", error);
      showToast("Profil yüklenirken bir hata oluştu.", "error");
      // Redirect to login on any error
      UserService.redirectToLogin(router);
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

    setErrors(newErrors);

    if (Object.values(newErrors).some((err) => err)) return;

    try {
      setSaving(true);
      const response = (await UserService.updateUserProfile(
        formData as Record<string, unknown>,
      )) as any;

      if (response.success) {
        setUserProfile(formData);
        setFormData(formData);
        setEditMode(false);
        showToast("Profil başarıyla güncellendi!", "success");
        window.dispatchEvent(new CustomEvent("profileUpdated"));
      } else {
        showToast(
          response.message || "Profil güncellenirken hata oluştu!",
          "error",
        );
      }
    } catch (error: any) {
      showToast("Profil güncellenirken hata oluştu!", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(userProfile);
    setEditMode(false);
    setErrors({});
  };

  const hasChanges = () => {
    if (!userProfile || !formData) return false;
    return (
      userProfile.firstName !== formData.firstName ||
      userProfile.lastName !== formData.lastName ||
      userProfile.email !== formData.email ||
      userProfile.phone !== formData.phone ||
      userProfile.address !== formData.address
    );
  };

  return (
    <CrudDetails
      title="Profilim"
      showBack
      onBackClick={() => router.back()}
      loading={loading}
      errorMessage={!loading && !userProfile ? "Profil bulunamadı." : undefined}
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
        hasChanges: hasChanges(),
      }}
      card={{ title: "Detay İçerik", bodyClassName: "p-6" }}
      className="flex-1 flex flex-col text-sm px-4 py-6"
    >
      <div className="flex flex-col lg:flex-row gap-8 text-gray-700 text-sm items-stretch">
        <div className="flex-1 flex flex-col gap-4 h-full">
          <h2 className="text-lg font-semibold text-blue-700">
            Kişisel Bilgiler
          </h2>
          <CrudFormField
            label="İsim"
            value={
              editMode
                ? formData?.firstName || ""
                : userProfile?.firstName || ""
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
              editMode ? formData?.lastName || "" : userProfile?.lastName || ""
            }
            onChange={(val) => setFormData({ ...formData!, lastName: val })}
            editMode={editMode}
            type="text"
            placeholder="Soyisim girin"
            error={errors.lastName}
          />
        </div>

        <div className="hidden lg:block w-px bg-gray-200 self-stretch" />

        <div className="flex-1 flex flex-col gap-4 text-sm h-full">
          <h2 className="text-lg font-semibold text-blue-700">
            İletişim Bilgileri
          </h2>
          <CrudFormField
            label="E-posta"
            value={editMode ? formData?.email || "" : userProfile?.email || ""}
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
            value={editMode ? formData?.phone || "" : userProfile?.phone || ""}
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
              editMode ? formData?.address || "" : userProfile?.address || ""
            }
            onChange={(val) => setFormData({ ...formData!, address: val })}
            editMode={editMode}
            type="textarea"
            placeholder="Adres girin"
            error={errors.address}
          />
        </div>
      </div>

      <ResetPasswordModal
        open={isResetPasswordModalOpen}
        onClose={() => setIsResetPasswordModalOpen(false)}
        userId={userProfile?.id}
        userType={role === "admin" ? "admin" : "personnel"}
        onSuccess={() => setIsResetPasswordModalOpen(false)}
      />
    </CrudDetails>
  );
}
