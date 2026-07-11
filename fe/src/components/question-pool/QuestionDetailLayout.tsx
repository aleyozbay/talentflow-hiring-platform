import React from "react";
import type { PoolQuestion, Answer } from "@/services/base/QuestionPoolService";

export type QuestionDetailLayoutProps = {
  question: PoolQuestion;
  editQuestion: PoolQuestion | null;
  editMode: boolean;
  isQuestionPointLocked?: boolean;
  characterError?: string;
  validationErrors: {
    questionText?: string;
    questionType?: string;
    difficulty?: string;
    questionPoint?: string;
    questionGroupId?: string;
    answers?: string;
  };
  groupOptions: { id: string; value: string; label: string }[];
  labelOptions: { id: string; value: string; label: string }[];
  addAnswer: () => void;
  removeAnswer: (answerId: number) => void;
  updateAnswer: (answerId: number, field: keyof Answer, value: any) => void;
  onQuestionTextChange: (value: string) => void;
  onGroupChange: (value: string) => void;
  onTypeChange: (value: string) => void;
  onDifficultyChange: (value: string) => void;
  onPointChange: (value: string) => void;
  onLabelToggle: (id: number, checked: boolean) => void;
};

const QuestionDetailLayout: React.FC<QuestionDetailLayoutProps> = ({
  question,
  editQuestion,
  editMode,
  isQuestionPointLocked = false,
  validationErrors,
  groupOptions,
  labelOptions,
  addAnswer,
  removeAnswer,
  updateAnswer,
  characterError = "",
  onQuestionTextChange,
  onGroupChange,
  onTypeChange,
  onDifficultyChange,
  onPointChange,
  onLabelToggle,
}) => {
  return (
    <>
      <div className="flex flex-col lg:flex-row gap-8 text-gray-700 text-sm items-stretch">
        <div className="flex-1 flex flex-col gap-4 h-full">
          <h2 className="text-lg font-semibold text-blue-700">Soru</h2>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Soru Metni:
            </label>
            {editMode ? (
              <>
                <textarea
                  value={editQuestion?.questionText || ""}
                  onChange={(e) => onQuestionTextChange(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 min-h-[100px] resize-none"
                  placeholder="Soru metnini buraya yazın..."
                />
                {characterError && (
                  <div className="text-red-600 text-sm font-medium p-2 bg-red-50 rounded border border-red-200 mt-2">
                    {characterError}
                  </div>
                )}
                <div className="text-gray-500 text-xs mt-2">
                  Karakter sayısı: {editQuestion?.questionText?.length || 0}
                  /1024
                </div>
              </>
            ) : (
              <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800 min-h-[100px]">
                {question.questionText || "-"}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Seçenekler:
            </label>
            {editMode ? (
              <div className="flex flex-col gap-2">
                {(editQuestion?.answers || []).map((answer, index) => (
                  <div
                    key={answer.id}
                    className="flex items-center gap-2 border border-gray-300 rounded px-3 py-2 bg-white"
                  >
                    <span className="w-8 text-center text-gray-500 font-semibold">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <input
                      type="text"
                      value={answer.text}
                      onChange={(e) =>
                        updateAnswer(answer.id, "text", e.target.value)
                      }
                      placeholder={`Seçenek ${index + 1}`}
                      className="flex-1 rounded border border-gray-200 px-2 py-1 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                    <label className="flex items-center gap-1 text-xs text-green-700 font-medium">
                      <input
                        type="checkbox"
                        checked={answer.isCorrect}
                        onChange={(e) =>
                          updateAnswer(answer.id, "isCorrect", e.target.checked)
                        }
                        className="accent-green-600"
                      />
                      Doğru
                    </label>
                    <button
                      type="button"
                      onClick={() => removeAnswer(answer.id)}
                      className="text-red-500 hover:text-red-700 px-1"
                      title="Seçeneği Sil"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addAnswer}
                  className="mt-2 w-full py-2 border-2 border-dashed border-gray-300 rounded text-gray-600 hover:border-blue-400 hover:text-blue-700 transition-colors"
                >
                  + Seçenek Ekle
                </button>
                {validationErrors.answers && (
                  <div className="text-red-600 text-sm mt-1">
                    {validationErrors.answers}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {(question?.answers || []).length > 0 ? (
                  (question.answers || []).map((answer, index) => (
                    <div
                      key={answer.id}
                      className={`flex items-center gap-2 px-3 py-2 rounded border ${
                        answer.isCorrect
                          ? "border-green-400 bg-green-50"
                          : "border-gray-200 bg-gray-50"
                      }`}
                    >
                      <span className="w-8 text-center text-gray-500 font-semibold">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="flex-1 text-gray-800">
                        {answer.answerText || `Seçenek ${index + 1}`}
                      </span>
                      {answer.isCorrect && (
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium ml-2">
                          Doğru Cevap
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <span className="text-gray-500">Seçenek bulunmuyor</span>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="hidden lg:block w-px bg-gray-200 self-stretch" />
        <div className="flex-1 flex flex-col gap-4 text-sm h-full">
          <h2 className="text-lg font-semibold text-blue-700">
            Soru Bilgileri
          </h2>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Soru Grubu:
            </label>
            {editMode ? (
              <select
                value={
                  editQuestion?.questionGroupId?.toString() ||
                  question.questionGroupId?.toString() ||
                  ""
                }
                onChange={(e) => onGroupChange(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800"
              >
                {groupOptions.map((group) => (
                  <option key={group.id} value={group.value}>
                    {group.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                disabled
                value={
                  groupOptions.find(
                    (g) => g.value === question.questionGroupId?.toString(),
                  )?.label ||
                  question.questionGroup ||
                  "-"
                }
                className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
              />
            )}
            {validationErrors.questionGroupId && (
              <div className="text-red-600 text-sm mt-1">
                {validationErrors.questionGroupId}
              </div>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Soru Tipi:
            </label>
            {editMode ? (
              <select
                value={editQuestion?.questionType || ""}
                onChange={(e) => onTypeChange(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800"
              >
                <option value="">Seçiniz</option>
                {"Çoktan Seçmeli,Doğru/Yanlış".split(",").map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                disabled
                value={question.questionType || "-"}
                className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
              />
            )}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Zorluk:
            </label>
            {editMode ? (
              <select
                value={editQuestion?.difficulty || ""}
                onChange={(e) => onDifficultyChange(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800"
              >
                <option value="">Seçiniz</option>
                {"Kolay,Orta,Zor".split(",").map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                disabled
                value={question.difficulty || "-"}
                className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
              />
            )}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Soru Puanı:
            </label>
            {editMode ? (
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                min={0}
                max={100}
                value={editQuestion?.questionPoint ?? 0}
                onChange={(e) => onPointChange(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800"
                disabled={isQuestionPointLocked}
              />
            ) : (
              <input
                disabled
                value={question.questionPoint ?? "-"}
                className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
              />
            )}
            {validationErrors.questionPoint && (
              <div className="text-red-600 text-sm mt-1">
                {validationErrors.questionPoint}
              </div>
            )}
            {editMode && isQuestionPointLocked && !validationErrors.questionPoint && (
              <div className="text-amber-700 text-sm mt-1">
                Sınava atanan sorunun puanı güncellenemez.
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-900">
              Etiket:
            </label>
            {editMode ? (
              <div>
                <div className="border border-gray-300 rounded-lg p-3 max-h-40 overflow-y-auto">
                  {labelOptions.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-center gap-2 py-2 hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={
                          Array.isArray(editQuestion?.labelIds)
                            ? editQuestion.labelIds.includes(
                                Number(option.value),
                              )
                            : false
                        }
                        onChange={(e) =>
                          onLabelToggle(Number(option.value), e.target.checked)
                        }
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <span className="text-gray-800">{option.label}</span>
                    </label>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {Array.isArray(editQuestion?.labelIds) &&
                  editQuestion.labelIds.length > 0
                    ? `${editQuestion.labelIds.length} etiket seçildi`
                    : "Etiket seçiniz"}
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {Array.isArray(question.labelNames) &&
                question.labelNames.length > 0 ? (
                  question.labelNames.map((tag: string) => (
                    <span
                      key={tag}
                      className="bg-blue-100 text-blue-800 px-3 py-1.5 rounded text-base font-medium"
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-gray-500">-</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default QuestionDetailLayout;
