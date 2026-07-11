// Shared type for meeting evaluations
export type MeetingEvaluation = {
  id: number;
  type: string;
  title: string;
  question: string;
  expectedAnswer?: string;
  maxPoints: number;
  score?: number;
  answer?: string;
  additionalNotes?: string;
  evaluationGroupId?: number;
  candidateAnswer?: string; // ✅ Bu field'ı ekleyin
};
import {
  USER_FIRST_NAME_FIELD,
  USER_LAST_NAME_FIELD,
  EMAIL_FIELD,
  USER_PHONE_FIELD,
  CANDIDATE_FIRST_NAME_FIELD,
  CANDIDATE_LAST_NAME_FIELD,
  CANDIDATE_ID_FIELD,
  CANDIDATE_PHONE_FIELD,
  CANDIDATE_STATUS_FIELD,
} from "./ApiFields";

export const mockUsers = [
  { id: 1, username: "admin", password: "1234", role: "admin" },
  { id: 2, username: "candidate", password: "1234", role: "candidate" },
  { id: 3, username: "supervisor", password: "1234", role: "supervisor" },
  { id: 4, username: "personel", password: "1234", role: "personel" },
];

export const candidatePanelForms = [
  {
    [CANDIDATE_ID_FIELD]: 1,
    [CANDIDATE_FIRST_NAME_FIELD]: "Ahmet",
    [CANDIDATE_LAST_NAME_FIELD]: "Yılmaz",
    email: "",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "Başvuru formu onaylandı.",
    [CANDIDATE_PHONE_FIELD]: "5012345678",
  },
];

// DÜZELTME: Bu değişken zaten export ediliyordu, bu doğru.
export const adminPanelUsers = [
  {
    [USER_FIRST_NAME_FIELD]: "Burak",
    [USER_LAST_NAME_FIELD]: "Acar",
    [EMAIL_FIELD]: "burak@example.com",
    [USER_PHONE_FIELD]: "5062515814",
    role: "Supervisor",
    created_at: "11.03.2003",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Zeynep",
    [USER_LAST_NAME_FIELD]: "Demir",
    [EMAIL_FIELD]: "zeynep@example.com",
    [USER_PHONE_FIELD]: "5012315814",
    role: "Personel",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Emre",
    [USER_LAST_NAME_FIELD]: "Yıldız",
    [EMAIL_FIELD]: "emre@example.com",
    [USER_PHONE_FIELD]: "5062513414",
    role: "Admin",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Elif",
    [USER_LAST_NAME_FIELD]: "Kaya",
    [EMAIL_FIELD]: "elif@example.com",
    [USER_PHONE_FIELD]: "5062565784",
    role: "User",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Mert",
    [USER_LAST_NAME_FIELD]: "Şahin",
    [EMAIL_FIELD]: "mert@example.com",
    [USER_PHONE_FIELD]: "5065435814",
    role: "Supervisor",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Derya",
    [USER_LAST_NAME_FIELD]: "Çelik",
    [EMAIL_FIELD]: "derya@example.com",
    [USER_PHONE_FIELD]: "5062985814",
    role: "Guest",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Onur",
    [USER_LAST_NAME_FIELD]: "Koç",
    [EMAIL_FIELD]: "onur@example.com",
    [USER_PHONE_FIELD]: "5023512314",
    role: "Supervisor",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Seda",
    [USER_LAST_NAME_FIELD]: "Aydın",
    [EMAIL_FIELD]: "seda@example.com",
    [USER_PHONE_FIELD]: "5043215814",
    role: "Personel",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Baran",
    [USER_LAST_NAME_FIELD]: "Güneş",
    [EMAIL_FIELD]: "baran@example.com",
    [USER_PHONE_FIELD]: "5025234814",
    role: "User",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Ece",
    [USER_LAST_NAME_FIELD]: "Polat",
    [EMAIL_FIELD]: "ece@example.com",
    [USER_PHONE_FIELD]: "5062345514",
    role: "Personel",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Kaan",
    [USER_LAST_NAME_FIELD]: "Arslan",
    [EMAIL_FIELD]: "kaan@example.com",
    [USER_PHONE_FIELD]: "5061523414",
    role: "Supervisor",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Melis",
    [USER_LAST_NAME_FIELD]: "Yılmaz",
    [EMAIL_FIELD]: "melis@example.com",
    [USER_PHONE_FIELD]: "5076515814",
    role: "Admin",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Serkan",
    [USER_LAST_NAME_FIELD]: "Öztürk",
    [EMAIL_FIELD]: "serkan@example.com",
    [USER_PHONE_FIELD]: "5051654814",
    role: "Supervisor",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Buse",
    [USER_LAST_NAME_FIELD]: "Kurt",
    [EMAIL_FIELD]: "buse@example.com",
    [USER_PHONE_FIELD]: "5062984814",
    role: "Personel",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Tolga",
    [USER_LAST_NAME_FIELD]: "Aksoy",
    [EMAIL_FIELD]: "tolga@example.com",
    [USER_PHONE_FIELD]: "5066666814",
    role: "User",
  },
  {
    [USER_FIRST_NAME_FIELD]: "İrem",
    [USER_LAST_NAME_FIELD]: "Erdoğan",
    [EMAIL_FIELD]: "irem@example.com",
    [USER_PHONE_FIELD]: "5062534514",
    role: "Personel",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Yusuf",
    [USER_LAST_NAME_FIELD]: "Bozkurt",
    [EMAIL_FIELD]: "yusuf@example.com",
    [USER_PHONE_FIELD]: "5053415814",
    role: "Supervisor",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Gizem",
    [USER_LAST_NAME_FIELD]: "Kara",
    [EMAIL_FIELD]: "gizem@example.com",
    [USER_PHONE_FIELD]: "5062554314",
    role: "Guest",
  },
  {
    [USER_FIRST_NAME_FIELD]: "Can",
    [USER_LAST_NAME_FIELD]: "Uçar",
    [EMAIL_FIELD]: "can@example.com",
    [USER_PHONE_FIELD]: "5065435814",
    role: "Supervisor",
  },
];

