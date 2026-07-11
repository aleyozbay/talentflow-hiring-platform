"use client";

import React from "react";
import InputField, { InputType } from "@/components/ui/input/InputField";

interface SingleQuestionFormProps {
  question: {
    questionGroup?: string;
    questionType: string;
    difficulty: string;
    questionText: string;
    tags?: string[];
    options: string[];
    correctIndex?: number | null;
  };
  onChange: (
    field:
      | "questionGroup"
      | "questionType"
      | "difficulty"
      | "questionText"
      | "tags"
      | "correctIndex",
    value: any,
  ) => void;
  onOptionChange: (optionIndex: number, value: string) => void;
  onAddOption?: () => void;
  onRemoveOption?: (optionIndex: number) => void;
  onCorrectIndexChange?: (index: number | null) => void;
  characterError?: string;
}

export default function SingleQuestionForm({
  question,
  onChange,
  onOptionChange,
  onAddOption,
  onRemoveOption,
  onCorrectIndexChange,
  characterError = "",
}: SingleQuestionFormProps) {
  return (
    <div className="p-4 bg-white rounded-lg shadow space-y-4 max-w-3xl mx-auto">
      {/* Soru Grubu readonly */}
      {/* {question.questionGroup !== undefined && (
          <InputField
            id="question-group"
            label="Soru Grubu"
            type={InputType.TEXT}
            value={question.questionGroup}
            onChange={(e) => onChange("questionGroup", e.target.value)}
            disabled
          />
        )} */}

      {/* Etiketler readonly */}
      {/* {question.tags !== undefined && (
          <InputField
            id="tags"
            label="Etiketler"
            type={InputType.TEXT}
            value={question.tags.join(", ")}
            onChange={(e) =>
              onChange(
                "tags",
                e.target.value
                  .split(",")
                  .map((tag: string) => tag.trim())
                  .filter((tag: string) => tag.length > 0)
              )
            }
            disabled
          />
        )} */}

      {/* Soru Tipi sabit Çoktan Seçmeli olarak ayarlandı */}

      <InputField
        id="difficulty"
        label="Zorluk"
        type={InputType.SELECT}
        value={question.difficulty}
        onChange={(e) => onChange("difficulty", e.target.value)}
        options={[
          { value: "Kolay", label: "Kolay" },
          { value: "Orta", label: "Orta" },
          { value: "Zor", label: "Zor" },
        ]}
      />

      <InputField
        id="question-text"
        label="Soru Metni"
        type={InputType.TEXTAREA}
        value={question.questionText}
        onChange={(e) => onChange("questionText", e.target.value)}
        placeholder="Soru buraya yazılır..."
      />

      {characterError && (
        <div className="text-red-600 text-sm font-medium p-2 bg-red-50 rounded border border-red-200">
          {characterError}
        </div>
      )}

      <div className="text-gray-500 text-xs">
        Karakter sayısı: {question.questionText.length}/1024
      </div>

      {question.questionType === "Çoktan Seçmeli" && (
        <div className="space-y-2">
          <label className="font-medium text-sm">Seçenekler</label>
          {question.options.map((opt, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 bg-gray-50 rounded px-3 py-1"
            >
              <input
                type="radio"
                name={`correct_${question.questionText}`}
                checked={question.correctIndex === idx}
                onChange={() => onCorrectIndexChange?.(idx)}
              />
              <input
                type="text"
                className="flex-1 border px-2 py-1 rounded"
                placeholder={`Seçenek ${idx + 1}`}
                value={opt}
                onChange={(e) => onOptionChange(idx, e.target.value)}
              />
              {/* ✅ Minimum 2 seçenek olmasını sağla */}
              {question.options.length > 2 && onRemoveOption && (
                <button
                  type="button"
                  onClick={() => onRemoveOption(idx)}
                  className="text-red-500 hover:text-red-700 font-bold"
                  title="Seçeneği kaldır"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={onAddOption || (() => {})}
            className={`text-sm mt-1 ${
              !onAddOption || question.options.length >= 6
                ? "text-gray-400 cursor-not-allowed"
                : "text-blue-600 hover:underline"
            }`}
            title={
              !onAddOption
                ? "Seçenek eklenemez"
                : question.options.length >= 6
                  ? "Maksimum 6 seçenek eklenebilir"
                  : "Yeni seçenek ekle"
            }
            disabled={!onAddOption || question.options.length >= 6}
          >
            {!onAddOption
              ? "Seçenek eklenemez"
              : question.options.length >= 6
                ? "Maksimum seçenek sayısına ulaşıldı"
                : "[+] Seçenek Ekle"}
          </button>
          {/* ✅ Seçenek sayısı bilgisi */}
          <p
            className={`text-xs ${
              question.options.length >= 6 ? "text-orange-500" : "text-gray-500"
            }`}
          >
            {question.options.length}/6 seçenek mevcut (minimum 2)
          </p>
        </div>
      )}
    </div>
  );
}
