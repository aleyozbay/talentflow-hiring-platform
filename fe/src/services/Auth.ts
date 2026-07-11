import {
  USERNAME_FIELD,
  PASSWORD_FIELD,
  ROLE_FIELD,
  AUTH_LOGIN_API,
} from "@/constants/ApiFields";
import { ROLES } from "@/constants/RolePaths";

export class KvkkConsentRequiredError extends Error {
  constructor(message: string = "KVKK onayı gerekiyor") {
    super(message);
    this.name = "KvkkConsentRequiredError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor(message: string = "Kullanıcı adı veya şifre hatalı") {
    super(message);
    this.name = "InvalidCredentialsError";
  }
}

export async function login(username: string, password: string) {
  const res = await fetch(AUTH_LOGIN_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      [USERNAME_FIELD]: username,
      [PASSWORD_FIELD]: password,
    }),
  });

  // Handle 409 KVKK consent required
  if (res.status === 409) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData?.message || "KVKK onayı gerekiyor";
    throw new KvkkConsentRequiredError(message);
  }

  // Handle 401 Invalid credentials
  if (res.status === 401) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData?.message || "Kullanıcı adı veya şifre hatalı";
    throw new InvalidCredentialsError(message);
  }

  // Handle other errors
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const message = errorData?.message || "Giriş başarısız!";
    throw new Error(message);
  }

  const data = await res.json();
  // Store tokens and user information
  if (data.token) {
    localStorage.setItem("token", data.token);
  }
  if (data.refreshToken) {
    localStorage.setItem("refreshToken", data.refreshToken);
  }
  if (data[ROLE_FIELD]) {
    localStorage.setItem("userRole", data[ROLE_FIELD]);
  }
  return data;
}

export async function loginWithKvkkConsent(username: string, password: string) {
  try {
    return await login(username, password);
  } catch (error) {
    if (error instanceof KvkkConsentRequiredError) {
      // KVKK onayı gerekiyor, bu durumda login sayfasında KVKK modal'ı gösterilecek
      throw error;
    }
    throw error;
  }
}

export function requireAuth(router: any): string | null {
  const { role } = getRoleInfo();
  if (!role) {
    router.replace("/login");
    return null;
  }
  return role;
}
// Merkezi rol alma ve mapping fonksiyonu
export function getRoleInfo() {
  if (typeof window === "undefined")
    return { role: null, path: "/", label: "" };
  const role = localStorage.getItem("userRole");
  const roles: Record<string, any> = ROLES;
  return {
    role,
    path: role && roles[role]?.path ? roles[role].path : "/",
    label: role && roles[role]?.label ? roles[role].label : "",
  };
}
export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}
export function logout(router?: any) {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
  }
  if (router) {
    try {
      router.replace("/login");
      return;
    } catch {
      // ignore and fallback
    }
  }
  if (typeof window !== "undefined") window.location.href = "/login";
}
export { ROLES };