export const candidatePanelApplications = [
  {
    [CANDIDATE_ID_FIELD]: 1,
    [CANDIDATE_FIRST_NAME_FIELD]: "Berk",
    [CANDIDATE_LAST_NAME_FIELD]: "Kara",
    email: "berk@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5011111111",
  },
  {
    [CANDIDATE_ID_FIELD]: 2,
    [CANDIDATE_FIRST_NAME_FIELD]: "Simge",
    [CANDIDATE_LAST_NAME_FIELD]: "Aydın",
    email: "simge@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5022222222",
  },
  {
    [CANDIDATE_ID_FIELD]: 3,
    [CANDIDATE_FIRST_NAME_FIELD]: "Merve",
    [CANDIDATE_LAST_NAME_FIELD]: "Yılmaz",
    email: "merve@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5033333333",
  },
  {
    [CANDIDATE_ID_FIELD]: 4,
    [CANDIDATE_FIRST_NAME_FIELD]: "Ali",
    [CANDIDATE_LAST_NAME_FIELD]: "Demir",
    email: "ali@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5044444444",
  },
  {
    [CANDIDATE_ID_FIELD]: 5,
    [CANDIDATE_FIRST_NAME_FIELD]: "Ayşe",
    [CANDIDATE_LAST_NAME_FIELD]: "Çelik",
    email: "ayse@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5055555555",
  },
  {
    [CANDIDATE_ID_FIELD]: 6,
    [CANDIDATE_FIRST_NAME_FIELD]: "Mehmet",
    [CANDIDATE_LAST_NAME_FIELD]: "Şahin",
    email: "mehmet@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5066666666",
  },
  {
    [CANDIDATE_ID_FIELD]: 7,
    [CANDIDATE_FIRST_NAME_FIELD]: "Zeynep",
    [CANDIDATE_LAST_NAME_FIELD]: "Polat",
    email: "zeynep@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5077777777",
  },
  {
    [CANDIDATE_ID_FIELD]: 8,
    [CANDIDATE_FIRST_NAME_FIELD]: "Barış",
    [CANDIDATE_LAST_NAME_FIELD]: "Güneş",
    email: "baris@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5088888888",
  },
  {
    [CANDIDATE_ID_FIELD]: 9,
    [CANDIDATE_FIRST_NAME_FIELD]: "Deniz",
    [CANDIDATE_LAST_NAME_FIELD]: "Kurt",
    email: "deniz@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5099999999",
  },
  {
    [CANDIDATE_ID_FIELD]: 10,
    [CANDIDATE_FIRST_NAME_FIELD]: "Eda",
    [CANDIDATE_LAST_NAME_FIELD]: "Aslan",
    email: "eda@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5010101010",
  },
  {
    [CANDIDATE_ID_FIELD]: 11,
    [CANDIDATE_FIRST_NAME_FIELD]: "Burcu",
    [CANDIDATE_LAST_NAME_FIELD]: "Koç",
    email: "burcu@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5020202020",
  },
  {
    [CANDIDATE_ID_FIELD]: 12,
    [CANDIDATE_FIRST_NAME_FIELD]: "Gökhan",
    [CANDIDATE_LAST_NAME_FIELD]: "Yıldırım",
    email: "gokhan@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5030303030",
  },
  {
    [CANDIDATE_ID_FIELD]: 13,
    [CANDIDATE_FIRST_NAME_FIELD]: "Sibel",
    [CANDIDATE_LAST_NAME_FIELD]: "Kaya",
    email: "sibel@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5040404040",
  },
  {
    [CANDIDATE_ID_FIELD]: 14,
    [CANDIDATE_FIRST_NAME_FIELD]: "Tolga",
    [CANDIDATE_LAST_NAME_FIELD]: "Aksoy",
    email: "tolga@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5050505050",
  },
  {
    [CANDIDATE_ID_FIELD]: 15,
    [CANDIDATE_FIRST_NAME_FIELD]: "Derya",
    [CANDIDATE_LAST_NAME_FIELD]: "Çetin",
    email: "derya@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5060606060",
  },
  {
    [CANDIDATE_ID_FIELD]: 16,
    [CANDIDATE_FIRST_NAME_FIELD]: "Onur",
    [CANDIDATE_LAST_NAME_FIELD]: "Öztürk",
    email: "onur@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5070707070",
  },
  {
    [CANDIDATE_ID_FIELD]: 17,
    [CANDIDATE_FIRST_NAME_FIELD]: "Seda",
    [CANDIDATE_LAST_NAME_FIELD]: "Acar",
    email: "seda@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5080808080",
  },
  {
    [CANDIDATE_ID_FIELD]: 18,
    [CANDIDATE_FIRST_NAME_FIELD]: "Baran",
    [CANDIDATE_LAST_NAME_FIELD]: "Demirtaş",
    email: "baran@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5090909090",
  },
  {
    [CANDIDATE_ID_FIELD]: 19,
    [CANDIDATE_FIRST_NAME_FIELD]: "Ece",
    [CANDIDATE_LAST_NAME_FIELD]: "Polat",
    email: "ece@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5012121212",
  },
  {
    [CANDIDATE_ID_FIELD]: 20,
    [CANDIDATE_FIRST_NAME_FIELD]: "Kaan",
    [CANDIDATE_LAST_NAME_FIELD]: "Arslan",
    email: "kaan@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5023232323",
  },
  {
    [CANDIDATE_ID_FIELD]: 1,
    [CANDIDATE_FIRST_NAME_FIELD]: "Berk",
    [CANDIDATE_LAST_NAME_FIELD]: "Kara",
    email: "berk@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5011111111",
  },
  {
    [CANDIDATE_ID_FIELD]: 2,
    [CANDIDATE_FIRST_NAME_FIELD]: "Simge",
    [CANDIDATE_LAST_NAME_FIELD]: "Aydın",
    email: "simge@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5022222222",
  },
  {
    [CANDIDATE_ID_FIELD]: 3,
    [CANDIDATE_FIRST_NAME_FIELD]: "Merve",
    [CANDIDATE_LAST_NAME_FIELD]: "Yılmaz",
    email: "merve@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5033333333",
  },
  {
    [CANDIDATE_ID_FIELD]: 4,
    [CANDIDATE_FIRST_NAME_FIELD]: "Ali",
    [CANDIDATE_LAST_NAME_FIELD]: "Demir",
    email: "ali@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5044444444",
  },
  {
    [CANDIDATE_ID_FIELD]: 5,
    [CANDIDATE_FIRST_NAME_FIELD]: "Ayşe",
    [CANDIDATE_LAST_NAME_FIELD]: "Çelik",
    email: "ayse@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5055555555",
  },
  {
    [CANDIDATE_ID_FIELD]: 6,
    [CANDIDATE_FIRST_NAME_FIELD]: "Mehmet",
    [CANDIDATE_LAST_NAME_FIELD]: "Şahin",
    email: "mehmet@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5066666666",
  },
  {
    [CANDIDATE_ID_FIELD]: 7,
    [CANDIDATE_FIRST_NAME_FIELD]: "Zeynep",
    [CANDIDATE_LAST_NAME_FIELD]: "Polat",
    email: "zeynep@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5077777777",
  },
  {
    [CANDIDATE_ID_FIELD]: 8,
    [CANDIDATE_FIRST_NAME_FIELD]: "Barış",
    [CANDIDATE_LAST_NAME_FIELD]: "Güneş",
    email: "baris@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5088888888",
  },
  {
    [CANDIDATE_ID_FIELD]: 9,
    [CANDIDATE_FIRST_NAME_FIELD]: "Deniz",
    [CANDIDATE_LAST_NAME_FIELD]: "Kurt",
    email: "deniz@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5099999999",
  },
  {
    [CANDIDATE_ID_FIELD]: 10,
    [CANDIDATE_FIRST_NAME_FIELD]: "Eda",
    [CANDIDATE_LAST_NAME_FIELD]: "Aslan",
    email: "eda@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5010101010",
  },
  {
    [CANDIDATE_ID_FIELD]: 11,
    [CANDIDATE_FIRST_NAME_FIELD]: "Burcu",
    [CANDIDATE_LAST_NAME_FIELD]: "Koç",
    email: "burcu@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5020202020",
  },
  {
    [CANDIDATE_ID_FIELD]: 12,
    [CANDIDATE_FIRST_NAME_FIELD]: "Gökhan",
    [CANDIDATE_LAST_NAME_FIELD]: "Yıldırım",
    email: "gokhan@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5030303030",
  },
  {
    [CANDIDATE_ID_FIELD]: 13,
    [CANDIDATE_FIRST_NAME_FIELD]: "Sibel",
    [CANDIDATE_LAST_NAME_FIELD]: "Kaya",
    email: "sibel@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5040404040",
  },
  {
    [CANDIDATE_ID_FIELD]: 14,
    [CANDIDATE_FIRST_NAME_FIELD]: "Tolga",
    [CANDIDATE_LAST_NAME_FIELD]: "Aksoy",
    email: "tolga@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5050505050",
  },
  {
    [CANDIDATE_ID_FIELD]: 15,
    [CANDIDATE_FIRST_NAME_FIELD]: "Derya",
    [CANDIDATE_LAST_NAME_FIELD]: "Çetin",
    email: "derya@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5060606060",
  },
  {
    [CANDIDATE_ID_FIELD]: 16,
    [CANDIDATE_FIRST_NAME_FIELD]: "Onur",
    [CANDIDATE_LAST_NAME_FIELD]: "Öztürk",
    email: "onur@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5070707070",
  },
  {
    [CANDIDATE_ID_FIELD]: 17,
    [CANDIDATE_FIRST_NAME_FIELD]: "Seda",
    [CANDIDATE_LAST_NAME_FIELD]: "Acar",
    email: "seda@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5080808080",
  },
  {
    [CANDIDATE_ID_FIELD]: 18,
    [CANDIDATE_FIRST_NAME_FIELD]: "Baran",
    [CANDIDATE_LAST_NAME_FIELD]: "Demirtaş",
    email: "baran@example.com",
    [CANDIDATE_STATUS_FIELD]: "Beklemede",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5090909090",
  },
  {
    [CANDIDATE_ID_FIELD]: 19,
    [CANDIDATE_FIRST_NAME_FIELD]: "Ece",
    [CANDIDATE_LAST_NAME_FIELD]: "Polat",
    email: "ece@example.com",
    [CANDIDATE_STATUS_FIELD]: "Reddedildi",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5012121212",
  },
  {
    [CANDIDATE_ID_FIELD]: 20,
    [CANDIDATE_FIRST_NAME_FIELD]: "Kaan",
    [CANDIDATE_LAST_NAME_FIELD]: "Arslan",
    email: "kaan@example.com",
    [CANDIDATE_STATUS_FIELD]: "Onaylandı",
    note: "",
    [CANDIDATE_PHONE_FIELD]: "5023232323",
  },
];

