"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import "react-confirm-alert/src/react-confirm-alert.css";
import CrudDetails from "@/components/crud/CrudDetails";
import QuestionDetailLayout from "@/components/question-pool/QuestionDetailLayout";
import { useToast } from "@/components/ui/toast/Toast";
import { cleanDigits } from "@/utils/validationUtils";

import BaseApiService from "@/services/base/BaseApiService";
import QuestionPoolService, {
  type Answer,
  type PoolQuestion,
} from "@/services/base/QuestionPoolService";

interface QuestionDetailTemplateProps {
  role: "admin" | "supervisor";
}

const mapQuestionResponse = (
  data: any,
  groups?: { value: string; label: string }[],
  labels?: { value: string; label: string }[],
): PoolQuestion => {
  const foundGroup = groups?.find((g) => g.label === data.questionGroupName);
  const questionGroupId = foundGroup?.value || data.questionGroupId || "";
  const labelNames = Array.isArray(data.labelNames) ? data.labelNames : [];

  return {
    id: data.id,
    questionText: data.questionText || "",
    questionType: data.questionType || "",
    difficulty: data.difficulty || "",
    questionPoint: data.questionPoint || 0,
    questionGroupId: questionGroupId,
    questionGroup: data.questionGroupName || "",
    answers: Array.isArray(data.answers)
      ? data.answers.map((answer: any) => ({
          id: answer.id || Date.now(),
          text: answer.text || answer.answerText || "",
          answerText: answer.answerText || answer.text || "",
          isCorrect: answer.isCorrect || false,
        }))
      : [],
    labelIds: labelNames
      .map((name: string) => {
        const found = labels?.find((l) => l.label === name);
        return found ? Number(found.value) : 0;
      })
      .filter((id: number) => id !== 0),
    labelNames: labelNames,
  };
};

