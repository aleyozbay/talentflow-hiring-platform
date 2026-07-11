"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  Dispatch,
  SetStateAction,
} from "react";
import { Button } from "@/components/ui/buttons/Button";
import { mockEvaluations2, MeetingEvaluation } from "@/constants/DummyData";
import InputField, { InputType } from "@/components/ui/input/InputField";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import { useToast } from "@/components/ui/toast/Toast";
import EvaluationService from "@/services/base/EvaluationService";
import { useParams, useSearchParams } from "next/navigation";
import EvaluationItem from "./EvaluationItem";

interface QuestionGroup {
  id: number;
  name: string;
}

interface RightSidebarProps {
  isOpen: boolean;
  editMode?: boolean;
  onClose: () => void;
  selectedQuestionGroup: { id: number; name: string } | null;
  meetingEvaluations: MeetingEvaluation[];
  setMeetingEvaluations: Dispatch<SetStateAction<MeetingEvaluation[]>>;
  meetingId: string;
  questions?: any[];

  editingEvaluation?: any; // Düzenlenen değerlendirme
  onSaveEvaluation?: (evaluationData: any) => Promise<void>;
  candidateId?: string | null;
  // Form data prop'u ekle
  formData?: {
    [key: number]: {
      answer: string;
      note: string;
      score: string;
      meetingId: string;
    };
  };
  setFormData?: Dispatch<
    SetStateAction<{
      [key: number]: {
        answer: string;
        note: string;
        score: string;
        meetingId: string;
      };
    }>
  >;
}