export const personnelPanelApplications = [
  {
    id: 1,
    firstName: "Ahmet",
    lastName: "Yılmaz",
    email: "ahmet.yilmaz@example.com",
    phone: "0532 123 45 67",
    status: "Aktif",
    note: "Yeni işe alındı, eğitim sürecinde.",
  },
  {
    id: 2,
    firstName: "Elif",
    lastName: "Kaya",
    email: "elif.kaya@example.com",
    phone: "0553 987 65 43",
    status: "Pasif",
    note: "Eski çalışan, tekrar başvuru yaptı.",
  },
];

export const supervisorPanelTasks = [
  { task: "Aday değerlendirme", date: "2024-06-01", status: "Tamamlandı" },
  { task: "Mülakat", date: "2024-06-05", status: "Bekliyor" },
];
export const personelPanelJobs = [
  { job: "Evrak teslimi", deadline: "2024-06-10", completed: false },
  { job: "Oryantasyon", deadline: "2024-06-15", completed: true },
];

export const adminPanelExamTypes = [
  { value: "Teknik", label: "TECHNICAL" },
  { value: "Kişilik", label: "PERSONALITY" },
  { value: "İngilizce", label: "ENGLISH" },
];

export const adminPanelExams = [
  {
    id: 1,
    name: "Teknik Sınav",
    description: "Adayların teknik becerilerini ölçen sınav",
    type: "Teknik",
    date: "2024-06-15",
    duration: 1, // in minutes
    assignedQuestions: [
      {
        id: 1,
        questionGroup: "Frontend",
        questionType: "Çoktan Seçmeli",
        question: "React'te useEffect hook'u ne zaman çalışır?",
        label: "FE",
        difficulty: "Orta",
        points: 20,
        options: [
          { id: "a", text: "Component mount olduğunda" },
          { id: "b", text: "Component unmount olduğunda" },
          { id: "c", text: "Dependency array değiştiğinde" },
          { id: "d", text: "Hepsi doğru" },
        ],
        correctAnswer: "d",
      },
      {
        id: 3,
        questionGroup: "Backend",
        questionType: "Çoktan Seçmeli",
        question: "Java'da Garbage Collector nasıl çalışır?",
        label: "BE",
        difficulty: "Orta",
        points: 20,
        options: [
          { id: "a", text: "Manuel olarak çağrılır" },
          { id: "b", text: "Otomatik olarak unused objects'leri temizler" },
          { id: "c", text: "Sadece sistem restart'ında çalışır" },
          { id: "d", text: "Hiçbir zaman çalışmaz" },
        ],
        correctAnswer: "b",
      },
      {
        id: 4,
        questionGroup: "Backend",
        questionType: "Çoktan Seçmeli",
        question: "JUnit'de test metodu nasıl yazılır?",
        label: "BE",
        difficulty: "Kolay",
        points: 10,
        options: [
          { id: "a", text: "@Test annotation ile" },
          { id: "b", text: "@TestMethod annotation ile" },
          { id: "c", text: "@Unit annotation ile" },
          { id: "d", text: "Annotation gerekmez" },
        ],
        correctAnswer: "a",
      },
      {
        id: 5,
        questionGroup: "Test",
        questionType: "Çoktan Seçmeli",
        question: "Manuel test süreçlerinde test case nasıl hazırlanır?",
        label: "Test",
        difficulty: "Kolay",
        points: 10,
        options: [
          { id: "a", text: "Sadece pozitif senaryolar yazılır" },
          { id: "b", text: "Hem pozitif hem negatif senaryolar yazılır" },
          { id: "c", text: "Sadece negatif senaryolar yazılır" },
          { id: "d", text: "Test case gerekmez" },
        ],
        correctAnswer: "b",
      },
      {
        id: 6,
        questionGroup: "Test",
        questionType: "Çoktan Seçmeli",
        question: "Test otomasyonunda kullanılan araçlar nelerdir?",
        label: "Test",
        difficulty: "Orta",
        points: 20,
        options: [
          { id: "a", text: "Selenium, Cypress" },
          { id: "b", text: "Photoshop, Illustrator" },
          { id: "c", text: "Word, Excel" },
          { id: "d", text: "Visual Studio, IntelliJ" },
        ],
        correctAnswer: "a",
      },
      {
        id: 7,
        questionGroup: "Frontend",
        questionType: "Çoktan Seçmeli",
        question: "CSS'de flexbox kullanımının avantajları nelerdir?",
        label: "FE",
        difficulty: "Kolay",
        points: 20,
        options: [
          { id: "a", text: "Responsive tasarım kolaylığı" },
          { id: "b", text: "Element yerleşiminde esneklik" },
          { id: "c", text: "Modern browser desteği" },
          { id: "d", text: "Hepsi doğru" },
        ],
        correctAnswer: "d",
      },
    ],
  },
  {
    id: 2,
    name: "Kişilik Envanteri",
    description: "Adayların kişilik özelliklerini ölçen envanter",
    type: "Kişilik",
    date: "2024-06-20",
    duration: 60, // in minutes
    assignedQuestions: [],
  },
  {
    id: 3,
    name: "İngilizce Sınavı",
    description: "Adayların İngilizce dil yeterliliklerini ölçen sınav",
    type: "İngilizce",
    date: "2024-06-25",
    duration: 60, // in minutes
    assignedQuestions: [
      {
        id: 8,
        questionGroup: "English Grammar",
        questionType: "Çoktan Seçmeli",
        question: "Which sentence is grammatically correct?",
        label: "ENG",
        difficulty: "Orta",
        points: 25,
        options: [
          { id: "a", text: "She don't like coffee" },
          { id: "b", text: "She doesn't like coffee" },
          { id: "c", text: "She not like coffee" },
          { id: "d", text: "She no like coffee" },
        ],
        correctAnswer: "b",
      },
      {
        id: 9,
        questionGroup: "English Vocabulary",
        questionType: "Çoktan Seçmeli",
        question: "What does 'innovative' mean?",
        label: "ENG",
        difficulty: "Orta",
        points: 25,
        options: [
          { id: "a", text: "Traditional" },
          { id: "b", text: "Creative and new" },
          { id: "c", text: "Old-fashioned" },
          { id: "d", text: "Boring" },
        ],
        correctAnswer: "b",
      },
      {
        id: 10,
        questionGroup: "English Reading",
        questionType: "Çoktan Seçmeli",
        question: "Choose the best synonym for 'difficult':",
        label: "ENG",
        difficulty: "Kolay",
        points: 25,
        options: [
          { id: "a", text: "Easy" },
          { id: "b", text: "Challenging" },
          { id: "c", text: "Simple" },
          { id: "d", text: "Clear" },
        ],
        correctAnswer: "b",
      },
      {
        id: 11,
        questionGroup: "English Grammar",
        questionType: "Çoktan Seçmeli",
        question:
          "Complete the sentence: 'If I _____ you, I would study more.'",
        label: "ENG",
        difficulty: "Zor",
        points: 25,
        options: [
          { id: "a", text: "am" },
          { id: "b", text: "was" },
          { id: "c", text: "were" },
          { id: "d", text: "will be" },
        ],
        correctAnswer: "c",
      },
    ],
  },
];

