import { adminPanelUsers, candidatePanelApplications, supervisorPanelTasks, personelPanelJobs } from "./DummyData";
import { CANDIDATE_FIRST_NAME_FIELD, CANDIDATE_LAST_NAME_FIELD , CANDIDATE_PHONE_FIELD} from "@/constants/ApiFields";

export const panelConfigs = {
  admin: {
    headerTitles: ["Personel Yönetimi", "Aday Yönetimi"],
    columns: [
      { key: CANDIDATE_FIRST_NAME_FIELD, label: "Ad" },
      { key: CANDIDATE_LAST_NAME_FIELD, label: "Soyad" },
      { key: "email", label: "E-posta" },
      { key: CANDIDATE_PHONE_FIELD, label: "Telefon" },
    ],
    data: adminPanelUsers,
  },
  candidate: {
    headerTitles: ["Başvurularım"],
    columns: [
      { key: "name", label: "Ad Soyad" },
      { key: "email", label: "E-posta" },
      { key: "status", label: "Durum" },
    ],
    data: candidatePanelApplications,
  },
  supervisor: {
    headerTitles: ["Supervisor Paneli"],
    columns: [
      { key: "task", label: "Görev" },
      { key: "date", label: "Tarih" },
      { key: "status", label: "Durum" },
    ],
    data: supervisorPanelTasks,
  },
  personel: {
    headerTitles: ["Personel Paneli"],
    columns: [
      { key: "job", label: "İş" },
      { key: "deadline", label: "Son Tarih" },
      { key: "completed", label: "Tamamlandı" },
    ],
    data: personelPanelJobs,
  },
};