export default function QuestionDetailTemplate({
  role,
}: QuestionDetailTemplateProps) {
  const router = useRouter();
  const params = useParams();
  const { showToast } = useToast();
  const baseApi = useMemo(() => new BaseApiService(), []);

  const [editMode, setEditMode] = useState(false);
  const [question, setQuestion] = useState<PoolQuestion | null>(null);
  const [editQuestion, setEditQuestion] = useState<PoolQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [characterError, setCharacterError] = useState("");
  const [validationErrors, setValidationErrors] = useState<{
    questionText?: string;
    questionType?: string;
    difficulty?: string;
    questionPoint?: string;
    questionGroupId?: string;
    answers?: string;
  }>({});
  const [groupOptions, setGroupOptions] = useState<
    { id: string; value: string; label: string }[]
  >([]);
  const [labelOptions, setLabelOptions] = useState<
    { id: string; value: string; label: string }[]
  >([]);
  const [canDeleteQuestion, setCanDeleteQuestion] = useState<boolean | null>(
    null,
  );

  const resolveQuestionId = useCallback(() => {
    const id = params.id;
    return typeof id === "string" ? id : Array.isArray(id) ? id[0] : null;
  }, [params.id]);

  const buildValidationErrors = useCallback((q: PoolQuestion) => {
    if (!q) return {} as Record<string, string>;
    const errors: Record<string, string> = {};
    if (!q.questionText?.trim()) errors.questionText = "Soru metni zorunlu.";
    if (!q.questionType) errors.questionType = "Soru tipi zorunlu.";
    if (
      q.questionPoint === null ||
      q.questionPoint === undefined ||
      Number.isNaN(Number(q.questionPoint))
    ) {
      errors.questionPoint = "Soru puanı zorunlu.";
    } else if ((q.questionPoint as number) < 0) {
      errors.questionPoint = "Geçerli bir puan girin.";
    } else if (Number(q.questionPoint) > 100) {
      errors.questionPoint = "Soru puanı 100'den büyük olamaz.";
    }
    if (!q.questionGroupId) errors.questionGroupId = "Soru grubu zorunlu.";
    if (!q.answers || q.answers.length === 0) {
      errors.answers = "En az bir seçenek eklenmelidir.";
    } else {
      const validAnswers = q.answers.filter((answer) =>
        (answer.text || answer.answerText || "").trim(),
      );

      if (validAnswers.length === 0) {
        errors.answers = "En az bir geçerli seçenek eklenmelidir.";
      } else if (!validAnswers.some((answer) => answer.isCorrect === true)) {
        errors.answers = "En az bir doğru cevap seçilmelidir.";
      }
    }
    return errors;
  }, []);

  const updateEditQuestion = useCallback(
    (updater: (prev: PoolQuestion) => PoolQuestion) => {
      setEditQuestion((prev) => {
        if (!prev) return prev;
        const next = updater(prev);

        const validAnswers = (next.answers || []).filter((answer) =>
          (answer.text || answer.answerText || "").trim(),
        );
        const answersError =
          validAnswers.length === 0
            ? "En az bir geçerli seçenek eklenmelidir."
            : validAnswers.some((answer) => answer.isCorrect === true)
              ? undefined
              : "En az bir doğru cevap seçilmelidir.";

        setValidationErrors((current) => {
          if ((current.answers || undefined) === answersError) {
            return current;
          }
          return {
            ...current,
            answers: answersError,
          };
        });

        if (!answersError) {
          setUpdateError("");
        }

        return next;
      });
    },
    [],
  );

  const fetchGroupOptions = useCallback(async () => {
    try {
      const response = await baseApi.getAll("/question-group/readAll");
      if (response.success && Array.isArray(response.data)) {
        const options = response.data.map((group: any) => ({
          id: group.id?.toString() || "",
          value: group.id?.toString() || "",
          label: group.name || group.groupName || `Grup ${group.id}`,
        }));
        setGroupOptions(options);
        return options;
      }
    } catch (_error) {
      setFetchError("Soru grupları yüklenirken hata oluştu.");
    }
    return [];
  }, [baseApi]);

  const fetchLabelOptions = useCallback(async () => {
    try {
      const response = await baseApi.getAll("/labels/readAll");
      if (response.success && Array.isArray(response.data)) {
        const options = response.data.map((label: any) => ({
          id: label.id?.toString() || "",
          value: label.id?.toString() || "",
          label: label.name || label.labelName || `Etiket ${label.id}`,
        }));
        setLabelOptions(options);
        return options;
      }
    } catch (_error) {
      setFetchError("Etiketler yüklenirken hata oluştu.");
    }
    return [];
  }, [baseApi]);

  const fetchQuestion = useCallback(
    async (
      groups?: { value: string; label: string }[],
      labels?: { value: string; label: string }[],
    ) => {
      const questionId = resolveQuestionId();
      if (!questionId) {
        setFetchError("Geçerli bir soru ID'si bulunamadı.");
        setQuestion(null);
        setEditQuestion(null);
        return;
      }

      try {
        const response = await QuestionPoolService.getQuestionById(questionId);
        const deleteControlResponse = await baseApi.getById<boolean>(
          "/question/deleteControl",
          questionId,
        );

        if (deleteControlResponse.success) {
          setCanDeleteQuestion(deleteControlResponse.data === true);
        } else {
          setCanDeleteQuestion(null);
        }

        if (response.success && response.data) {
          const mappedQuestion = mapQuestionResponse(
            response.data,
            groups,
            labels,
          );
          setQuestion(mappedQuestion);
          setEditQuestion({ ...mappedQuestion });
        } else {
          setQuestion(null);
          setEditQuestion(null);
          setFetchError(response.message || "Soru yüklenemedi.");
        }
      } catch (_error) {
        setFetchError("Soru yüklenirken hata oluştu.");
        setQuestion(null);
        setEditQuestion(null);
        setCanDeleteQuestion(null);
      }
    },
    [baseApi, resolveQuestionId],
  );

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setFetchError("");

      const [groups, labels] = await Promise.all([
        fetchGroupOptions(),
        fetchLabelOptions(),
      ]);

      await fetchQuestion(groups, labels);
      setLoading(false);
    };

    loadData();
  }, [fetchGroupOptions, fetchLabelOptions, fetchQuestion]);

  const handleEdit = () => {
    setEditMode(true);
    setUpdateError("");
    setValidationErrors({});
    setEditQuestion(question ? { ...question } : null);
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setUpdateError("");
    setValidationErrors({});
    setEditQuestion(question ? { ...question } : null);
  };

  const hasChanges = () => {
    if (!question || !editQuestion) return false;

    // Compare basic fields
    if (question.questionText !== editQuestion.questionText) return true;
    if (question.questionType !== editQuestion.questionType) return true;
    if (question.difficulty !== editQuestion.difficulty) return true;
    if (question.questionPoint !== editQuestion.questionPoint) return true;
    if (question.questionGroupId !== editQuestion.questionGroupId) return true;

    // Compare labelIds array
    const origLabels = Array.isArray(question.labelIds)
      ? [...question.labelIds].sort()
      : [];
    const editLabels = Array.isArray(editQuestion.labelIds)
      ? [...editQuestion.labelIds].sort()
      : [];
    if (JSON.stringify(origLabels) !== JSON.stringify(editLabels)) return true;

    // Compare answers array
    const origAnswers = question.answers || [];
    const editAnswers = editQuestion.answers || [];
    if (origAnswers.length !== editAnswers.length) return true;

    for (let i = 0; i < origAnswers.length; i++) {
      const orig = origAnswers[i];
      const edit = editAnswers[i];
      if (orig.text !== edit.text && orig.answerText !== edit.answerText)
        return true;
      if ((orig.text || orig.answerText) !== (edit.text || edit.answerText))
        return true;
      if (orig.isCorrect !== edit.isCorrect) return true;
    }

    return false;
  };

  const addAnswer = () => {
    updateEditQuestion((prev) => {
      const nextAnswers = Array.isArray(prev.answers) ? [...prev.answers] : [];
      nextAnswers.push({ id: Date.now(), text: "", isCorrect: false });
      return { ...prev, answers: nextAnswers };
    });
  };

  const removeAnswer = (answerId: number) => {
    updateEditQuestion((prev) => {
      const filtered = (prev.answers || []).filter(
        (answer) => answer.id !== answerId,
      );
      return { ...prev, answers: filtered };
    });
  };

  const updateAnswer = (answerId: number, field: keyof Answer, value: any) => {
    updateEditQuestion((prev) => {
      const updatedAnswers = (prev.answers || []).map((answer) =>
        answer.id === answerId ? { ...answer, [field]: value } : answer,
      );
      return { ...prev, answers: updatedAnswers };
    });
  };

  const handleSaveEdit = async () => {
    if (!editQuestion) return;

    const isQuestionPointLocked = canDeleteQuestion === false;
    if (
      isQuestionPointLocked &&
      question &&
      Number(editQuestion.questionPoint) !== Number(question.questionPoint)
    ) {
      setUpdateError("Sınava atanan sorunun puanı güncellenemez.");
      setValidationErrors((current) => ({
        ...current,
        questionPoint: "Sınava atanan sorunun puanı güncellenemez.",
      }));
      return;
    }

    const errors = buildValidationErrors(editQuestion);
    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) {
      setUpdateError("Lütfen tüm zorunlu alanları doldurun.");
      return;
    }

    setUpdating(true);
    setUpdateError("");

    try {
      const payload = {
        id: editQuestion.id,
        questionText: editQuestion.questionText,
        questionPoint:
          isQuestionPointLocked && question
            ? Number(question.questionPoint)
            : Number(editQuestion.questionPoint),
        questionType: editQuestion.questionType,
        difficulty: editQuestion.difficulty || "",
        questionGroupId:
          editQuestion.questionGroupId !== undefined &&
          editQuestion.questionGroupId !== null
            ? Number(editQuestion.questionGroupId)
            : undefined,
        labelIds: Array.isArray(editQuestion.labelIds)
          ? editQuestion.labelIds.map((id: number) => Number(id))
          : [],
        answers: (editQuestion.answers || []).map((answer) => ({
          id: answer.id,
          answerText: answer.text || answer.answerText || "",
          isCorrect: Boolean(answer.isCorrect),
        })),
      };

      const updateRes =
        await QuestionPoolService.updateQuestionWithoutId(payload);

      if (updateRes.success && updateRes.data) {
        await fetchQuestion(groupOptions, labelOptions);
        setEditMode(false);
        setValidationErrors({});
        showToast("Soru başarıyla güncellendi!", "success");
      } else {
        setUpdateError(updateRes.message || "Güncelleme başarısız oldu.");
      }
    } catch (_err) {
      setUpdateError("Güncelleme işlemi sırasında hata oluştu.");
    } finally {
      setUpdating(false);
    }
  };

  const errorMessage = !loading
    ? fetchError || (!question ? "Soru bulunamadı." : undefined) || undefined
    : undefined;

  return (
    <CrudDetails
      title="Soru Detayı"
      showBack
      onBackClick={() => router.push(`/${role}/question-pool`)}
      loading={loading}
      errorMessage={errorMessage}
      isEmpty={!loading && !fetchError && !question}
      emptyMessage="Soru bulunamadı."
      className="text-sm"
      card={{ title: "Detay İçerik", bodyClassName: "p-6" }}
      messageBar={
        updateError ? { text: updateError, tone: "error" } : undefined
      }
      editState={
        question
          ? {
              mode: editMode ? "edit" : "view",
              onEdit: handleEdit,
              onSave: handleSaveEdit,
              onCancel: handleCancelEdit,
              viewButtons: [
                {
                  label: "Düzenle",
                  variant: "primary",
                  onClick: handleEdit,
                },
              ],
              hasChanges: hasChanges(),
            }
          : undefined
      }
    >
      {question ? (
        <QuestionDetailLayout
          question={question}
          editQuestion={editQuestion}
          editMode={editMode}
          isQuestionPointLocked={canDeleteQuestion === false}
          validationErrors={validationErrors}
          groupOptions={groupOptions}
          labelOptions={labelOptions}
          addAnswer={addAnswer}
          removeAnswer={removeAnswer}
          updateAnswer={updateAnswer}
          characterError={characterError}
          onQuestionTextChange={(val) => {
            if (val.length > 1024) {
              setCharacterError(
                `Soru metni en fazla 1024 karakter olabilir. Mevcut: ${val.length}`,
              );
              return;
            } else {
              setCharacterError("");
            }
            updateEditQuestion((prev) => ({ ...prev, questionText: val }));
          }}
          onGroupChange={(val) =>
            updateEditQuestion((prev) => ({
              ...prev,
              questionGroupId: val ? val : undefined,
              questionGroup:
                groupOptions.find((g) => g.value === val)?.label || "",
            }))
          }
          onTypeChange={(val) =>
            updateEditQuestion((prev) => ({ ...prev, questionType: val }))
          }
          onDifficultyChange={(val) =>
            updateEditQuestion((prev) => ({ ...prev, difficulty: val }))
          }
          onPointChange={(val) => {
            const num = cleanDigits(val);
            const nextPoint = num === "" ? 0 : Number(num);

            setValidationErrors((current) => ({
              ...current,
              questionPoint:
                nextPoint > 100
                  ? "Soru puanı 100'den büyük olamaz."
                  : undefined,
            }));

            if (nextPoint <= 100) {
              setUpdateError("");
            }

            updateEditQuestion((prev) => ({
              ...prev,
              questionPoint: nextPoint,
            }));
          }}
          onLabelToggle={(id, checked) => {
            const currentLabelIds = Array.isArray(editQuestion?.labelIds)
              ? [...editQuestion.labelIds]
              : [];

            if (checked) {
              if (!currentLabelIds.includes(id)) {
                currentLabelIds.push(id);
              }
            } else {
              const index = currentLabelIds.indexOf(id);
              if (index > -1) currentLabelIds.splice(index, 1);
            }

            const selectedLabels = currentLabelIds
              .map((labelId) => {
                const found = labelOptions.find(
                  (opt) => opt.value === labelId.toString(),
                );
                return found ? found.label : "";
              })
              .filter(Boolean);

            updateEditQuestion((prev) => ({
              ...prev,
              labelIds: currentLabelIds,
              labelNames: selectedLabels,
            }));
          }}
        />
      ) : null}
    </CrudDetails>
  );
}
