"use client";

import { useState } from "react";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { Button } from "@/components/ui/buttons/Button";
import RatingQuestionEditor from "./RatingQuestionEditor";
import ClassicQuestionEditor from "./ClassicQuestionEditor";
import { useToast } from "@/components/ui/toast/Toast";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

type QuestionType = "rating" | "classic";

type Question = {
  id: number;
  type: QuestionType;
  text: string;
};

export default function EvaluationForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const { showToast } = useToast();

  const addQuestion = (type: QuestionType) => {
    const newId = questions.length + 1;
    setQuestions([...questions, { id: newId, type, text: "" }]);
  };

  const updateText = (id: number, value: string) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, text: value } : q)),
    );
  };

  const removeQuestion = (id: number) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const handleSave = async () => {
    const data = { title, description, questions };
    try {
      const res = await fetch("/api/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Kayıt başarısız");
      showToast("Kaydedildi!", "success");
    } catch (err) {
      console.error(err);
      showToast("Değer kaydedilemedi.", "error");
    }
  };

  const handleDelete = () => {
    confirmAlert({
      title: "Silme Onayı",
      message: "Tüm veriler silinsin mi?",
      buttons: [
        {
          label: "Evet",
          onClick: () => {
            setTitle("");
            setDescription("");
            setQuestions([]);
          },
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-8 mt-4 w-full">
      <div className="mb-6 bg-gray-50 px-4 py-4 rounded">
        <InputField
          id="evaluation-title"
          type={InputType.TEXT}
          className="w-full text-center font-bold text-lg bg-white text-black"
          placeholder="Başlık"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <InputField
          id="evaluation-description"
          type={InputType.TEXTAREA}
          className="w-full mt-2"
          placeholder="Değerlendirme Açıklaması"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="flex gap-4 mb-6">
        <Button variant="secondary" onClick={() => addQuestion("rating")}>
          + Anket Sorusu Ekle
        </Button>
        <Button variant="secondary" onClick={() => addQuestion("classic")}>
          + Klasik Soru Ekle
        </Button>
      </div>

      {questions.map((q) =>
        q.type === "rating" ? (
          <RatingQuestionEditor
            key={q.id}
            questionId={q.id}
            text={q.text}
            onChangeText={(val) => updateText(q.id, val)}
            onRemove={() => removeQuestion(q.id)}
          />
        ) : (
          <ClassicQuestionEditor
            key={q.id}
            questionId={q.id}
            text={q.text}
            onChangeText={(val) => updateText(q.id, val)}
            onRemove={() => removeQuestion(q.id)}
          />
        ),
      )}

      <div className="flex justify-end gap-4 mt-6">
        <Button variant="danger" onClick={handleDelete}>
          Sil
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Kaydet
        </Button>
      </div>
    </div>
  );
}
