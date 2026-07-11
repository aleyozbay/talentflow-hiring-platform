"use client";

import React, { useState } from "react";
import SingleQuestionForm from "./SingleQuestionForm";
import MultiTagSelect from "@/components/ui/input/MultiTagSelect";
import { cleanDigits } from "@/utils/validationUtils";

let questionIdCounter = 0;
const generateId = () => `q_${Date.now()}_${questionIdCounter++}`;

interface Question {
  id: string;
  questionGroup?: string;
  questionType: string;
  difficulty: string;
  questionText: string;
  tags?: string[];
  options: string[];
  correctIndex: number | null;
  score?: number | string;
}

interface Props {
  onClose?: () => void;
  loading?: boolean;
  onSubmit?: (data: any) => void;
  validationErrors?: {
    questionText?: string;
    questionType?: string;
    difficulty?: string;
    questionPoint?: string;
    questionGroupId?: string;
    score?: string;
  };
  groupOptions?: { id: string; value: string; label: string }[];
  labelOptions?: { id: string; value: string; label: string }[];
}

type ValidationErrors = {
  title?: string;
  category?: string;
  difficulty?: string;
  score?: string;
};

export default function QuestionPoolMultiForm({
  onClose,
  loading = false,
  onSubmit,
  validationErrors = {} as ValidationErrors,
  groupOptions = [],
  labelOptions = [],
}: Props) {
  const [questionGroupId, setQuestionGroupId] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [characterError, setCharacterError] = useState("");
  const [question, setQuestion] = useState<Question>({
    id: generateId(),
    questionType: "Çoktan Seçmeli",
    difficulty: "Kolay",
    questionText: "",
    options: ["", ""],
    correctIndex: null,
    score: "",
  });

  const handleFieldChange = (field: keyof Question, value: any) => {
    // questionType sabit Çoktan Seçmeli olmalı
    if (field === "questionType") {
      return;
    }

    // 1024 karakter kontrolü - questionText için
    if (field === "questionText" && typeof value === "string") {
      if (value.length > 1024) {
        setCharacterError(
          `Soru metni en fazla 1024 karakter olabilir. Mevcut: ${value.length}`,
        );
        return;
      } else {
        setCharacterError("");
      }
    }

    setQuestion((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleOptionChange = (optionIndex: number, value: string) => {
    const newOptions = [...question.options];
    newOptions[optionIndex] = value;
    setQuestion((prev) => ({
      ...prev,
      options: newOptions,
    }));
  };

  const handleAddOption = () => {
    //  Maksimum 6 seçenek olmasını sağla
    if (question.options.length >= 6) {
      return;
    }

    setQuestion((prev) => ({
      ...prev,
      options: [...prev.options, ""],
    }));
  };

  const handleRemoveOption = (optionIndex: number) => {
    //  Minimum 2 seçenek olmasını sağla
    if (question.options.length <= 2) {
      return;
    }

    const newOptions = [...question.options];
    newOptions.splice(optionIndex, 1);

    let newCorrectIndex: number | null = question.correctIndex ?? null;

    if (newCorrectIndex === optionIndex) {
      newCorrectIndex = null;
    } else if (newCorrectIndex !== null && newCorrectIndex > optionIndex) {
      newCorrectIndex--;
    }

    setQuestion((prev) => ({
      ...prev,
      options: newOptions,
      correctIndex: newCorrectIndex ?? null,
    }));
  };

  const handleSubmit = async () => {
    const scoreValue =
      question.score !== undefined &&
      question.score !== null &&
      question.score !== ""
        ? Number(question.score)
        : null;

    // Karakter hatası varsa submit'i engelle
    if (characterError) {
      alert(characterError);
      return;
    }

    if (scoreValue !== null && scoreValue > 100) {
      alert("Soru puanı 100'den büyük olamaz.");
      return;
    }

    // Prepare payload to match backend expectations
    const payload = {
      examId: null,
      questionText: question.questionText,
      questionPoint:
        question.score !== undefined &&
        question.score !== null &&
        question.score !== ""
          ? Number(question.score)
          : 0,
      questionType: question.questionType,
      difficulty: question.difficulty,
      questionGroupId: questionGroupId ? Number(questionGroupId) : null,
      labelIds:
        Array.isArray(tagIds) && tagIds.length > 0
          ? tagIds.map((id) => Number(id))
          : [],
      // Seçenekleri AnswerRequestDTO formatında ekle
      answers:
        question.questionType === "Çoktan Seçmeli"
          ? question.options.map((optionText, index) => ({
              answerText: optionText,
              isCorrect: question.correctIndex === index,
              questionId: null, // Backend'de set edilecek
            }))
          : [],
    };

    if (onSubmit) {
      await onSubmit(payload);
    }
  };

  const scoreValue =
    question.score !== undefined && question.score !== null && question.score !== ""
      ? Number(question.score)
      : null;
  const isScoreAboveMax = scoreValue !== null && scoreValue > 100;

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6 bg-white rounded-xl shadow-md">
      {/* Soru Grubu Seçimi */}
      <div>
        <label className="block text-lg font-medium text-gray-700 mb-2">
          Soru Grubu
        </label>
        <select
          className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          value={questionGroupId}
          onChange={(e) => setQuestionGroupId(e.target.value)}
        >
          <option value="">Soru grubunu seçiniz</option>
          {groupOptions.map((group) => (
            <option key={group.id} value={group.id}>
              {group.label}
            </option>
          ))}
        </select>
        <p className="text-sm text-gray-500 mt-1">
          Bu soruların ait olacağı genel konu grubunu seçin.
        </p>
        {validationErrors.questionGroupId && (
          <div className="text-red-600 text-xs mt-1">
            {validationErrors.questionGroupId}
          </div>
        )}
      </div>
      {/* Etiket Seçimi */}
      <div>
        <label className="block text-lg font-medium text-gray-700 mb-2">
          Etiketler
        </label>
        <MultiTagSelect
          selectedTags={tagIds}
          onChange={setTagIds}
          labelOptions={labelOptions}
        />
        <p className="text-sm text-gray-500 mt-1">
          Sorunun ait olduğu etiketleri seçin.
        </p>
      </div>

      <SingleQuestionForm
        question={{
          ...question,
          questionGroup: questionGroupId,
          tags: tagIds,
        }}
        onChange={(field, value) => handleFieldChange(field, value)}
        onOptionChange={handleOptionChange}
        onAddOption={question.options.length < 6 ? handleAddOption : undefined}
        onRemoveOption={
          question.options.length > 2 ? handleRemoveOption : undefined
        }
        onCorrectIndexChange={(idx) => handleFieldChange("correctIndex", idx)}
        characterError={characterError}
      />
      {validationErrors.difficulty && (
        <div className="text-red-600 text-xs mt-2">
          {validationErrors.difficulty}
        </div>
      )}
      {validationErrors.questionText && (
        <div className="text-red-600 text-xs mt-2">
          {validationErrors.questionText}
        </div>
      )}
      {validationErrors.questionType && (
        <div className="text-red-600 text-xs mt-2">
          {validationErrors.questionType}
        </div>
      )}
      {validationErrors.questionPoint && (
        <div className="text-red-600 text-xs mt-2">
          {validationErrors.questionPoint}
        </div>
      )}
      {validationErrors.questionGroupId && (
        <div className="text-red-600 text-xs mt-2">
          {validationErrors.questionGroupId}
        </div>
      )}

      {/* Soru Puanı Alanı */}
      <div>
        <label className="block text-lg font-medium text-gray-700 mb-2">
          Soru Puanı
        </label>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          min="0"
          max="100"
          className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          value={question.score}
          onChange={(e) => {
            const val = cleanDigits(e.target.value);
            handleFieldChange("score", val);
          }}
          onPaste={(e) => {
            e.preventDefault();
            const text = cleanDigits(e.clipboardData.getData("text/plain"));
            handleFieldChange("score", text);
          }}
          placeholder="Soru puanını girin"
          disabled={loading}
        />
        {validationErrors.score && (
          <div className="text-red-600 text-xs mt-1">
            {validationErrors.score}
          </div>
        )}
        {isScoreAboveMax && (
          <div className="text-red-600 text-xs mt-1">
            Soru puanı 100'den büyük olamaz.
          </div>
        )}
      </div>

      {/* Kaydet Butonu */}
      <div className="flex flex-col items-end">
        <button
          onClick={handleSubmit}
          className={`bg-blue-700 hover:bg-blue-800 text-white px-6 py-2 rounded transition flex items-center justify-center ${
            loading ? "opacity-60 cursor-not-allowed" : ""
          }`}
          disabled={
            loading ||
            !questionGroupId ||
            tagIds.length === 0 ||
            question.questionText.trim() === "" ||
            isScoreAboveMax ||
            // Seçenek validasyonu ekle
            (question.questionType === "Çoktan Seçmeli" &&
              (question.options.length < 2 ||
                question.options.length > 6 ||
                question.options.some((opt) => opt.trim() === "") ||
                question.correctIndex === null))
          }
          title={
            !questionGroupId
              ? "Soru grubu seçmelisiniz."
              : tagIds.length === 0
                ? "En az bir etiket seçmelisiniz."
                : question.questionText.trim() === ""
                  ? "Soru metni girmelisiniz."
                  : isScoreAboveMax
                    ? "Soru puanı 100'den büyük olamaz."
                  : question.questionType === "Çoktan Seçmeli" &&
                      question.options.length < 2
                    ? "En az 2 seçenek olmalıdır."
                    : question.questionType === "Çoktan Seçmeli" &&
                        question.options.length > 6
                      ? "Maksimum 6 seçenek olabilir."
                      : question.questionType === "Çoktan Seçmeli" &&
                          question.options.some((opt) => opt.trim() === "")
                        ? "Tüm seçenekler doldurulmalıdır."
                        : question.questionType === "Çoktan Seçmeli" &&
                            question.correctIndex === null
                          ? "Doğru cevap seçilmelidir."
                          : loading
                            ? "Kaydediliyor..."
                            : ""
          }
        >
          {loading ? (
            <span
              className="loader mr-2"
              style={{
                width: 18,
                height: 18,
                border: "2px solid #fff",
                borderTop: "2px solid #3b82f6",
                borderRadius: "50%",
                display: "inline-block",
                animation: "spin 1s linear infinite",
              }}
            ></span>
          ) : null}
          Kaydet
        </button>
        {(!questionGroupId ||
          tagIds.length === 0 ||
          question.questionText.trim() === "" ||
          isScoreAboveMax ||
          (question.questionType === "Çoktan Seçmeli" &&
            (question.options.length < 2 ||
              question.options.some((opt) => opt.trim() === "") ||
              question.correctIndex === null))) &&
          !loading && (
            <div className="text-red-600 text-xs mt-2 text-right">
              {!questionGroupId && "Soru grubu seçmelisiniz."}
              {!questionGroupId &&
                (tagIds.length === 0 ||
                  question.questionText.trim() === "") && <br />}
              {tagIds.length === 0 && "En az bir etiket seçmelisiniz."}
              {tagIds.length === 0 && question.questionText.trim() === "" && (
                <br />
              )}
              {question.questionText.trim() === "" &&
                "Soru metni girmelisiniz."}
              {isScoreAboveMax && <br />}
              {isScoreAboveMax && "Soru puanı 100'den büyük olamaz."}
              {/* Seçenek validasyon hatalarını ekle */}
              {question.questionType === "Çoktan Seçmeli" &&
                question.options.length < 2 && <br />}
              {question.questionType === "Çoktan Seçmeli" &&
                question.options.length < 2 &&
                "En az 2 seçenek olmalıdır."}
              {question.questionType === "Çoktan Seçmeli" &&
                question.options.length > 6 && <br />}
              {question.questionType === "Çoktan Seçmeli" &&
                question.options.length > 6 &&
                "Maksimum 6 seçenek olabilir."}
              {question.questionType === "Çoktan Seçmeli" &&
                question.options.some((opt) => opt.trim() === "") && <br />}
              {question.questionType === "Çoktan Seçmeli" &&
                question.options.some((opt) => opt.trim() === "") &&
                "Tüm seçenekler doldurulmalıdır."}
              {question.questionType === "Çoktan Seçmeli" &&
                question.correctIndex === null && <br />}
              {question.questionType === "Çoktan Seçmeli" &&
                question.correctIndex === null &&
                "Doğru cevap seçilmelidir."}
            </div>
          )}
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
}