export const candidatePanelExams = [
  {
    examId: 1, // Teknik Sınav
    created_at: "2024-06-15",
    entry_date: "2024-06-15",
    type: "Teknik",
    answers: [], // Candidate's answers will be stored here
    question_count: 4,
    score: 0, // Candidate's score will be calculated after exam completion
    status: "Bekliyor",
  },
  {
    examId: 3, // İngilizce Sınavı
    created_at: "2024-06-15",
    entry_date: "2024-06-15",
    type: "İngilizce",
    question_count: 4, // Number of questions in the exam
    answers: [], // Candidate's answers will be stored here
    score: 0, // Candidate's score will be calculated after exam completion
    status: "Bekliyor",
  },
];

// Mock meeting data
export const candidatePanelMeetings = [
  {
    id: 1,
    title: "Teknik Mülakat",
    date: "2025-01-15",
    time: "14:00",
    type: "Teknik",
    description:
      "Yazılım geliştirme becerilerinizi değerlendireceğimiz teknik mülakat.",
  },
  {
    id: 2,
    title: "İnsan Kaynakları Görüşmesi",
    date: "2025-01-20",
    time: "10:30",
    type: "İK",
    description:
      "Kişisel özelliklerinizi ve şirket kültürüne uyumunuzu değerlendireceğimiz görüşme.",
  },
  {
    id: 3,
    title: "Final Değerlendirme",
    date: "2025-01-25",
    time: "16:00",
    type: "Final",
    description: "Son karar için üst yönetimle yapılacak final görüşmesi.",
  },
];

