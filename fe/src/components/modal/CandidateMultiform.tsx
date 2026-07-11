"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import CrudForm from "@/components/crud/CrudForm";
import {
  candidateFormFields,
  initialCandidateValues,
  CandidateFields,
} from "@/constants/NewCandidateFormConfig";
import {
  EMAIL_FIELD,
  CANDIDATE_FIRST_NAME_FIELD,
  CANDIDATE_LAST_NAME_FIELD,
  CANDIDATE_PHONE_FIELD,
  CANDIDATE_ADDRESS_FIELD,
} from "@/constants/ApiFields";
import { createCandidate } from "@/services/CandidateFunction";
import PersonnelService from "@/services/base/PersonnelService";
import { useToast } from "../ui/toast/Toast";
import ApplicationService from "@/services/base/ApplicationService";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

type CandidateMultiFormProps = {
  onSuccess?: () => void;
  onCancel?: () => void;
};

const CandidateForm = CrudForm<CandidateFields>;

export default function CandidateMultiForm({
  onSuccess,
  onCancel,
}: CandidateMultiFormProps) {
  const { showToast } = useToast();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [titleOptions, setTitleOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [fetchingTitles, setFetchingTitles] = useState(true);

  const isPersonnelMode = pathname.includes("/personnel");
  const isCandidateMode = pathname.includes("/candidate");

  // 1) Başvuru başlıklarını çek (sadece candidate modunda)
  useEffect(() => {
    let mounted = true;

    if (isPersonnelMode) {
      setFetchingTitles(false);
      return;
    }

    (async () => {
      try {
        setFetchingTitles(true);
        const res = await ApplicationService.getAllApplications();

        // Sadece geçerli başlık ve id olan kayıtlar
        const titles = Array.isArray(res?.data)
          ? res.data
              .filter(
                (a: any) =>
                  typeof a?.applicationTitle === "string" &&
                  a.applicationTitle.trim().length > 0 &&
                  a?.id,
              )
              .map((a: any) => ({
                id: a.id,
                title: a.applicationTitle,
              }))
          : [];

        // Unique ve sıralı (title bazlı uniq + sort)
        const uniqueTitles = Array.from(
          new Map(titles.map((t) => [t.title.toLowerCase(), t])).values(),
        ).sort((a, b) =>
          a.title.localeCompare(b.title, "tr", { sensitivity: "base" }),
        );

        // Eğer başlık varsa direkt mapla, yoksa "Seçiniz" göster
        const opts =
          uniqueTitles.length > 0
            ? uniqueTitles.map((t) => ({
                label: t.title,
                value: String(t.id),
              }))
            : [{ label: "Seçiniz", value: "" }];

        if (mounted) setTitleOptions(opts);
      } catch (e) {
        console.error("Başvuru başlıkları alınamadı", e);
        if (mounted) {
          setTitleOptions([{ label: "Seçiniz", value: "" }]);
        }
      } finally {
        if (mounted) setFetchingTitles(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isPersonnelMode]);

  // 2) applicationTitle alanına dinamik options enjekte et
  // Personnel modunda bu alan gizlenecek
  const fields = React.useMemo(
    () =>
      candidateFormFields.map((f) => {
        if (f.key === "applicationTitle") {
          return {
            ...f,
            type: "select" as const,
            options: titleOptions,
            disabled: fetchingTitles,
            hidden: isPersonnelMode,
            required: isCandidateMode,
          };
        }
        return f;
      }),
    [isPersonnelMode, isCandidateMode, titleOptions, fetchingTitles],
  );

  // 3) Kaydet
  const handleSubmit = async (values: CandidateFields) => {
    setLoading(true);
    try {
      if (isCandidateMode) {
        // Candidate modu
        const payload = {
          ...values,
          applicationId: values.applicationTitle
            ? Number(values.applicationTitle)
            : null,
        };

        const created = await createCandidate(payload);
        if (created) {
          showToast("Aday başarıyla eklendi.", "success");
          onSuccess?.();
        }
      } else if (isPersonnelMode) {
        // Personnel modu - sadece gerekli alanları gönder
        const personnelPayload = {
          [CANDIDATE_FIRST_NAME_FIELD]: values[CANDIDATE_FIRST_NAME_FIELD],
          [CANDIDATE_LAST_NAME_FIELD]: values[CANDIDATE_LAST_NAME_FIELD],
          [EMAIL_FIELD]: values[EMAIL_FIELD],
          [CANDIDATE_PHONE_FIELD]: values[CANDIDATE_PHONE_FIELD],
          [CANDIDATE_ADDRESS_FIELD]: values[CANDIDATE_ADDRESS_FIELD],
        };

        const created =
          await PersonnelService.createPersonnel(personnelPayload);
        if (created) {
          showToast("Personel başarıyla eklendi.", "success");
          onSuccess?.();
        }
      }
    } catch (e: any) {
      const errorMsg = formatErrorMessage(e);
      const isDuplicateCandidate = errorMsg
        .toLocaleLowerCase("tr-TR")
        .includes("zaten var");
      if (!isDuplicateCandidate) {
        console.error("Kaydetme hatası:", e);
      }
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <CrudForm
        fields={fields}
        initialValues={initialCandidateValues}
        onSave={handleSubmit}
        submitLabel={
          isPersonnelMode
            ? "Ekle"
            : fetchingTitles
              ? "Başlıklar yükleniyor..."
              : "Ekle"
        }
        disabled={loading || (isCandidateMode && fetchingTitles)}
      />
    </div>
  );
}
