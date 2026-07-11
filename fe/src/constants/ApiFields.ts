// ===========================
// API Configuration
// ===========================
type ApiEnv = "local" | "remote";

const apiDefault = process.env.NEXT_PUBLIC_API_DEFAULT as ApiEnv;

const API_CONFIG = {
  local: process.env.NEXT_PUBLIC_API_LOCAL_BASE_URL,
  remote: process.env.NEXT_PUBLIC_API_REMOTE_BASE_URL,
} as const;

export const API_BASE_URL = API_CONFIG[apiDefault];

// ===========================
// Environment Check Utilities
// ===========================
export const isLocalEnvironment = () => apiDefault === "local";
export const isRemoteEnvironment = () => apiDefault === "remote";

// ===========================
// Debug Information
// ===========================
export const getApiConfig = () => ({
  current: API_BASE_URL,
  environment: apiDefault,
  ...API_CONFIG,
});

// ===========================
// Switches & Common Fields
// ===========================

export const USE_DUMMY_LOGIN = false;
export const USE_MOCK_USERS = false;
export const USE_MOCK_KVKK = false;
export const USE_MOCK_EXAMS = false;
export const USE_MOCK_MEETINGS = false;
export const USE_MOCK_EVALUATIONS = false;

export const USERNAME_FIELD = "username";
export const EMAIL_FIELD = "email";
export const ROLE_FIELD = "role";
export const PASSWORD_FIELD = "password";

// ===========================
// Candidate Field Names
// ===========================
export const CANDIDATE_ID_FIELD = "id";
export const CANDIDATE_FIRST_NAME_FIELD = "firstName";
export const CANDIDATE_LAST_NAME_FIELD = "lastName";
export const CANDIDATE_PHONE_FIELD = "phone";
export const CANDIDATE_ADDRESS_FIELD = "address";
export const CANDIDATE_EMAIL_FIELD = "email";
export const CANDIDATE_CV_URL_FIELD = "cvUrl";
export const CANDIDATE_STATUS_FIELD = "status";
export const CANDIDATE_KVKK_FIELD = "kvkk";
export const CANDIDATE_TASK_URL_FIELD = "taskUrl";
export const CANDIDATE_USER_FIELD = "userId";
export const CANDIDATE_RESULT_FIELD = "result";
export const CANDIDATE_NOTE_FIELD = "note";

// ===========================
// Personnel Field Names
// ===========================
export const PERSONNEL_ID_FIELD = "id";
export const PERSONNEL_FIRST_NAME_FIELD = "firstName";
export const PERSONNEL_LAST_NAME_FIELD = "lastName";
export const PERSONNEL_PHONE_FIELD = "phone";
export const PERSONNEL_ADDRESS_FIELD = "address";
export const PERSONNEL_EMAIL_FIELD = "email";
export const PERSONNEL_DEPARTMENT_FIELD = "department";
export const PERSONNEL_POSITION_FIELD = "position";
export const PERSONNEL_STATUS_FIELD = "status";
export const PERSONNEL_CV_URL_FIELD = "cvUrl";
export const PERSONNEL_NOTE_FIELD = "note";
export const PERSONNEL_TASK_URL_FIELD = "taskUrl";
export const PERSONNEL_USER_FIELD = "userId";
export const PERSONNEL_KVKK_FIELD = "kvkk";
export const PERSONNEL_RESULT_FIELD = "result";

// ===========================
// User Field Names
// ===========================
export const USER_ID_FIELD = "id";
export const USER_FIRST_NAME_FIELD = "firstName";
export const USER_LAST_NAME_FIELD = "lastName";
export const USER_PHONE_FIELD = "phone";
export const USER_ADDRESS_FIELD = "address";
export const USER_USER_FIELD = "user_id";

// ===========================
// Auth API Endpoints
// ===========================
export const AUTH_LOGIN_API = `${API_BASE_URL}/auth/login`;
export const AUTH_GET_ROLE_API = `${API_BASE_URL}/auth/getRole`;
export const USER_GET_ID_API = `${API_BASE_URL}/auth/extractId`;
export const AUTH_READ_ALL_API = `${API_BASE_URL}/auth/readAll`;
export const GET_PROFILE_FOR_USER_API = `${API_BASE_URL}/auth/getprofile/{id}`;

// ===========================
// Candidate API Endpoints
// ===========================
export const CANDIDATE_EXAMS_API = `${API_BASE_URL}/candidate/exams`;
export const CANDIDATE_MEETINGS_API = `${API_BASE_URL}/meetingUsers/getMeetingById`;
export const CANDIDATE_FORMS_API = `${API_BASE_URL}/candidate/forms`;
export const CANDIDATES_API = `${API_BASE_URL}/candidate/readAll`;
export const CANDIDATES_CREATE_API = `${API_BASE_URL}/candidate/create`;
export const CANDIDATE_SAVE_API = `${API_BASE_URL}/candidate/create`;
export const KVKK_ACCEPT_API = `${API_BASE_URL}/candidate/kvkk-accept`;
export const CANDIDATE_NOTE_API = `${API_BASE_URL}/candidate/note`;
export const CANDIDATE_FUNCTION_API = `${API_BASE_URL}/candidate/update`;
export const CANDIDATE_READ_API = `${API_BASE_URL}/candidate/read`;
export const CANDIDATE_DELETE_API = `${API_BASE_URL}/candidate/delete`;
export const CANDIDATE_UPLOAD_CV_API = `${API_BASE_URL}/upload`;
export const CANDIDATE_CHANGE_PASSWORD_API = `${API_BASE_URL}/candidate/change-password`;
export const CANDIDATE_MENU_ITEM_COUNTS_API = `${API_BASE_URL}/candidate/getMenuItemCounts`;