export type Meeting = {
  id: number;
  date: string;
  time: string;
  topic: string;
  attendeeIds: number[];
  url: string;
};

export type Candidate = {
  id: number;
  name: string;
  email: string;
};

export const allCandidates: Candidate[] = [
  { id: 1, name: "Ahmet Yılmaz", email: "ahmet@example.com" },
  { id: 2, name: "Ayşe Demir", email: "ayse@example.com" },
  { id: 3, name: "Mehmet Kaya", email: "mehmet@example.com" },
  { id: 4, name: "Elif Şahin", email: "elif@example.com" },
  { id: 5, name: "Burak Aksoy", email: "burak@example.com" },
  { id: 6, name: "Fatma Koç", email: "fatma@example.com" },
  { id: 7, name: "Deniz Öztürk", email: "deniz@example.com" },
];

export const adminPanelMeetings2: Meeting[] = [
  {
    id: 1,
    date: "2025-07-10",
    time: "14:00",
    topic: "Frontend Görüşmesi",
    url: "https://frontend-meeting.example.com",
    attendeeIds: [1, 2],
  },
  {
    id: 2,
    date: "2025-07-12",
    time: "10:00",
    topic: "Backend Planlaması",
    url: "https://backend-planlama.example.com",
    attendeeIds: [3, 4, 5],
  },
  {
    id: 3,
    date: "2025-07-15",
    time: "12:00",
    topic: "Genel Değerlendirme",
    url: "https://genel-degerlendirme.example.com",
    attendeeIds: [2, 4, 6, 7],
  },
  {
    id: 4,
    date: "2025-07-20",
    time: "14:00",
    topic: "Tasarım Review",
    url: "https://tasarim-review.example.com",
    attendeeIds: [1, 3],
  },
];

