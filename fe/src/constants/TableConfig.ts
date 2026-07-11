import React from "react";
import {
  CANDIDATE_FIRST_NAME_FIELD,
  CANDIDATE_LAST_NAME_FIELD,
} from "@/constants/ApiFields";
import "@/utils/stringUtils";

// Başvuru durumu enum'u
export enum ApplicationStatuses {
  ACIK = "Açık",
  KAPATILDI = "Kapalı",
  DONDURULDU = "Donduruldu",
}

// Tarih formatlama fonksiyonu (bu aynı kalacak)
const formatDate = (value: any): string => {
  if (value && typeof value === "string") {
    // Önceki tarih formatını DD.MM.YYYY yapmak için düzenleme
    if (value.includes("T")) {
      const datePart = value.split("T")[0];
      const [year, month, day] = datePart.split("-");
      return `${day}.${month}.${year}`;
    }
    return value;
  }
  return value || "";
};

const shortenUrl = (value: any): string => {
  const baseUrl = "http://localhost:8000/room/meeting";
  if (typeof value === "string" && value.startsWith(baseUrl)) {
    return baseUrl;
  }
  return value || "";
};

const formatExamType = (value: any): string => {
  const typeMap: Record<string, string> = {
    TECHNICAL: "Teknik Test",
    PERSONALITY: "Kişilik Testi",
    ENGLISH: "İngilizce Testi",
  };
  return value && typeof value === "string"
    ? typeMap[value] || value
    : value || "";
};

