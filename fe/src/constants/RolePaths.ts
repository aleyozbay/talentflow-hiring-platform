import {
  ICON_CAMERA,
  ICON_EXAMS,
  ICON_HOME,
  ICON_SURVEY,
  ICON_USERS,
  ICON_FEEDBACK,
  ICON_CANDIDATE,
  ICON_PERSONNEL,
  ICON_MENU,
} from "@/constants/ImageLocations";

// Rollerin path ve label mappingleri
export const ROLES = {
  admin: {
    label: "Yönetici",
    path: "/admin",
    sidebarLinks: [
      { label: "Ana Sayfa", path: "/admin", icon: ICON_HOME },
      {
        label: "Personel Yönetimi",
        path: "/admin/personnel",
        icon: ICON_PERSONNEL,
      },
      {
        label: "Aday Yönetimi",
        path: "/admin/candidate",
        icon: ICON_CANDIDATE,
      },
      { label: "Sınav Yönetimi", path: "/admin/exams", icon: ICON_EXAMS },
      { label: "Soru Havuzu", path: "/admin/question-pool", icon: ICON_SURVEY },
      {
        label: "Değerlendirmeler",
        icon: ICON_FEEDBACK,
        children: [
          {
            label: "Değerlendirme Yönetimi",
            path: "/admin/evaluation",
            icon: ICON_FEEDBACK,
          },
          {
            label: "Değerlendirmelerim",
            path: "/admin/evaluation/my-evaluations",
            icon: ICON_FEEDBACK,
          },
        ],
      },
      {
        label: "Toplantılar",
        icon: ICON_CAMERA,
        children: [
          {
            label: "Toplantı Yönetimi",
            path: "/admin/meetings",
            icon: ICON_CAMERA,
          },
          {
            label: "Toplantılarım",
            path: "/admin/meetings/my-meetings",
            icon: ICON_CAMERA,
          },
        ],
      },
      {
        label: "Başvuru Yönetimi",
        path: "/admin/applications",
        icon: ICON_USERS,
      },
      {
        label: "Genel Tanımlama",
        path: "/admin/management",
        icon: ICON_MENU,
        className: "mb-10",
      },
    ],
  },
  candidate: {
    label: "Aday",
    path: "/candidate",
    sidebarLinks: [
      { label: "Ana Sayfa", path: "/candidate", icon: ICON_HOME },
      { label: "Sınavlarım", path: "/candidate/exams", icon: ICON_EXAMS },
      {
        label: "Toplantılarım",
        path: "/candidate/meetings",
        icon: ICON_CAMERA,
      },
    ],
  },
  supervisor: {
    label: "Değerlendirici",
    path: "/supervisor",
    sidebarLinks: [
      { label: "Ana Sayfa", path: "/supervisor", icon: ICON_HOME },
      {
        label: "Aday Yönetimi",
        path: "/supervisor/candidate",
        icon: ICON_CANDIDATE,
      },
      { label: "Sınav Yönetimi", path: "/supervisor/exams", icon: ICON_EXAMS },
      {
        label: "Soru Havuzu",
        path: "/supervisor/question-pool",
        icon: ICON_SURVEY,
      },
      {
        label: "Değerlendirmeler",
        icon: ICON_FEEDBACK,
        children: [
          {
            label: "Değerlendirme Yönetimi",
            path: "/supervisor/evaluation",
            icon: ICON_FEEDBACK,
          },
          {
            label: "Değerlendirmelerim",
            path: "/supervisor/evaluation/my-evaluations",
            icon: ICON_FEEDBACK,
          },
        ],
      },
      { label: "Toplantılar", path: "/supervisor/meetings", icon: ICON_CAMERA },
      {
        label: "Genel Tanımlama",
        path: "/supervisor/management",
        icon: ICON_MENU,
        className: "mb-10",
      },
    ],
  },
  personel: {
    label: "Değerlendirici",
    path: "/supervisor", // Personel için supervisor path kullanılıyor
    sidebarLinks: [
      { label: "Ana Sayfa", path: "/supervisor", icon: ICON_HOME },
      {
        label: "Aday Yönetimi",
        path: "/supervisor/candidate",
        icon: ICON_CANDIDATE,
      },
      { label: "Sınav Yönetimi", path: "/supervisor/exams", icon: ICON_EXAMS },
      {
        label: "Soru Havuzu",
        path: "/supervisor/question-pool",
        icon: ICON_SURVEY,
      },
      {
        label: "Değerlendirmeler",
        icon: ICON_FEEDBACK,
        children: [
          {
            label: "Değerlendirme Yönetimi",
            path: "/supervisor/evaluation",
            icon: ICON_FEEDBACK,
          },
          {
            label: "Değerlendirmelerim",
            path: "/supervisor/evaluation/my-evaluations",
            icon: ICON_FEEDBACK,
          },
        ],
      },
      {
        label: "Toplantılarım",
        path: "/supervisor/meetings",
        icon: ICON_CAMERA,
      },
      {
        label: "Genel Tanımlama",
        path: "/supervisor/management",
        icon: ICON_MENU,
        className: "mb-10",
      },
    ],
  },
};

export const BACKEND_TO_FRONTEND_ROLE = {
  ROLE_ADMIN: "admin",
  ROLE_ADAY: "candidate",
  ROLE_TEKNIK_SORUMLU: "supervisor",
  ROLE_PERSONEL: "personel",
};
