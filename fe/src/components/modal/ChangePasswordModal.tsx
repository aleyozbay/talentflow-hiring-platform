"use client";
import React, { useState } from "react";
import Modal from "./Modal";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { Button } from "@/components/ui/buttons/Button";
import { CANDIDATE_CHANGE_PASSWORD_API } from "@/constants/ApiFields";
import { useToast } from "@/components/ui/toast/Toast";
import BrandMark from "@/components/brand/BrandMark";

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  candidateId: string;
  onSuccess: () => void;
}

export default function ChangePasswordModal({
  open,
  onClose,
  candidateId,
  onSuccess,
}: ChangePasswordModalProps) {
  const [fields, setFields] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
    general?: string;
  }>({});
  const { showToast } = useToast();

  const validateFields = () => {
    const newErrors: typeof errors = {};

    if (!fields.currentPassword) {
      newErrors.currentPassword = "Mevcut şifre gereklidir";
    }

    if (!fields.newPassword) {
      newErrors.newPassword = "Yeni şifre gereklidir";
    } else if (fields.newPassword.length < 6) {
      newErrors.newPassword = "Yeni şifre en az 6 karakter olmalıdır";
    } else if (fields.newPassword.length > 20) {
      newErrors.newPassword = "Yeni şifre en fazla 20 karakter olmalıdır";
    }

    if (!fields.confirmPassword) {
      newErrors.confirmPassword = "Şifre tekrarı gereklidir";
    } else if (fields.newPassword !== fields.confirmPassword) {
      newErrors.confirmPassword = "Şifreler eşleşmiyor";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateFields()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token bulunamadı");
      }

      const response = await fetch(`${CANDIDATE_CHANGE_PASSWORD_API}/${candidateId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: fields.currentPassword,
          newPassword: fields.newPassword,
          confirmPassword: fields.confirmPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Şifre değiştirme başarısız");
      }

      showToast("Şifre başarıyla değiştirildi!", "success");
      onSuccess();
      onClose();
    } catch (error: any) {
      setErrors({
        general: error.message || "Şifre değiştirme sırasında bir hata oluştu",
      });
      showToast(error.message || "Şifre değiştirme başarısız!", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setFields({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setErrors({});
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title=""
      hideClose={loading}
      className="max-w-lg"
    >
      <div className="flex flex-col items-center">
        <BrandMark className="mb-5" />
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          İlk Giriş - Şifre Değiştirme
        </h3>
        <p className="text-sm text-gray-600 mb-6 text-center">
          Güvenliğiniz için lütfen şifrenizi değiştirin
        </p>
        
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          <InputField
            id="currentPassword"
            type={InputType.PASSWORD}
            value={fields.currentPassword}
            onChange={(e) =>
              setFields((prev) => ({ ...prev, currentPassword: e.target.value }))
            }
            placeholder="Mevcut Şifre"
            autoComplete="current-password"
            className="w-full"
            error={errors.currentPassword}
          />

          <InputField
            id="newPassword"
            type={InputType.PASSWORD}
            value={fields.newPassword}
            onChange={(e) =>
              setFields((prev) => ({ ...prev, newPassword: e.target.value }))
            }
            placeholder="Yeni Şifre"
            autoComplete="new-password"
            className="w-full"
            error={errors.newPassword}
          />

          <InputField
            id="confirmPassword"
            type={InputType.PASSWORD}
            value={fields.confirmPassword}
            onChange={(e) =>
              setFields((prev) => ({ ...prev, confirmPassword: e.target.value }))
            }
            placeholder="Yeni Şifre Tekrar"
            autoComplete="new-password"
            className="w-full"
            error={errors.confirmPassword}
          />

          {errors.general && (
            <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200 mb-2">
              {errors.general}
            </div>
          )}

          <Button
            type="submit"
            variant="login"
            size="md"
            className="w-full mt-6"
            disabled={loading}
          >
            {loading ? "Değiştiriliyor..." : "Şifreyi Değiştir"}
          </Button>
        </form>
      </div>
    </Modal>
  );
}
