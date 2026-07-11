import {
  CANDIDATE_FUNCTION_API,
  CANDIDATE_ID_FIELD,
  CANDIDATES_CREATE_API,
} from "@/constants/ApiFields";
import { ApiError } from "@/types/ApiErrors";

// Aday oluşturma fonksiyonu
export async function createCandidate(candidate: any): Promise<any | null> {
  const token = localStorage.getItem("token");
  const response = await fetch(CANDIDATES_CREATE_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(candidate),
  });

  const contentType = response.headers.get("content-type") || "";
  const isJsonResponse = contentType.includes("application/json");
  const responseData = isJsonResponse
    ? await response.json().catch(() => null)
    : await response.text().catch(() => "");

  if (response.ok) {
    return responseData;
  }

  const errorMessage =
    (typeof responseData === "object" && responseData?.message) ||
    (typeof responseData === "string" && responseData) ||
    "Aday oluşturulamadı";

  throw new ApiError(errorMessage, response.status, responseData);
}

// Ek işlem gönderme fonksiyonu (isteğe bağlı)
export async function sendCandidateFunction(candidate: any) {
  const candidateId = candidate[CANDIDATE_ID_FIELD];
  try {
    const token = localStorage.getItem("token");
    const response = await fetch(CANDIDATE_FUNCTION_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ id: candidateId }),
    });

    if (response.ok) {
      alert("İşlem başarılı!");
    } else {
      alert(`İşlem başarısız! Gönderilen aday id: ${candidateId}`);
    }
  } catch (e) {
    alert(`Bir hata oluştu! Gönderilen aday id: ${candidateId}`);
  }
}

export async function getCandidateFormLink({
  candidate,
}: {
  candidate: any;
}): Promise<string | null> {
  const candidateId = candidate[CANDIDATE_ID_FIELD];
  try {
    const token = localStorage.getItem("token");
    const response = await fetch("/api/candidate/generate-form-token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ id: candidateId }),
    });
    if (response.ok) {
      const data = await response.json();
      return `/form/${data.token}`;
    } else {
      return null;
    }
  } catch (e) {
    return null;
  }
}

export function generateCandidateFormLink(candidate: any) {
  // Demo amaçlı, gerçek projede secret .env'den gelmeli ve backend ile uyumlu olmalı
  const payload = {
    id: candidate[CANDIDATE_ID_FIELD],
    firstName: candidate.firstName,
    lastName: candidate.lastName,
    email: candidate.email,
    ts: Date.now(),
  };
  // Sadece base64 ile encode ediliyor (güvenlik için backend JWT önerilir)
  const token = btoa(JSON.stringify(payload));
  return `/form/${token}`;
}
