"use client";
import React, { useState } from "react";
import Modal from "./Modal";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { Button } from "@/components/ui/buttons/Button";
import { useToast } from "@/components/ui/toast/Toast";
import { validateField } from "@/utils/validationUtils";

import { API_BASE_URL } from "@/constants/ApiFields";

interface ResetPasswordModalProps {
  open: boolean;
  onClose: () => void;
  userId?: string | number;
  id?: string | number;
  userType?: "candidate" | "personnel" | "admin";
  resetPasswordEndpoint?: string;
  onSuccess: () => void;
}

export default function ResetPasswordModal({
  open,
  onClose,
  userId,
  id,
  userType = "candidate",
  resetPasswordEndpoint,
  onSuccess,
}: ResetPasswordModalProps) {
  const actualUserId = userId ?? id;
  const [fields, setFields] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
    general?: string;
  }>({});
  const { showToast } = useToast();

  const validateFields = () => {
    const newErrors: typeof errors = {};

    const passError = validateField(fields.newPassword, {
      label: "Yeni şifre",
      required: true,
      minLength: 6,
      maxLength: 20,
    });
    if (passError) newErrors.newPassword = passError;

    const confirmError = validateField(fields.confirmPassword, {
      label: "Şifre tekrarı",
      required: true,
    });
    if (confirmError) {
      newErrors.confirmPassword = confirmError;
    } else if (fields.newPassword !== fields.confirmPassword) {
      newErrors.confirmPassword = "Şifreler eşleşmiyor";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getEndpoint = () => {
    if (resetPasswordEndpoint) {
      return resetPasswordEndpoint;
    }
    if (!actualUserId) {
      throw new Error("Kullanıcı ID bulunamadı");
    }
    if (userType === "personnel") {
      return `/personnel/reset-password/${actualUserId}`;
    }
    if (userType === "admin") {
      return `/personnel/reset-password/${actualUserId}`;
    }
    return `/candidate/reset-password/${actualUserId}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateFields()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      if (!actualUserId) {
        throw new Error("Kullanıcı ID gereklidir");
      }

      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Token bulunamadı");
      }

      const endpoint = getEndpoint();
      const fullUrl = `${API_BASE_URL}${endpoint}`;
      const response = await fetch(fullUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          newPassword: fields.newPassword,
          confirmPassword: fields.confirmPassword,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Şifre sıfırlama başarısız");
      }

      showToast("Şifre başarıyla sıfırlandı!", "success");
      onSuccess();
      onClose();
      setFields({ newPassword: "", confirmPassword: "" });
    } catch (error: any) {
      setErrors({
        general: error.message || "Şifre sıfırlama sırasında bir hata oluştu",
      });
      showToast(
        error.message || "Şifre sıfırlama sırasında bir hata oluştu",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFields({ newPassword: "", confirmPassword: "" });
    setErrors({});
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Şifre Sıfırlama">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.general && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {errors.general}
          </div>
        )}

        <InputField
          id="newPassword"
          type={InputType.PASSWORD}
          label="Yeni Şifre"
          placeholder="Yeni şifrenizi girin"
          value={fields.newPassword}
          onChange={(e) =>
            setFields({ ...fields, newPassword: e.target.value })
          }
          error={errors.newPassword}
        />

        <InputField
          id="confirmPassword"
          type={InputType.PASSWORD}
          label="Şifre Tekrarı"
          placeholder="Yeni şifrenizi tekrar girin"
          value={fields.confirmPassword}
          onChange={(e) =>
            setFields({ ...fields, confirmPassword: e.target.value })
          }
          error={errors.confirmPassword}
        />

        <div className="flex gap-3 justify-end pt-4">
          <Button
            type="button"
            onClick={handleClose}
            variant="secondary"
            disabled={loading}
          >
            Vazgeç
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            isLoading={loading}
          >
            Şifre Sıfırla
          </Button>
        </div>
      </form>
    </Modal>
  );
}
