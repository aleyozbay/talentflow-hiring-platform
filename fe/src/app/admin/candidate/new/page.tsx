"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import CrudForm from "@/components/crud/CrudForm";
import CrudHeaders from "@/components/crud/CrudHeaders";
import {
  candidateFormFields,
  initialCandidateValues,
  CandidateFields,
} from "@/constants/NewCandidateFormConfig";
import { createCandidate } from "@/services/CandidateFunction";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel"; // panel yolu
import { useToast } from "@/components/ui/toast/Toast";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

const CandidateForm = CrudForm<CandidateFields>;

export default function NewCandidatePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  const handleCandidateSubmit = async (values: CandidateFields) => {
    try {
      const createdCandidate = await createCandidate(values);
      if (createdCandidate) {
        setIsPanelOpen(false);
        showToast("Aday oluşturuldu!", "success");
        router.push("/admin/candidate");
      } else {
        showToast("Aday oluşturulurken hata!", "error");
      }
    } catch (error) {
      const message = formatErrorMessage(error);
      const isDuplicateCandidate = message
        .toLocaleLowerCase("tr-TR")
        .includes("zaten var");
      if (!isDuplicateCandidate) {
        console.error("Aday kaydı sırasında hata:", error);
      }
      showToast(message, "error");
    }
  };

  return (
    <main className="bg-gray-100 min-h-screen">
      <SlideOverPanel
        open={isPanelOpen}
        onClose={() => {
          setIsPanelOpen(false);
          router.push("/admin/candidate"); // kapatınca yönlendir
        }}
        title="Yeni Aday"
      >
        <div className="w-full">
          <CandidateForm
            fields={candidateFormFields}
            initialValues={initialCandidateValues}
            onSave={handleCandidateSubmit}
            submitLabel="Kaydet"
          />
        </div>
      </SlideOverPanel>
    </main>
  );
}