export const columns = {
  candidatePage: [
    { key: "created_at", label: "Eklenme Tarihi", render: formatDate },
    { key: CANDIDATE_FIRST_NAME_FIELD, label: "Ad" },
    { key: CANDIDATE_LAST_NAME_FIELD, label: "Soyad" },
    { key: "email", label: "E-posta" },
    { key: "phone", label: "Telefon" },
    { key: "applicationType", label: "Başvuru Türü" },
  ],
  personnelPage: [
    { key: "firstName", label: "Ad" },
    { key: "lastName", label: "Soyad" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Telefon" },
    {
      key: "role",
      label: " ",
      className: "w-8 text-right",
      render: (value: string) =>
        value === "ROLE_ADMIN"
          ? React.createElement(
              "span",
              {
                className:
                  "inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700",
              },
              "Admin",
            )
          : "",
    },
  ],
  usersPage: [
    { key: "created_at", label: "Eklenme Tarihi", render: formatDate },
    { key: "firstName", label: "Ad" },
    { key: "lastName", label: "Soyad" },
    { key: "email", label: "E-posta" },
    { key: "role", label: "Rol" },
  ],
  examsPage: [
    { key: "created_at", label: "Oluşturulma Tarihi", render: formatDate },
    { key: "name", label: "Ad" },
    { key: "type", label: "Tür", render: formatExamType },
    { key: "totalQuestions", label: "Soru Sayısı" },
    { key: "duration", label: "Süre" },
  ],

  evaluationPage: [
    {
      key: "evaluationGroupName",
      label: "Değerlendirme Grubu",
      className: "w-140",
    },
    { key: "title", label: "Değerlendirme Başlığı", className: "w-140" },
    { key: "maxScore", label: "Max Puanı", className: "w-30 text-center" },
  ],

  meetingsPage: [
    { key: "date", label: "Tarih", render: formatDate },
    { key: "topic", label: "Açıklama" },
    { key: "url", label: "URL", render: (url: string) => shortenUrl(url) },
    { key: "attendeeNames", label: "Katılımcılar" },
  ],

  applicationPage: [
    {
      key: "applicationDate",
      label: "Başvuru Oluşturulma Tarihi",
      render: formatDate,
    },
    { key: "applicationTitle", label: "Başvuru Başlığı" },
    { key: "applicationType", label: "Başvuru Türü" },
    {
      key: "applicationStatus",
      label: "İlan Durumu",
      render: (value: string) =>
        value === "ACIK"
          ? "Açık"
          : value === "KAPATILDI"
            ? "Kapalı"
            : value === "DONDURULDU"
              ? "Donduruldu"
              : value,
    },
  ],

  managementPage: [
    {
      key: "typeName",
      label: "Tür",
    },
    {
      key: "name",
      label: "İsim",
    },
  ],

  supervisorCandidatePage: [
    { key: "created_at", label: "Eklenme Tarihi", render: formatDate },
    { key: CANDIDATE_FIRST_NAME_FIELD, label: "İsim" },
    { key: CANDIDATE_LAST_NAME_FIELD, label: "Soyisim" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Telefon" },
    { key: "applicationType", label: "Başvuru Türü" },
  ],
  supervisorEvaluationPage: [
    {
      key: "evaluationGroupName",
      label: "Değerlendirme Grubu",
      className: "min-w-[160px]",
    },
    {
      key: "evaluationTitle",
      label: "Değerlendirme Başlığı",
      className: "min-w-[120px]",
    },
    { key: "candidateName", label: "Aday", className: "min-w-[140px]" },
  ],
  candidateExamsPage: [
    { key: "date", label: "Tarih", render: formatDate },
    { key: "examName", label: "Ad" },
    { key: "type", label: "Tür", render: formatExamType },
    { key: "numberOfQuestions", label: "Soru Sayısı" },
    { key: "duration", label: "Süre" },
  ],
  candidateMeetingsPage: [
    { key: "date", label: "Tarih", render: formatDate },
    { key: "topic", label: "Açıklama" },
    { key: "url", label: "URL", render: shortenUrl },
  ],
  questionPoolPage: [
    { key: "questionGroup", label: "Soru Grubu" },
    { key: "label", label: "Soru Etiketi" },
    { key: "questionType", label: "Soru Tipi" },
    { key: "questionText", label: "Soru" },
    { key: "difficulty", label: "Zorluk" },
    { key: "questionPoint", label: "Soru Puanı" },
  ],
  supervisorMeetingsPage: [
    { key: "date", label: "Tarih", render: formatDate },
    { key: "topic", label: "Açıklama" },
    { key: "url", label: "URL", render: shortenUrl },
    { key: "attendeeNames", label: "Katılımcılar" },
  ],
  adminMyEvaluationsPage: [
    {
      key: "evaluationGroupName",
      label: "Değerlendirme Grubu",
      className: "min-w-[160px]",
    },
    {
      key: "evaluationTitle",
      label: "Değerlendirme Başlığı",
      className: "min-w-[120px]",
    },
    { key: "candidateName", label: "Aday", className: "min-w-[140px]" },
  ],
  adminMyMeetingsPage: [
    { key: "date", label: "Tarih", render: formatDate },
    { key: "topic", label: "Açıklama" },
    { key: "url", label: "URL", render: shortenUrl },
    { key: "attendeeNames", label: "Katılımcılar" },
  ],
};

export const filterConfig = {
  candidatePage: [
    { name: "created_at", label: "Eklenme Tarihi", type: "date" as const },
    { name: CANDIDATE_FIRST_NAME_FIELD, label: "Ad" },
    { name: CANDIDATE_LAST_NAME_FIELD, label: "Soyad" },
    { name: "email", label: "E-posta" },
    { name: "phone", label: "Telefon" },
    {
      name: "applicationType",
      label: "Başvuru Türü",
      type: "select" as const,
    },
  ],
  personnelPage: [
    { name: "firstName", label: "Ad", type: "text" as const },
    { name: "lastName", label: "Soyad", type: "text" as const },
    { name: "email", label: "Email", type: "text" as const },
    { name: "phone", label: "Telefon", type: "text" as const },
    {
      name: "status",
      label: "Durum",
      type: "select" as const,
      options: [
        { value: "aktif", label: "Aktif" },
        { value: "pasif", label: "Pasif" },
      ],
    },
  ],
  usersPage: [
    { name: "firstName", label: "Ad" },
    { name: "lastName", label: "Soyad" },
    { name: "email", label: "E-posta" },
    { name: "role", label: "Rol" },
  ],
  examsPage: [
    { name: "created_at", label: "Oluşturulma Tarihi", type: "date" as const },
    { name: "name", label: "Ad" },
    {
      name: "type",
      label: "Tür",
      type: "select" as const,
      options: [
        { value: "", label: "Tümü" },
        { value: "TECHNICAL", label: "Teknik Test" },
        { value: "ENGLISH", label: "İngilizce Test" },
        { value: "PERSONALITY", label: "Kişilik Testi" },
      ],
    },
    { name: "totalQuestions", label: "Soru Sayısı" },
    { name: "activeCount", label: "Aktif Kişi Sayısı" },
    { name: "duration", label: "Süre" },
  ],

  evaluationPage: [
    {
      name: "evaluationGroupName",
      label: "Değerlendirme Grubu",
      type: "select" as const,
    },
    { name: "title", label: "Değerlendirme Başlığı" },
    { name: "maxScore", label: "Max Puanı" },
  ],

  meetingsPage: [
    { name: "date", label: "Tarih", type: "date" as const },
    { name: "topic", label: "Açıklama", type: "text" as const },
    { name: "url", label: "URL", type: "text" as const },
    { name: "attendeeNames", label: "Katılımcılar", type: "text" as const },
  ],

  applicationPage: [
    { name: "applicationType", label: "Başvuru Türü", type: "select" as const },
    {
      name: "applicationDate",
      label: "Başvuru Oluşturulma Tarihi",
      type: "date" as const,
    },
    {
      name: "applicationTitle",
      label: "Başvuru Başlığı",
      type: "text" as const,
      filterable: true,
    },
    {
      name: "applicationStatus",
      label: "İlan Durumu",
      type: "select" as const,
      options: [
        { value: "", label: "Tümü" },
        { value: "ACIK", label: "Açık" },
        { value: "KAPATILDI", label: "Kapalı" },
        { value: "DONDURULDU", label: "Donduruldu" },
      ],
    },
  ],

  managementPage: [
    {
      name: "typeName",
      label: "Tür",
      type: "select" as const,
      options: [
        { value: "", label: "Tümü" },
        { value: "application-type", label: "Başvuru Türü" },
        { value: "evaluation-group", label: "Değerlendirme Grubu" },
        { value: "question-group", label: "Soru Grubu" },
        { value: "tag", label: "Etiket" },
      ],
    },
    {
      name: "name",
      label: "İsim",
      type: "text" as const,
      placeholder: "İsim ile ara...",
    },
  ],

  supervisorCandidatePage: [
    { name: "created_at", label: "Eklenme Tarihi" },
    { name: CANDIDATE_FIRST_NAME_FIELD, label: "İsim" },
    { name: CANDIDATE_LAST_NAME_FIELD, label: "Soyisim" },
    { name: "email", label: "Email" },
    { name: "phone", label: "Telefon" },
    {
      name: "applicationType",
      label: "Başvuru Türü",
      type: "select" as const,
    },
  ],
  supervisorEvaluationPage: [
    {
      name: "evaluationGroupName",
      label: "Değerlendirme Grubu",
      type: "select" as const,
    },
    { name: "evaluationTitle", label: "Değerlendirme Başlığı" },
    { name: "candidateName", label: "Aday" },
  ],
  candidateExamsPage: [
    { name: "date", label: "Tarih", type: "date" as const },
    { name: "examName", label: "Ad" },
    {
      name: "type",
      label: "Tür",
      type: "select" as const,
      options: [
        { value: "", label: "Tümü" },
        { value: "TECHNICAL", label: "Teknik Test" },
        { value: "ENGLISH", label: "İngilizce Test" },
        { value: "PERSONALITY", label: "Kişilik Testi" },
      ],
    },
    { name: "numberOfQuestions", label: "Soru Sayısı" },
    { name: "activeCount", label: "Aktif Kişi Sayısı" },
    { name: "duration", label: "Süre" },
    { name: "status", label: "Durum", type: "select" as const },
  ],

  candidateMeetingsPage: [
    { name: "date", label: "Tarih", type: "date" as const },
    { name: "topic", label: "Açıklama", type: "text" as const },
    { name: "url", label: "URL", type: "text" as const },
  ],

  questionPoolPage: [
    {
      name: "questionGroup",
      label: "Soru Grubu",
      type: "select" as const,
      // options will be injected dynamically
    },
    {
      name: "label",
      label: "Soru Etiketi",
      type: "select" as const,
      // options will be injected dynamically
    },
    {
      name: "questionType",
      label: "Soru Tipi",
      type: "select" as const,
      options: [
        { value: "", label: "Tümü" },
        { value: "Çoktan Seçmeli", label: "Çoktan Seçmeli" },
        { value: "Klasik", label: "Klasik" },
        { value: "Doğru/Yanlış", label: "Doğru/Yanlış" },
      ],
    },
    { name: "questionText", label: "Soru" },
    {
      name: "difficulty",
      label: "Zorluk",
      type: "select" as const,
      options: [
        { value: "", label: "Tümü" },
        { value: "Kolay", label: "Kolay" },
        { value: "Orta", label: "Orta" },
        { value: "Zor", label: "Zor" },
      ],
    },
    { name: "questionPoint", label: "Puan" },
  ],

  supervisorMeetingsPage: [
    { name: "date", label: "Tarih", type: "date" as const },
    { name: "topic", label: "Açıklama", type: "text" as const },
    { name: "url", label: "URL", type: "text" as const },
    { name: "attendeeNames", label: "Katılımcılar", type: "text" as const },
  ],
  adminMyEvaluationsPage: [
    {
      name: "evaluationGroupName",
      label: "Değerlendirme Grubu",
      type: "select" as const,
    },
    { name: "evaluationTitle", label: "Değerlendirme Başlığı" },
    { name: "candidateName", label: "Aday" },
  ],
  adminMyMeetingsPage: [
    { name: "date", label: "Tarih", type: "date" as const },
    { name: "topic", label: "Açıklama", type: "text" as const },
    { name: "url", label: "URL", type: "text" as const },
    { name: "attendeeNames", label: "Katılımcılar", type: "text" as const },
  ],
};

// Export konfigürasyonu - Her sayfa için özel başlıklar
export const exportConfig = {
  candidatePage: {
    fieldNames: [
      "created_at",
      "firstName",
      "lastName",
      "email",
      "phone",
      "applicationType",
    ],
    headers: [
      "Eklenme Tarihi",
      "Ad",
      "Soyad",
      "E-posta",
      "Telefon",
      "Başvuru Türü",
    ],
  },
  personnelPage: {
    fieldNames: ["firstName", "lastName", "email", "phone"],
    headers: ["Ad", "Soyad", "Email", "Telefon"],
  },
  usersPage: {
    fieldNames: ["created_at", "firstName", "lastName", "email", "role"],
    headers: ["Eklenme Tarihi", "Ad", "Soyad", "E-posta", "Rol"],
  },
  examsPage: {
    fieldNames: ["created_at", "name", "type", "totalQuestions", "duration"],
    headers: ["Oluşturulma Tarihi", "Ad", "Tür", "Soru Sayısı", "Süre"],
  },
  evaluationPage: {
    fieldNames: ["evaluationGroupName", "title", "maxScore"],
    headers: ["Değerlendirme Grubu", "Değerlendirme Başlığı", "Max Puanı"],
  },
  meetingsPage: {
    fieldNames: ["meetingDate", "meetingNote", "meetingUrl", "personnelList"],
    headers: ["Tarih", "Açıklama", "URL", "Katılımcılar"],
  },
  applicationPage: {
    fieldNames: [
      "applicationDate",
      "applicationTitle",
      "applicationType",
      "applicationStatus",
    ],
    headers: [
      "Başvuru Oluşturulma Tarihi",
      "Başvuru Başlığı",
      "Başvuru Türü",
      "İlan Durumu",
    ],
  },
  managementPage: {
    fieldNames: ["type", "name"],
    headers: ["Tür", "İsim"],
  },
  supervisorCandidatePage: {
    fieldNames: [
      "created_at",
      "firstName",
      "lastName",
      "email",
      "phone",
      "applicationType",
    ],
    headers: [
      "Eklenme Tarihi",
      "İsim",
      "Soyisim",
      "Email",
      "Telefon",
      "Başvuru Türü",
    ],
  },
  supervisorEvaluationPage: {
    fieldNames: ["evaluationGroupName", "evaluationTitle", "candidateName"],
    headers: ["Değerlendirme Grubu", "Değerlendirme Başlığı", "Aday"],
  },
  candidateExamsPage: {
    fieldNames: ["date", "examName", "type", "numberOfQuestions", "duration"],
    headers: ["Oluşturulma Tarihi", "Ad", "Tür", "Soru Sayısı", "Süre"],
  },
  candidateMeetingsPage: {
    fieldNames: ["meetingDate", "meetingNote", "meetingUrl"],
    headers: ["Tarih", "Açıklama", "URL"],
  },
  questionPoolPage: {
    fieldNames: [
      "questionGroupName",
      "labelNames",
      "questionType",
      "questionText",
      "difficulty",
      "questionPoint",
    ],
    headers: [
      "Soru Grubu",
      "Soru Etiketi",
      "Soru Tipi",
      "Soru",
      "Zorluk",
      "Soru Puanı",
    ],
  },
  supervisorMeetingsPage: {
    fieldNames: ["meetingDate", "meetingNote", "meetingUrl", "personnelList"],
    headers: ["Tarih", "Açıklama", "URL", "Katılımcılar"],
  },
  adminMyEvaluationsPage: {
    fieldNames: ["evaluationGroupName", "evaluationTitle", "candidateName"],
    headers: ["Değerlendirme Grubu", "Değerlendirme Başlığı", "Aday"],
  },
  adminMyMeetingsPage: {
    fieldNames: ["meetingDate", "meetingNote", "meetingUrl", "personnelList"],
    headers: ["Tarih", "Açıklama", "URL", "Katılımcılar"],
  },
};
