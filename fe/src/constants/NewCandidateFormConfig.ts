import {
  EMAIL_FIELD,
  CANDIDATE_FIRST_NAME_FIELD,
  CANDIDATE_LAST_NAME_FIELD,
  CANDIDATE_PHONE_FIELD,
  CANDIDATE_ADDRESS_FIELD,
} from "@/constants/ApiFields";
import type { CrudFormField } from "@/components/crud/CrudForm";
import { VALIDATION_PATTERNS } from "@/utils/validationUtils";

export type CandidateFields = {
  [CANDIDATE_FIRST_NAME_FIELD]: string;
  [CANDIDATE_LAST_NAME_FIELD]: string;
  [CANDIDATE_PHONE_FIELD]: string;
  [CANDIDATE_ADDRESS_FIELD]: string;
  [EMAIL_FIELD]: string;
  applicationTitle: string;
  applicationId: number | null;
};

export const candidateFormFields: CrudFormField<CandidateFields>[] = [
  {
    key: CANDIDATE_FIRST_NAME_FIELD,
    label: "Ad",
    type: "text",
    required: true,
  },
  {
    key: CANDIDATE_LAST_NAME_FIELD,
    label: "Soyad",
    type: "text",
    required: true,
  },
  {
    key: CANDIDATE_PHONE_FIELD,
    label: "Telefon",
    type: "tel",
    required: true,
    pattern: VALIDATION_PATTERNS.PHONE_STR,
    minLength: 11,
    maxLength: 11,
  },
  {
    key: EMAIL_FIELD,
    label: "E-Posta",
    type: "email",
    required: true,
    pattern: VALIDATION_PATTERNS.EMAIL_STR,
  },
  {
    key: CANDIDATE_ADDRESS_FIELD,
    label: "Adres",
    type: "textarea",
    required: true,
  },
  {
    key: "applicationTitle",
    label: "Başvuru Başlığı",
    type: "select",
    required: true,
    options: [{ label: "Yükleniyor...", value: "" }],
  },
];


export const initialCandidateValues: CandidateFields = {
  [CANDIDATE_FIRST_NAME_FIELD]: "",
  [CANDIDATE_LAST_NAME_FIELD]: "",
  [CANDIDATE_PHONE_FIELD]: "",
  [CANDIDATE_ADDRESS_FIELD]: "",
  [EMAIL_FIELD]: "",
  applicationTitle: "",
  applicationId: null,
};
export default CandidateFields;
