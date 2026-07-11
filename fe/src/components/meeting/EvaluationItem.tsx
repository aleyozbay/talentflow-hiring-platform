"use client";

import React from "react";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { Button } from "@/components/ui/buttons/Button";
import useTruncatedText from "@/hooks/useTruncatedText";
import { MeetingEvaluation } from "@/constants/DummyData";

interface EvaluationItemProps {
  evaluation: any;
  index: number;
  isOpen: boolean;
  onToggle: (index: number) => void;
  formData: {
    [key: number]: {
      answer: string;
      note: string;
      score: string;
      meetingId: string;
    };
  };
  onInputChange: (evaluationId: number, field: string, value: string) => void;
  getFormValue: (evaluationId: number, field: string) => string;
  onSave: (evaluation: any) => Promise<void>;
  meetingEvaluations: MeetingEvaluation[];
}

export default function EvaluationItem({
  evaluation,
  index,
  isOpen,
  onToggle,
  formData,
  onInputChange,
  getFormValue,
  onSave,
  meetingEvaluations,
}: EvaluationItemProps) {
  // Hooks are now at the top level of this component
  const questionTruncated = useTruncatedText(evaluation.question || "", 50);
  const expectedAnswerTruncated = useTruncatedText(
    evaluation.expectedAnswer || "",
    30,
  );

  return (
    <div
      key={evaluation.id}
      className="border border-gray-200 rounded-lg w-full overflow-hidden"
    >
      <button
        className="w-full px-4 py-3 text-left bg-gray-50 hover:bg-gray-100 rounded-lg flex items-center justify-between transition-colors"
        onClick={() => onToggle(index)}
      >
        <div className="flex flex-col items-start flex-1 min-w-0">
          <span className="font-medium text-gray-800 break-words w-full">
            {evaluation.title}
          </span>
          <span className="text-xs text-gray-500 mt-1">
            {evaluation.maxPoints} puan
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          <svg
            className={`transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 9l6 6 6-6"
            />
          </svg>
        </div>
      </button>
      {isOpen && (
        <div className="px-4 py-3 bg-white border-t border-gray-200 w-full overflow-hidden">
          <div className="space-y-4 w-full">
            <div className="w-full">
              <h4 className="font-medium text-blue-900 mb-2">Soru:</h4>
              <div className="text-gray-700 text-sm leading-relaxed border border-gray-300 bg-gray-50 p-3 rounded-md break-words w-full overflow-hidden">
                <p className="mb-2">{questionTruncated.displayText}</p>
                {questionTruncated.isTruncated && (
                  <button
                    onClick={() => questionTruncated.toggleExpand()}
                    className="text-blue-600 hover:text-blue-800 text-xs font-medium mt-2 transition-colors"
                  >
                    {questionTruncated.isExpanded ? "Gizle" : "Devamını Gör"}
                  </button>
                )}
              </div>
            </div>
            {evaluation.expectedAnswer && (
              <div className="w-full">
                <h4 className="font-medium text-blue-900 mb-2">
                  Beklenen Cevap:
                </h4>
                <div className="text-gray-600 text-sm border border-gray-300 leading-relaxed bg-gray-50 p-3 rounded-md break-words w-full overflow-hidden">
                  <p className="mb-2">{expectedAnswerTruncated.displayText}</p>
                  {expectedAnswerTruncated.isTruncated && (
                    <button
                      onClick={() => expectedAnswerTruncated.toggleExpand()}
                      className="text-blue-600 hover:text-blue-800 text-xs font-medium mt-2 transition-colors"
                    >
                      {expectedAnswerTruncated.isExpanded
                        ? "Gizle"
                        : "Devamını Gör"}
                    </button>
                  )}
                </div>
              </div>
            )}
            <div className="w-full">
              <h4 className="font-medium text-blue-900 mb-2">Adayın Cevabı:</h4>
              <InputField
                type={InputType.TEXTAREA}
                id={`candidate-answer-${evaluation.id}`}
                value={getFormValue(evaluation.id, "answer")}
                onChange={(e) =>
                  onInputChange(evaluation.id, "answer", e.target.value)
                }
                className="w-full border border-gray-300 bg-gray-50 focus:border-blue-500 rounded-md resize-none overflow-hidden"
                placeholder="Adayın verdiği cevabı buraya yazın..."
                rows={2}
              />
            </div>
            <div className="w-full">
              <h4 className="font-medium text-blue-900 mb-2">Ek Notlar:</h4>
              <InputField
                type={InputType.TEXTAREA}
                id={`additional-notes-${evaluation.id}`}
                value={getFormValue(evaluation.id, "note")}
                onChange={(e) =>
                  onInputChange(evaluation.id, "note", e.target.value)
                }
                className="w-full border border-gray-300 bg-gray-50 focus:border-blue-500 rounded-md resize-none overflow-hidden"
                placeholder="Ek gözlemler ve notlar..."
                rows={2}
              />
            </div>
            <div className="w-full">
              <h4 className="font-medium text-blue-900 mb-2">Puan:</h4>
              <div className="flex items-center gap-2">
                <InputField
                  type={InputType.TEXT}
                  id={`score-${evaluation.id}`}
                  value={getFormValue(evaluation.id, "score")}
                  onChange={(e) =>
                    onInputChange(evaluation.id, "score", e.target.value)
                  }
                  inputType="number"
                  min="0"
                  max={evaluation.maxPoints.toString()}
                  className="w-20 border border-gray-300 bg-gray-50 p-2 focus:border-blue-500 rounded-md flex-shrink-0"
                  placeholder="0"
                />
                <span className="font-medium text-gray-800 flex-shrink-0">
                  / {evaluation.maxPoints}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 w-full">
              <Button
                onClick={() => onSave(evaluation)}
                className="px-6 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex-shrink-0"
              >
                {meetingEvaluations.some((me) => me.id === evaluation.id)
                  ? "Güncelle"
                  : "Kaydet"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