export const userMeetingMap: Record<number, number[]> = {
  7: [1, 3],
  8: [2, 4],
};

export interface User {
  id: number;
  name: string;
  type: "personel" | "aday" | "admin" | "supervisor" | "guest";
}
export const allUsersMock: User[] = [
  { id: 1, name: "Ahmet", type: "personel" },
  { id: 2, name: "Mehmet", type: "personel" },
  { id: 3, name: "Ayşe", type: "aday" },
  { id: 4, name: "Fatma", type: "aday" },
];
export const DummyData = {
  questionPoolPage: [
    {
      id: 1,
      questionGroup: "Frontend",
      questionType: "Çoktan Seçmeli",
      question: "React'te useEffect hook'u ne zaman çalışır?",
      label: "FE",
      difficulty: "Orta",
      points: 20,
    },
    {
      id: 2,
      questionGroup: "Frontend",
      questionType: "Çoktan Seçmeli",
      question: "Angular'da component lifecycle hook'ları nelerdir?",
      label: "FE",
      difficulty: "Zor",
      points: 30,
    },
    {
      id: 3,
      questionGroup: "Backend",
      questionType: "Çoktan Seçmeli",
      question: "Java'da Garbage Collector nasıl çalışır?",
      label: "BE",
      difficulty: "Orta",
      points: 20,
    },
    {
      id: 4,
      questionGroup: "Backend",
      questionType: "Çoktan Seçmeli",
      question: "JUnit'de test metodu nasıl yazılır?",
      label: "BE",
      difficulty: "Kolay",
      points: 10,
    },
    {
      id: 5,
      questionGroup: "Test",
      questionType: "Çoktan Seçmeli",
      question: "Manuel test süreçlerinde test case nasıl hazırlanır?",
      label: "Test",
      difficulty: "Kolay",
      points: 10,
    },
    {
      id: 6,
      questionGroup: "Hüseyin",
      questionType: "Çoktan Seçmeli",
      question: "Test otomasyonunda kullanılan araçlar nelerdir?",
      label: "alp",
      difficulty: "Orta",
      points: 10,
    },
    {
      id: 7,
      questionGroup: "evrim",
      questionType: "Çoktan Seçmeli",
      question: "aaaaaaa?",
      label: "ali",
      difficulty: "Zor",
      points: 30,
    },
  ],
};
export const mockEvaluations2 = [
  {
    id: 1,
    type: "Java Thread",
    title: "Java Thread Kullanımı",
    question:
      "Java'da thread kullanımı ile ilgili temel bilgileri açıklayınız.",
    expectedAnswer:
      " Java'da thread kullanımı, çoklu görevlerin aynı anda yürütülmesini sağlar. Thread'ler, programın performansını artırmak için kullanılır.",
    maxPoints: 30,
  },
  {
    id: 2,
    type: "Unit Test",
    title: "Javada Thread Kullanımı",
    question: "Java'da unit test yazma prensiplerini açıklayınız.",
    expectedAnswer: "",
    maxPoints: 15,
  },
  {
    id: 3,
    type: "JWT Kullanımı",
    title: "JWT Kullanımı",
    question: "JWT (JSON Web Token) nedir ve nasıl kullanılır?",
    expectedAnswer:
      " JWT, kimlik doğrulama ve yetkilendirme için kullanılan bir standarttır. Kullanıcı bilgilerini güvenli bir şekilde taşır.",
    maxPoints: 10,
  },
  {
    id: 4,
    type: "Unit Test",
    title: "Test Prensiplerinden",
    question: "Unit test yazarken dikkat edilmesi gereken prensipler nelerdir?",
    expectedAnswer:
      "Testlerin bağımsız olması, her testin tek bir sorunu test etmesi ve testlerin okunabilir olması gerekmektedir.",
    maxPoints: 20,
  },
  {
    id: 5,
    type: "Java Thread",
    title: "Java Thread Kullanımı",
    question:
      "Java'da thread kullanımı ile ilgili temel bilgileri açıklayınız.",
    expectedAnswer:
      " Java'da thread kullanımı, çoklu görevlerin aynı anda yürütülmesini sağlar. Thread'ler, programın performansını artırmak için kullanılır.",
    maxPoints: 25,
  },
];