export default function RightSidebar({
  isOpen,
  onClose,
  selectedQuestionGroup,
  meetingEvaluations,
  setMeetingEvaluations,
  meetingId,
  questions,
  editMode,
  editingEvaluation,
  onSaveEvaluation,
  candidateId: propCandidateId,
  formData: externalFormData, // External form data
  setFormData: setExternalFormData, // External form data setter
}: RightSidebarProps) {
  const { showToast } = useToast();
  const [openQuestions, setOpenQuestions] = useState<number[]>([]);

  const [localFormData, setLocalFormData] = useState<{
    [key: number]: {
      answer: string;
      note: string;
      score: string;
      meetingId: string;
    };
  }>({});

  // External form data varsa onu kullan, yoksa local'i kullan
  const formData = externalFormData || localFormData;
  const setFormData = setExternalFormData || setLocalFormData;

  const params = useParams();
  const searchParams = useSearchParams();

  // localStorage'ı component içinde al
  const [personnelId, setPersonnelId] = useState<string | null>(null);
  const [candidateId, setCandidateId] = useState<string | null>(null);

  // Component mount olduğunda localStorage'dan al
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedPersonnelId = localStorage.getItem("userId");

      // Önce prop'tan gelen candidate ID'yi kullan, yoksa URL'den al
      const finalCandidateId =
        propCandidateId || searchParams.get("candidateId");

      setPersonnelId(storedPersonnelId);
      setCandidateId(finalCandidateId);
    }
  }, [searchParams, propCandidateId]);

  const filteredEvaluations = useMemo(() => {
    if (selectedQuestionGroup && questions && questions.length > 0) {
      const transformed = questions.map((question: any) => {
        return {
          id: question.id,
          title: question.title,
          question:
            question.evaluationQuestion ||
            question.question ||
            "Soru metni bulunamadı",
          expectedAnswer: question.expectedResult,
          maxPoints: question.maxScore,
          type: selectedQuestionGroup.name,
        };
      });

      return transformed;
    }
    return [];
  }, [selectedQuestionGroup, questions]);

  const toggleQuestion = (questionIndex: number) => {
    setOpenQuestions((prev) => {
      const newOpen = prev.includes(questionIndex)
        ? prev.filter((index) => index !== questionIndex)
        : [...prev, questionIndex];
      return newOpen;
    });
  };

  const handleClose = () => {
    setOpenQuestions([]);

    setLocalFormData({});

    onClose();
  };

  useEffect(() => {
    if (isOpen && selectedQuestionGroup) {
      const newFormData: typeof formData = {};

      if (editMode && editingEvaluation) {
        newFormData[editingEvaluation.id] = {
          answer: editingEvaluation.candidateAnswer || "", // candidateAnswer field'ını kullan
          note: editingEvaluation.additionalNotes || "",
          score: editingEvaluation.score?.toString() || "0",
          meetingId: meetingId,
        };

        console.log("Form data for edit mode:", newFormData);
      } else if (!editMode && filteredEvaluations.length > 0) {
        filteredEvaluations.forEach((evaluation) => {
          const existingEvaluation = meetingEvaluations.find(
            (me) => me.id === evaluation.id,
          );

          // Eğer bu değerlendirme daha önce yapılmışsa mevcut değerleri yükle
          // if (existingEvaluation) {
          //   newFormData[evaluation.id] = {
          //     answer: existingEvaluation.candidateAnswer || "", // candidateAnswer field'ını kullan
          //     note: existingEvaluation.additionalNotes || "",
          //     score: existingEvaluation.score?.toString() || "0",
          //   };
          //   console.log(`Loading existing data for ${evaluation.id}:`, newFormData[evaluation.id]);
          // } else {
          //   // Yeni değerlendirmeler için TAMAMEN BOŞ başla
          //   newFormData[evaluation.id] = {
          //     answer: "",
          //     note: "",
          //     score: "0",
          //   };
          //   console.log(`Initializing empty data for ${evaluation.id}`);
          // }
        });
      }

      setFormData(newFormData);

      // Edit mode'da otomatik olarak ilgili soruyu aç
      if (editMode && editingEvaluation && filteredEvaluations.length > 0) {
        const evaluationIndex = filteredEvaluations.findIndex(
          (e) => e.id === editingEvaluation.id,
        );
        if (evaluationIndex !== -1) {
          setOpenQuestions([evaluationIndex]);
        }
      } else if (!editMode) {
        setOpenQuestions([]);
      }
    }
  }, [
    isOpen,
    selectedQuestionGroup,
    filteredEvaluations,
    editMode,
    editingEvaluation?.id,
    meetingEvaluations,
  ]); // ✅ meetingEvaluations dependency'sini geri ekledik

  const handleInputChange = (
    evaluationId: number,
    field: string,
    value: string,
  ) => {
    setFormData((prev) => {
      const currentData = prev[evaluationId] || {
        answer: "",
        note: "",
        score: "",
        meetingId: meetingId,
      };

      // Score field için özel validasyon
      if (field === "score") {
        const numValue = parseInt(value) || 0;
        const maxPoints =
          filteredEvaluations.find((e) => e.id === evaluationId)?.maxPoints ||
          0;

        // Eğer girilen değer max puandan büyükse, max puanı kullan
        if (numValue > maxPoints) {
          value = maxPoints.toString();
        }

        // Negatif değer girilirse 0 kullan
        if (numValue < 0) {
          value = "0";
        }
      }

      return {
        ...prev,
        [evaluationId]: {
          ...currentData,
          [field]: value,
        },
      };
    });
  };

  const getFormValue = (evaluationId: number, field: string) => {
    const value =
      formData[evaluationId]?.[field as keyof (typeof formData)[number]] || "";
    return value;
  };

  const handleSaveEvaluation = async (evaluation: any) => {
    const currentFormData = formData[evaluation.id] || {
      answer: "",
      note: "",
      score: "0",
    };

    // Form validasyonu
    if (!currentFormData.answer?.trim()) {
      showToast("Lütfen adayın cevabını giriniz!", "error");
      return;
    }

    if (!currentFormData.score || currentFormData.score === "0") {
      showToast("Lütfen puan giriniz!", "error");
      return;
    }

    const backendFormData = {
      note: currentFormData.note,
      score: currentFormData.score,
      candidateAnswer: currentFormData.answer,
    };

    const existingEvaluation = meetingEvaluations.find(
      (me) => me.id === evaluation.id,
    );

    if (existingEvaluation && onSaveEvaluation) {
      await onSaveEvaluation(evaluation);
      return;
    }

    const evaluationDataForBackend = {
      evaluationItemId: evaluation.id,
      evaluationQuestion: evaluation.question,
      candidateId: candidateId ? parseInt(candidateId) : null,
      personnelId: personnelId ? parseInt(personnelId) : null,
      candidateAnswer: currentFormData.answer || "",
      result: parseInt(currentFormData.score) || 0,
      note: currentFormData.note || "",
      expectedAnswer: evaluation.expectedAnswer || "",
      meetingId: parseInt(meetingId),
    };

    try {
      console.log("Backend'e gönderilecek data:", evaluationDataForBackend);

      const response = await EvaluationService.saveEvaluation(
        evaluationDataForBackend,
      );

      if (response && response.success) {
        const newMeetingEvaluation: MeetingEvaluation = {
          id: evaluation.id,
          type: evaluation.type,
          title: evaluation.title,
          question: evaluation.question,
          expectedAnswer: evaluation.expectedAnswer,
          maxPoints: evaluation.maxPoints,
          score: parseInt(backendFormData.score) || 0,
          candidateAnswer: backendFormData.candidateAnswer,
          additionalNotes: backendFormData.note,
          evaluationGroupId: selectedQuestionGroup?.id ?? 0,
        };

        setMeetingEvaluations((prev) => {
          const existingIndex = prev.findIndex(
            (item) => item.id === evaluation.id,
          );
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = newMeetingEvaluation;
            return updated;
          } else {
            return [...prev, newMeetingEvaluation];
          }
        });

        showToast("Değerlendirme başarıyla kaydedildi!");
      } else {
        throw new Error(response?.message || "Backend kaydetme başarısız");
      }
    } catch (error: any) {
      console.error("API hatası:", error);
      showToast("Hata: " + (error.message || "Kaydetme başarısız"));
    }
  };

  const debugInfo = (
    <div className="mb-4 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
      <p>
        <strong>Personnel ID (localStorage):</strong> {personnelId || "null"}
      </p>
      <p>
        <strong>Candidate ID (prop):</strong> {propCandidateId || "null"}
      </p>
      <p>
        <strong>Candidate ID (final):</strong> {candidateId || "null"}
      </p>
      <p>
        <strong>Meeting ID:</strong> {meetingId}
      </p>
    </div>
  );

  return (
    <SlideOverPanel
      open={isOpen}
      onClose={handleClose}
      title={`${selectedQuestionGroup?.name || ""} Soruları`}
      overlayOpacity={0.3}
    >
      {/* <div className="overflow-x-hidden w-full">
        <div className="mb-4 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs break-words">
          <p>
            <strong>Personnel ID (localStorage):</strong>{" "}
            {personnelId || "null"}
          </p>
          <p>
            <strong>Candidate ID (prop):</strong> {propCandidateId || "null"}
          </p>
          <p>
            <strong>Candidate ID (final):</strong> {candidateId || "null"}
          </p>
          <p>
            <strong>Meeting ID:</strong> {meetingId}
          </p>
        </div> */}

      {meetingEvaluations.length > 0 && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 text-sm break-words">
            {meetingEvaluations.length} değerlendirme kaydedildi
          </p>
        </div>
      )}

      <div className="space-y-3 w-full overflow-hidden">
        {filteredEvaluations.length > 0 ? (
          filteredEvaluations.map((evaluation, index) => (
            <EvaluationItem
              key={evaluation.id}
              evaluation={evaluation}
              index={index}
              isOpen={openQuestions.includes(index)}
              onToggle={toggleQuestion}
              formData={formData}
              onInputChange={handleInputChange}
              getFormValue={getFormValue}
              onSave={async (evaluation) => {
                const existingEvaluation = meetingEvaluations.find(
                  (me) => me.id === evaluation.id,
                );

                if (existingEvaluation && onSaveEvaluation) {
                  await onSaveEvaluation(evaluation);
                } else {
                  await handleSaveEvaluation(evaluation);
                }
              }}
              meetingEvaluations={meetingEvaluations}
            />
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            Bu kategori için soru bulunamadı.
          </div>
        )}
      </div>
    </SlideOverPanel>
  );
}
