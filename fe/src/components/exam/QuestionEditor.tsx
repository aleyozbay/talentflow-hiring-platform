import InputField, { InputType } from "@/components/ui/input/InputField"; 
import { QUESTION_UPDATE_API, ANSWER_UPDATE_API, QUESTION_DELETE_API, ANSWER_DELETE_API, ANSWER_CREATE_API } from "@/constants/ApiFields";
import React, { useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import  { useToast } from "@/components/ui/toast/Toast";
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';

type Option = { id: string | number; text: string };
type Question = {
  id: string | number;
  question?: string; // For DummyData format
  text?: string;    // For API format
  options: Option[];
  correctAnswer?: string;     // For DummyData format
  correctOptionId?: number | null; // For API format
};

type Props = {
  question: Question;
  onChange?: (q: Question) => void;
  onRemove?: () => void;
  editable?: boolean;
  index?: number;
  solving?: boolean;
  value?: string;
  onAnswerChange?: (questionId: number, selectedOption: string) => void;
  isCreateMode?: boolean;
  showSaveButton?: boolean;
};

export default function QuestionEditor({
  question: rawQuestion,
  onChange,
  onRemove,
  editable = true,
  index,
  solving = false,
  value,
  onAnswerChange,
  isCreateMode = false,
  showSaveButton = true,
}: Props) {
  // Normalize question format - handle both DummyData and API formats
  function normalizeQuestion(q: any): Question {
    // Backend API formatı - yeni format
    if (q.questionText && q.answers) {
      return {
        id: q.id,
        text: q.questionText,
        options: q.answers
          .filter((a: any) => !a.deleted) // Silinen cevapları filtrele
          .map((a: any) => ({
            id: a.id,
            text: a.answerText
          })),
        correctOptionId: q.answers.find((a: any) => a.isCorrect && !a.deleted)?.id ?? null
      };
    }
    
    // Eğer zaten normalize edilmiş format ise (has 'text' and proper options)
    if (q.text && Array.isArray(q.options) && q.options[0]?.text) {
      return q;
    }
    
    // DummyData format (has 'question' field)
    if (q.question) {
      return {
        id: q.id,
        text: q.question, // Map 'question' to 'text'
        options: q.options || [],
        correctOptionId: q.options?.find((opt: any) => opt.id === q.correctAnswer)?.id || null,
      };
    }
    
    // Fallback - eski API format
    return {
      id: q.id,
      text: q.questionText || q.text || "",
      options: (q.answers || []).map((a: any) => ({
        id: a.id,
        text: a.answerText || a.text
      })),
      correctOptionId: (q.answers || []).find((a: any) => a.isCorrect)?.id ?? null
    };
  }

  const question = normalizeQuestion(rawQuestion);

  // Local state for question text editing
  const [localText, setLocalText] = useState(question.text || "");
  React.useEffect(() => {
    setLocalText(question.text || "");
  }, [question.text]);

  // Option için local state tut
  const [localOptions, setLocalOptions] = useState<string[]>(
    question.options.map((opt: Option) => opt.text)
  );
  const [isDirty, setIsDirty] = useState(false);

  const { showToast } = useToast();

  React.useEffect(() => {
    setLocalOptions(question.options.map((opt: Option) => opt.text));
    setIsDirty(false);
  }, [question.id]);

  // Yeni cevap ekleme için local state
  const [showNewOptionEditor, setShowNewOptionEditor] = useState(false);
  const [newOptionText, setNewOptionText] = useState("");

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newText = e.target.value;
    setLocalText(newText);
    setIsDirty(true);
    onChange?.({ ...question, text: newText });
  };

  const handleOptionChange = (idx: number, text: string) => {
    setLocalOptions(prev => prev.map((t, i) => (i === idx ? text : t)));
    setIsDirty(true);
    const newOptions = question.options.map((opt: Option, i: number) => 
      i === idx ? { ...opt, text } : opt
    );
    onChange?.({ ...question, options: newOptions });
  };

  const handleCorrectChange = (id: string | number) => {
    onChange?.({ ...question, correctOptionId: Number(id) });
    setIsDirty(true);
  };

  const handleAddOptionClick = () => {
    setShowNewOptionEditor(true);
    setNewOptionText("");
  };

  const handleNewOptionSave = async () => {
    if (!newOptionText.trim()) return;
    
    if (question.id && !isCreateMode) {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(ANSWER_CREATE_API, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            questionId: question.id,
            answerText: newOptionText,
            isCorrect: false
          }),
        });
        if (!res.ok) throw new Error("Cevap eklenemedi");
        const created = await res.json();
        onChange?.({
          ...question,
          options: [...question.options, { id: created.id, text: created.answerText || newOptionText }],
        });
        setLocalOptions(prev => [...prev, created.answerText || newOptionText]);
        setShowNewOptionEditor(false);
        setNewOptionText("");
        return;
      } catch {
        showToast("Cevap eklenemedi!", "error");
        return;
      }
    }
    
    // For mock data or create mode
    const nextId = question.options.length > 0 
      ? Math.max(...question.options.map(o => Number(o.id))) + 1 
      : 1;
    onChange?.({
      ...question,
      options: [...question.options, { id: nextId, text: newOptionText }],
    });
    setLocalOptions(prev => [...prev, newOptionText]);
    setShowNewOptionEditor(false);
    setNewOptionText("");
  };

  const handleRemoveOption = async (idx: number) => {
    const option = question.options[idx];
    if (option && option.id) {
      try {
        const token = localStorage.getItem("token");
        const url = `${ANSWER_DELETE_API}?id=${option.id}`;
        const res = await fetch(url, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (!res.ok) throw new Error("Cevap silinemedi");
      } catch {
        showToast("Cevap silinemedi!", "error");
        return;
      }
    }
    const newOptions = question.options.filter((_: any, i: any) => i !== idx);
    onChange?.({ ...question, options: newOptions });
  };

  const handleSave = async () => {
    if (!isCreateMode && isDirty) {
      if (question.id) {
        try {
          const token = localStorage.getItem("token");
          const payload = { id: question.id, questionText: localText };
          await fetch(QUESTION_UPDATE_API, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(payload),
          });
        } catch (err) {
          console.error("Soru güncellenemedi", err);
        }
      }
      for (let i = 0; i < question.options.length; i++) {
        const option = question.options[i];
        const newText = localOptions[i];
        const isCorrect = question.correctOptionId === option.id;
        if (option && option.id) {
          try {
            const token = localStorage.getItem("token");
            const payload = { id: option.id, answerText: newText, isCorrect };
            await fetch(ANSWER_UPDATE_API, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
              },
              body: JSON.stringify(payload),
            });
          } catch (err) {
            console.error("Cevap güncellenemedi", err);
          }
        }
      }
    }
    const newOptions = question.options.map((opt: Option, i: number) => ({ ...opt, text: localOptions[i] }));
    onChange?.({ ...question, text: localText, options: newOptions });
    setIsDirty(false);
    showToast("Soru ve cevaplar güncellendi!");
  };

  return (
    <div className="border-2 border-blue-500 rounded-lg bg-white shadow mb-8">
      <div className="flex justify-between items-center bg-gray-100 px-4 py-2 rounded-t-lg font-semibold text-sm">
        <span>
          <b>{(typeof index === "number" && index >= 0) ? (index === 0 && !question.id ? "Yeni Soru" : `${index + 1}. Soru`) : (question.id ? `Soru ${question.id}` : "Yeni Soru")}</b>
        </span>
        {editable && onRemove && (
          <span
            className="w-5 h-5 text-red-500 cursor-pointer"
            onClick={async () => {
              confirmAlert({
                title: 'Soru Silme',
                message: 'Bu soruyu silmek istediğinize emin misiniz?',
                buttons: [
                  {
                    label: 'Evet',
                    onClick: async () => {
                      try {
                        const token = localStorage.getItem("token");
                        const url = `${QUESTION_DELETE_API}?id=${question.id}`;
                        const res = await fetch(url, {
                          method: "DELETE",
                          headers: {
                            "Content-Type": "application/json",
                            ...(token ? { Authorization: `Bearer ${token}` } : {}),
                          },
                        });
                        if (!res.ok) throw new Error("Soru silinemedi");
                        onRemove();
                        showToast("Soru başarıyla silindi!", "success");
                      } catch {
                        showToast("Soru silinemedi!", "error");
                      }
                    }
                  },
                  {
                    label: 'Hayır',
                    onClick: () => {}
                  }
                ]
              });
            }}
            style={{ fontWeight: "bold", fontSize: "18px" }}
          >
            [X]
          </span>
        )}
      </div>

      <div className="px-4 py-3">
        {solving ? (
          <div className="mb-4 font-medium text-base">{question.text}</div>
        ) : (
          <InputField
            className="w-full mb-4"
            value={localText}
            placeholder="Soru metni"
            onChange={handleTextChange}
            readOnly={!editable}
            id={`question-text-${question.id}`}
            type={InputType.TEXT}
          />
        )}

        <div className="mt-4 space-y-2">
          {(question.options || []).map((opt: Option, oIndex: number) => (
            <div
              key={opt.id !== null && opt.id !== undefined ? opt.id : `option-${oIndex}`}
              className={`flex items-center gap-2 p-2 rounded border transition-colors duration-200 ${
                solving 
                  ? (value === opt.text 
                      ? 'bg-blue-50 border-blue-800 text-blue-800' 
                      : 'bg-white border-gray-300 hover:bg-gray-50 hover:border-blue-800 hover:text-blue-800 cursor-pointer')
                  : 'bg-gray-50'
              }`}
            // 330-342. satırlar arası:
onClick={() => {
  if (solving) onAnswerChange?.(Number(question.id), opt.id.toString()); 
}}
>
  <input
    type="radio"
    name={`question-${question.id}`}
   value={opt.id.toString()}
   checked={solving ? value === opt.id.toString() : question.correctOptionId === opt.id}
    onChange={() => {
      solving
       ? onAnswerChange?.(Number(question.id), opt.id.toString())
        : handleCorrectChange(opt.id);
    }}
                disabled={!editable && !solving}
                className="shrink-0 text-blue-800 focus:ring-blue-800"
              />
              {solving ? (
                <span className="flex-1">{opt.text}</span>
              ) : (
                <InputField
                  id={`option-${oIndex}`}
                  type={InputType.TEXTAREA}
                  className="flex-1 bg-transparent border-none focus:ring-0 min-h-[32px] max-h-40 rounded px-2 py-1 min-w-0 w-full overflow-hidden resize-none"
                  placeholder={`${oIndex + 1}. Seçenek`}
                  value={localOptions[oIndex] || ""}
                  onChange={e => handleOptionChange(oIndex, e.target.value)}
                  readOnly={!editable}
                  rows={1}
                />
              )}
              {/* Seçenek kaldırma butonu */}
              {editable && !solving && question.options.length > 2 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveOption(oIndex);
                  }}
                  className="ml-2 text-red-500 hover:text-red-700 font-bold text-lg shrink-0"
                  title="Seçeneği kaldır"
                  disabled={!editable}
                >
                  ×
                </button>
              )}
            </div>
          ))}

          {editable && !solving && !showNewOptionEditor && (
            <button
              type="button"
              onClick={handleAddOptionClick}
              className="flex items-center text-sm text-blue-600 hover:underline mt-2"
              disabled={!editable}
            >
              <span className="w-4 h-4 mr-1">[+]</span> Seçenek ekle
            </button>
          )}
          
          {editable && !solving && showNewOptionEditor && (
            <div className="flex flex-col gap-2 mt-2 mb-2 bg-blue-50 border-2 border-blue-400 rounded-lg p-3">
              <InputField
                id="new-option-text"
                className="flex-1 bg-white border rounded px-2 py-1 min-h-[32px]"
                placeholder="Yeni cevap metni"
                value={newOptionText}
                onChange={e => setNewOptionText(e.target.value)}
                autoFocus
                type={InputType.TEXTAREA}
                rows={1}
              />
              <div className="flex gap-2 justify-end">
                <Button variant="cancel" size="sm" onClick={() => { setShowNewOptionEditor(false); setNewOptionText(""); }}>İptal</Button>
                <Button variant="save" size="sm" onClick={handleNewOptionSave} disabled={!newOptionText.trim()}>Kaydet</Button>
              </div>
            </div>
          )}
        </div>
        
        {showSaveButton && editable && !solving && (
          <div className="flex justify-end mt-4">
            <Button
              variant="save"
              size="md"
              disabled={!editable || !isDirty}
              onClick={handleSave}
            >
              Kaydet
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
