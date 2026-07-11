"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import {
  login,
  getRoleInfo,
  KvkkConsentRequiredError,
  InvalidCredentialsError,
} from "@/services/Auth";
import { KvkkModal } from "@/services/KvkkModal";
import {
  USERNAME_FIELD,
  PASSWORD_FIELD,
  ROLE_FIELD,
  AUTH_GET_ROLE_API,
  API_BASE_URL,
} from "@/constants/ApiFields";
import { Button } from "@/components/ui/buttons/Button";
import { BACKEND_TO_FRONTEND_ROLE } from "@/constants/RolePaths";
import { useToast } from "@/components/ui/toast/Toast";
import InputField, { InputType } from "@/components/ui/input/InputField";
import ChangePasswordModal from "@/components/modal/ChangePasswordModal";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import BrandMark from "@/components/brand/BrandMark";

export default function LoginPage() {
  const [fields, setFields] = useState({
    [USERNAME_FIELD]: "",
    [PASSWORD_FIELD]: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showKvkkModal, setShowKvkkModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [candidateId, setCandidateId] = useState<string>("");
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    const { role, path } = getRoleInfo();
    if (role) {
      router.replace(path);
    }
  }, [router]);

 const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  const username = fields[USERNAME_FIELD]?.trim();
  const password = fields[PASSWORD_FIELD]?.trim();

  if (!username) {
    showToast("Lütfen kullanıcı adınızı giriniz", "error");
    return;
  }

  if (!password) {
    showToast("Lütfen şifrenizi giriniz", "error");
    return;
  }

  // Backend olmadan çalışan demo yönetici girişi
  if (
    username === "admin@talentflow.com" &&
    password === "admin123"
  ) {
    localStorage.setItem("token", "demo-token");
    localStorage.setItem("refreshToken", "demo-refresh-token");
    localStorage.setItem("userRole", "admin");
    localStorage.setItem("username", username);
    localStorage.setItem("userId", "1");

    showToast("Demo giriş başarılı", "success");
    router.push("/admin");
    return;
  }

  // Gerçek backend girişi
  try {
    const user = await login(username, password);
    await handleSuccessfulLogin(user);
  } catch (err: any) {
    if (err instanceof KvkkConsentRequiredError) {
      setShowKvkkModal(true);
      showToast(err.message, "error");
    } else if (err instanceof InvalidCredentialsError) {
      showToast(err.message, "error");
    } else {
      showToast(formatErrorMessage(err), "error");
    }
  }
};

  const handleSuccessfulLogin = async (user: any) => {
    const token = localStorage.getItem("token");
    if (!token) {
      showToast("Giriş başarısız!", "error");
      return;
    }

    // User ID'yi farklı field'lardan almaya çalış
    let userId = user?.id || user?.userId || user?.user_id || "";
    // Eğer hala user ID yoksa, username'den profil çekerek ID'yi al
    if (!userId && fields[USERNAME_FIELD]) {
      try {
        const profileResponse = await fetch(
          `${API_BASE_URL}/auth/getprofile/${fields[USERNAME_FIELD]}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          userId = profileData?.id || profileData?.userId || "";
        }
      } catch (profileErr) {
        console.error("Profile fetch error:", profileErr);
        showToast(formatErrorMessage(profileErr), "error");
      }
    }

    const res = await fetch(AUTH_GET_ROLE_API, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      console.error("Rol alınamadı:", res.statusText);
      showToast("Giriş başarısız!", "error");
      return;
    }
    const rawRole = await res.text();
    const backendRole = rawRole.trim().toUpperCase();
    const mappedRole =
      (BACKEND_TO_FRONTEND_ROLE as Record<string, string>)[backendRole] ||
      backendRole.toLowerCase();
    localStorage.setItem("userRole", mappedRole);
    localStorage.setItem("username", fields[USERNAME_FIELD]); // Username'i kaydet
    localStorage.setItem("userId", String(userId || "")); // UserId'yi kaydet

    // Check if this is first login
    if (user?.firstLogin === true && mappedRole === "candidate") {
      setCandidateId(String(userId || ""));
      setShowChangePasswordModal(true);
      return; // Don't redirect yet, wait for password change
    }

    if (mappedRole === "admin") router.push("/admin");
    else if (mappedRole === "candidate") router.push("/candidate");
    else if (mappedRole === "supervisor") router.push("/supervisor");
    else if (mappedRole === "personel") router.push("/supervisor");
    else showToast("Bilinmeyen rol: " + mappedRole, "error");
  };

  const handleKvkkAccept = () => {
    setShowKvkkModal(false);
    // KVKK onayı sonrası login işlemini tekrar dene
    handleLoginRetry(fields[USERNAME_FIELD], fields[PASSWORD_FIELD]);
  };

  const handleLoginRetry = async (username: string, password: string) => {
    try {
      const user = await login(username, password);
      await handleSuccessfulLogin(user);
    } catch (err: any) {
      if (err instanceof KvkkConsentRequiredError) {
        showToast("KVKK onayı hala gerekiyor!", "error");
      } else if (err instanceof InvalidCredentialsError) {
        showToast(err.message, "error");
      } else {
        showToast(formatErrorMessage(err), "error");
      }
    }
  };

  const handlePasswordChangeSuccess = () => {
    // After successful password change, redirect to candidate page
    router.push("/candidate");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-violet-950 to-indigo-900 px-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-black/30 lg:grid lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden min-h-[620px] flex-col justify-between bg-gradient-to-br from-violet-700 via-indigo-700 to-teal-600 p-12 text-white lg:flex">
          <BrandMark className="[&_*]:text-white" />
          <div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.28em] text-violet-100">Recruit smarter</p>
            <h1 className="max-w-md text-5xl font-black leading-tight">Aday yolculuğunu tek bir çalışma alanında yönetin.</h1>
            <p className="mt-5 max-w-lg text-lg leading-8 text-indigo-100">Başvurular, sınavlar, görüşmeler ve değerlendirmeler için modern bir işe alım deneyimi.</p>
          </div>
          <p className="text-sm text-white/70">TalentFlow Recruitment Workspace</p>
        </section>
        <div className="flex min-h-[620px] flex-col justify-center p-8 sm:p-12">
          <BrandMark className="mb-10 lg:hidden" />
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-violet-600">Hoş geldiniz</p>
            <h2 className="mt-2 text-3xl font-black text-slate-900">Hesabınıza giriş yapın</h2>
            <p className="mt-2 text-slate-500">İşe alım süreçlerinize kaldığınız yerden devam edin.</p>
          </div>
        <form className="w-full flex flex-col gap-4" onSubmit={handleLogin}>
          <InputField
            id={USERNAME_FIELD}
            type={InputType.TEXT}
            value={fields[USERNAME_FIELD]}
            onChange={(e) =>
              setFields((f) => ({ ...f, [USERNAME_FIELD]: e.target.value }))
            }
            placeholder="Kullanıcı Adı"
            autoComplete="username"
            className="mt-4 mb-2 w-full"
          />
          <div className="relative w-full">
            <InputField
              id={PASSWORD_FIELD}
              type={showPassword ? InputType.TEXT : InputType.PASSWORD}
              value={fields[PASSWORD_FIELD]}
              onChange={(e) =>
                setFields((f) => ({ ...f, [PASSWORD_FIELD]: e.target.value }))
              }
              placeholder="Şifre"
              autoComplete="current-password"
              className="w-full pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label={showPassword ? "Şifreyi Gizle" : "Şifreyi Göster"}
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>
          <Button
            type="submit"
            variant="login"
            size="md"
            className="w-full mt-2"
          >
            Giriş
          </Button>
        </form>
        </div>
      </div>

      {/* KVKK Modal */}
      <KvkkModal
        open={showKvkkModal}
        setOpen={setShowKvkkModal}
        onAccept={handleKvkkAccept}
        loginCredentials={fields}
        onLoginRetry={handleLoginRetry}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        open={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
        candidateId={candidateId}
        onSuccess={handlePasswordChangeSuccess}
      />
    </div>
  );
}
