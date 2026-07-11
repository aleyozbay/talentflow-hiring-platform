import { useState, useEffect } from "react";
type Question = {
  id: number;
  text: string;
  options: string[];
  answer: number;
  group: string;
  type: string;
  tags: string[];
  difficulty: string;
};
type Props = {
  question: Question;
  editMode: boolean;
  onSave: (updatedQuestion: Question) => void;
  onCancel: () => void;
};
export default function QuestionCard({ question, editMode, onSave, onCancel }: Props) {
  const [editedQuestion, setEditedQuestion] = useState<Question>(question);
  useEffect(() => {
    setEditedQuestion(question);
  }, [question]);
  const handleChange = (field: keyof Question, value: any) => {
    setEditedQuestion((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  const handleOptionChange = (index: number, value: string) => {
    const updatedOptions = [...editedQuestion.options];
    updatedOptions[index] = value;
    handleChange("options", updatedOptions);
  };
  const handleOptionAdd = () => {
    handleChange("options", [...editedQuestion.options, ""]);
  };
  const handleOptionRemove = (index: number) => {
    const updatedOptions = editedQuestion.options.filter((_, i) => i !== index);
    handleChange("options", updatedOptions);
  };
  const handleAnswerChange = (index: number) => {
    handleChange("answer", index);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(editedQuestion);
  };
  const inputClass = (isDisabled: boolean) =>
    `w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800 ${
      isDisabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"
    }`;
  return (
    <form onSubmit={handleSubmit} id="question-form" className="space-y-6">
      {/* Soru Metni */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-1">Soru Metni:</label>
        <textarea
          disabled={!editMode}
          value={editedQuestion.text}
          onChange={(e) => handleChange("text", e.target.value)}
          className={`${inputClass(!editMode)} resize-none`}
          rows={4}
        />
      </div>
      {/* Seçenekler */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">Seçenekler:</label>
        <div className="space-y-2">
          {editedQuestion.options.map((opt, index) => (
            <div key={index} className="flex items-center space-x-2">
              <input
                type="radio"
                disabled={!editMode}
                checked={editedQuestion.answer === index}
                onChange={() => handleAnswerChange(index)}
              />
              <input
                type="text"
                disabled={!editMode}
                value={opt}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                className={`${inputClass(!editMode)} flex-1`}
              />
              {editMode && (
                <button
                  type="button"
                  onClick={() => handleOptionRemove(index)}
                  className="text-red-500 hover:text-red-700 text-lg"
                  aria-label="Seçeneği sil"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        {/* Yeni Seçenek Ekle */}
        {editMode && (
          <button
            type="button"
            onClick={handleOptionAdd}
            className="mt-2 text-sm text-blue-600 hover:underline"
          >
            + Yeni Seçenek Ekle
          </button>
        )}
      </div>
    </form>
  );
}