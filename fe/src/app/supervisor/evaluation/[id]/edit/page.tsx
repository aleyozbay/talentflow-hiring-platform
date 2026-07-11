"use client";

import { use } from "react";
import ClassicQuestionEditor from "@/components/evaluation/ClassicQuestionEditor";
import RatingQuestionEditor from "@/components/evaluation/RatingQuestionEditor";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/buttons/Button";
import InputField, { InputType } from "@/components/ui/input/InputField";
import { mockEvaluations } from "@/constants/DummyData";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

export default function EvaluationEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params); // <-- ✨ BURASI YENİ
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);

  useEffect(() => {
    const found = mockEvaluations.find((e) => String(e.id) === String(id));
    if (found) {
      setTitle(found.title);
      if (found.evaluationQuestion) {
        setQuestions([
          { id: 1, text: found.evaluationQuestion, type: "text", options: [] },
        ]);
      } else {
        setQuestions([]);
      }
    }
  }, [id]);

  const handleSave = async () => {
    alert("Kaydedildi (örnek)");
  };

  const handleDelete = async () => {
    confirmAlert({
      title: "Silme Onayı",
      message: "Bu değerlendirmeyi silmek istediğinize emin misiniz?",
      buttons: [
        {
          label: "Evet",
          onClick: () => alert("Silindi (örnek)"),
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  const addRatingQuestion = () => {
    const newQ = {
      id: Date.now(),
      text: "Yeni anket sorusu",
      type: "rating",
      options: [1, 2, 3, 4, 5],
    };
    setQuestions((prev) => [...prev, newQ]);
  };

  const addTextQuestion = () => {
    const newQ = {
      id: Date.now(),
      text: "Yeni klasik soru",
      type: "text",
      options: [],
    };
    setQuestions((prev) => [...prev, newQ]);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col relative">
      <div
        className="absolute z-20"
        style={{ top: 72, left: (collapsed ? 20 : 240) + 16 }}
      >
        <button
          onClick={() => router.back()}
          className="flex items-center p-2 rounded hover:bg-gray-200 transition"
          aria-label="Geri"
        >
          <span className="w-6 h-6 text-black">{"<-"}</span>
        </button>
      </div>

      <div className="flex flex-1">
        <main className="flex-1 flex flex-col items-center justify-start py-8 px-2 bg-white">
          <div className="w-full max-w-4xl">
            <div className="text-2xl font-bold tracking-tight mb-4">
              Değerlendirme Düzenle
            </div>

            <div className="bg-gray-50 rounded px-4 py-4 mb-8">
              <InputField
                className="w-full text-center font-bold text-lg bg-white text-black mb-2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Başlık"
                type={InputType.TEXT}
                id="exam-title"
              />
            </div>

            <div className="flex gap-2 mb-4">
              <Button variant="secondary" onClick={addRatingQuestion}>
                + Anket Sorusu Ekle
              </Button>
              <Button variant="secondary" onClick={addTextQuestion}>
                + Klasik Soru Ekle
              </Button>
            </div>

            {questions.map((q, qIndex) => (
              <div key={q.id}>
                {q.type === "rating" ? (
                  <RatingQuestionEditor
                    questionId={qIndex + 1} // ← burada sıra numarasını gönder
                    text={q.text}
                    onChangeText={(value: string) => {
                      const updated = [...questions];
                      updated[qIndex].text = value;
                      setQuestions(updated);
                    }}
                    onRemove={() => {
                      const updated = [...questions];
                      updated.splice(qIndex, 1);
                      setQuestions(updated);
                    }}
                  />
                ) : (
                  <ClassicQuestionEditor
                    questionId={qIndex + 1} // ← burada da sıra numarasını gönder
                    text={q.text}
                    onChangeText={(value: string) => {
                      const updated = [...questions];
                      updated[qIndex].text = value;
                      setQuestions(updated);
                    }}
                    onRemove={() => {
                      const updated = [...questions];
                      updated.splice(qIndex, 1);
                      setQuestions(updated);
                    }}
                  />
                )}
              </div>
            ))}

            <div className="flex justify-end gap-4 mt-8">
              <Button variant="danger" onClick={handleDelete}>
                İptal
              </Button>
              <Button variant="primary" onClick={handleSave}>
                Kaydet
              </Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
