import { useState } from "react";
import {
  EMAIL_FIELD,
  CANDIDATE_FIRST_NAME_FIELD,
  CANDIDATE_LAST_NAME_FIELD,
  CANDIDATE_PHONE_FIELD,
  CANDIDATE_ADDRESS_FIELD,
  CANDIDATE_CV_URL_FIELD,
  CANDIDATE_STATUS_FIELD,
  CANDIDATE_KVKK_FIELD,
  CANDIDATE_TASK_URL_FIELD,
  CANDIDATE_USER_FIELD,
  CANDIDATE_RESULT_FIELD,
} from "@/constants/ApiFields";

// Add index signature for dynamic field access
interface CandidateFields {
  [key: string]: string | boolean;
  [EMAIL_FIELD]: string;
  [CANDIDATE_FIRST_NAME_FIELD]: string;
  [CANDIDATE_LAST_NAME_FIELD]: string;
  [CANDIDATE_USER_FIELD]: string;
  [CANDIDATE_PHONE_FIELD]: string;
  [CANDIDATE_ADDRESS_FIELD]: string;
  [CANDIDATE_CV_URL_FIELD]: string;
  [CANDIDATE_STATUS_FIELD]: string;
  [CANDIDATE_KVKK_FIELD]: boolean;
  [CANDIDATE_TASK_URL_FIELD]: string;
  [CANDIDATE_RESULT_FIELD]: string;
}

const initialCandidateFields: CandidateFields = {
  [CANDIDATE_FIRST_NAME_FIELD]: "",
  [CANDIDATE_LAST_NAME_FIELD]: "",
  [CANDIDATE_USER_FIELD]: "",
  [CANDIDATE_PHONE_FIELD]: "",
  [CANDIDATE_ADDRESS_FIELD]: "",
  [CANDIDATE_CV_URL_FIELD]: "",
  [CANDIDATE_STATUS_FIELD]: "PENDING",
  [CANDIDATE_KVKK_FIELD]: false,
  [CANDIDATE_TASK_URL_FIELD]: "",
  [EMAIL_FIELD]: "",
  [CANDIDATE_RESULT_FIELD]: "",
};

export function useCandidateForm() {
  const [candidateFields, setCandidateFields] = useState<CandidateFields>({ ...initialCandidateFields });
  const [candidateMessage, setCandidateMessage] = useState<string | null>(null);

  const resetCandidateFields = () => setCandidateFields({ ...initialCandidateFields });

  return {
    candidateFields,
    setCandidateFields,
    candidateMessage,
    setCandidateMessage,
    resetCandidateFields,
  };
} 