// ===========================
// Personnel API Endpoints
// ===========================
export const PERSONNEL_EXAMS_API = `${API_BASE_URL}/personnel/exams`;
export const PERSONNEL_MEETINGS_API = `${API_BASE_URL}/personnel/meetings`;
export const PERSONNEL_FORMS_API = `${API_BASE_URL}/personnel/forms`;
export const PERSONNELS_API = `${API_BASE_URL}/personnel/readAll`;
export const PERSONNEL_CREATE_API = `${API_BASE_URL}/personnel/createpersonnel`;
export const PERSONNEL_SAVE_API = `${API_BASE_URL}/personnel/create`;
export const PERSONNEL_KVKK_ACCEPT_API = `${API_BASE_URL}/personnel/kvkk-accept`;
export const PERSONNEL_NOTE_API = `${API_BASE_URL}/personnel/note`;
export const PERSONNEL_FUNCTION_API = `${API_BASE_URL}/personnel/update`;
export const PERSONNEL_READ_API = `${API_BASE_URL}/personnel/read`;
export const PERSONNEL_DELETE_API = `${API_BASE_URL}/personnel/delete`;
export const PERSONNEL_MENU_ITEM_COUNTS_API = `${API_BASE_URL}/personnel/getMenuItemCounts`;

// ===========================
// Exam API Endpoints
// ===========================
export const EXAM_CREATE_API = `${API_BASE_URL}/exam/create`;
export const EXAM_READ_API = `${API_BASE_URL}/exam/readAll`;
export const EXAM_UPDATE_API = `${API_BASE_URL}/exam/update`;
export const EXAM_DELETE_API = `${API_BASE_URL}/exam/delete`;
export const EXAM_READ_ID_API = `${API_BASE_URL}/exam/read`;

// ===========================
// Question API Endpoints
// ===========================
export const QUESTION_CREATE_API = `${API_BASE_URL}/question/create`;
export const QUESTION_CREATE_WITH_ANSWERS_API = `${API_BASE_URL}/question/createWithAnswers`;
export const QUESTION_READ_ALL_API = `${API_BASE_URL}/question/readAll`;
export const QUESTION_READ_API = `${API_BASE_URL}/question/read`;
export const QUESTION_UPDATE_API = `${API_BASE_URL}/question/update`;
export const QUESTION_DELETE_API = `${API_BASE_URL}/question/delete`;

// ===========================
// Answer API Endpoints
// ===========================
export const ANSWER_CREATE_API = `${API_BASE_URL}/answer/create`;
export const ANSWER_UPDATE_API = `${API_BASE_URL}/answer/update`;
export const ANSWER_DELETE_API = `${API_BASE_URL}/answer/delete`;

// ===========================
// Meeting API Endpoints
// ===========================
export const MEETING_CREATE_API = `${API_BASE_URL}/meeting/generate`;
export const MEETING_READ_API = `${API_BASE_URL}/meeting/read`;
export const MEETING_READ_ALL_API = `${API_BASE_URL}/meeting/readAll`;
export const MEETING_UPDATE_API = `${API_BASE_URL}/meeting/update`;
export const MEETING_DELETE_API = `${API_BASE_URL}/meeting/delete`;
export const MEETING_ARCHIVE_API = `${API_BASE_URL}/meeting/archive`;
export const MEETING_GENERATE_URL_API = `${API_BASE_URL}/meeting/generateMeetingUrl`;
export const MEETING_USERS_ASSIGN_API = `${API_BASE_URL}/meetingUsers/assign`;
export const MEETING_USERS_GET_BY_USER_API = `${API_BASE_URL}/meetingUsers/getMeetingById`;

// ===========================
// Evaluation API Endpoints
// ===========================
export const EVALUATION_READ_ID_API = `${API_BASE_URL}/evaluation/read`;
export const EVALUATION_READ_API = `${API_BASE_URL}/evaluation/readAll`;
export const EVALUATION_CREATE_API = `${API_BASE_URL}/evaluation/create`;
export const EVALUATION_UPDATE_API = `${API_BASE_URL}/evaluation/update`;
export const EVALUATION_DELETE_API = `${API_BASE_URL}/evaluation/delete`;

// ===========================
// Application Type API Endpoints
// ===========================
export const APPLICATION_TYPES_API = `${API_BASE_URL}/application-type/readAll`;