export const mockEvaluations = [
  {
    id: 1,
    title: "Java Thread Kullanımı",
    evaluationQuestion: "Java'da thread nedir ve nasıl kullanılır?",
    expectedResult: "Thread'ler ile çoklu görevler aynı anda yürütülür.",
    description: "Java'da thread kullanımı ile ilgili temel bilgileri açıklayınız. Java'da thread kullanımı, çoklu görevlerin aynı anda yürütülmesini sağlar. Thread'ler, programın performansını artırmak için kullanılır.",
    maxScore: 30,
  },
  {
    id: 2,
    title: "Javada Thread Kullanımı",
    evaluationQuestion: "Java'da unit test nedir?",
    expectedResult: "Unit testler, kodun küçük parçalarını bağımsız olarak test eder.",
    description: "Java'da unit test yazma prensiplerini açıklayınız.",
    maxScore: 15,
  },
  {
    id: 3,
    title: "JWT Kullanımı",
    evaluationQuestion: "JWT nedir ve nasıl çalışır?",
    expectedResult: "JWT, kimlik doğrulama ve yetkilendirme için kullanılır.",
    description: "JWT (JSON Web Token) nedir ve nasıl kullanılır? JWT, kimlik doğrulama ve yetkilendirme için kullanılan bir standarttır. Kullanıcı bilgilerini güvenli bir şekilde taşır.",
    maxScore: 10,
  },
  {
    id: 4,
    title: "Test Prensiplerinden",
    evaluationQuestion: "Unit test yazarken nelere dikkat edilmeli?",
    expectedResult: "Testler bağımsız, okunabilir ve tek bir sorunu test etmeli.",
    description: "Unit test yazarken dikkat edilmesi gereken prensipler nelerdir? Testlerin bağımsız olması, her testin tek bir sorunu test etmesi ve testlerin okunabilir olması gerekmektedir.",
    maxScore: 20,
  },
  {
    id: 5,
    title: "Java Thread Kullanımı",
    evaluationQuestion: "Java'da thread kullanımı örnek veriniz.",
    expectedResult: "Thread sınıfı ile yeni thread oluşturulabilir.",
    description: "Java'da thread kullanımı ile ilgili temel bilgileri açıklayınız. Java'da thread kullanımı, çoklu görevlerin aynı anda yürütülmesini sağlar. Thread'ler, programın performansını artırmak için kullanılır.",
    maxScore: 25,
  },
];
export const adminPanelMeetings = [
  { id: 1, topic: "Aday Tanışma Toplantısı", date: "2024-06-12" },
  { id: 2, topic: "Mülakat Değerlendirme", date: "2024-06-18" },
  { id: 3, topic: "Sonuç Toplantısı", date: "2024-06-25" },
];
export const sharedEvaluations = [
  { id: 1, candidate: "Berk Kara", status: "Tamamlandı" },
  { id: 2, candidate: "Simge Aydın", status: "Bekliyor" },
  { id: 3, candidate: "Merve Yılmaz", status: "Tamamlandı" },
  { id: 4, candidate: "Ali Demir", status: "Bekliyor" },
];
export const adminPanelApplications = [
  { id: 1, applicationType: "Frontend", applicationStatus: "Donduruldu", applicationDate: "2024-06-12" },
  { id: 2, applicationType: "Backend", applicationStatus: "Devam ediyor", applicationDate: "2024-06-18" },
  { id: 3, applicationType: "Fullstack", applicationStatus: "Kapandı", applicationDate: "2024-06-25" },
];