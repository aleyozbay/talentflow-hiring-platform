import InputField, { InputType } from "@/components/ui/input/InputField"; 

type Props = {
  questionId: number;
  text: string;
  onChangeText: (value: string) => void;
  onRemove: () => void;
};

export default function RatingQuestionEditor({ questionId, text, onChangeText, onRemove }: Props) {
  return (
    <div className="mb-6 border rounded bg-gray-100">
      <div className="flex justify-between items-center bg-gray-200 px-4 py-2">
        <strong>{questionId}. Soru (Anket)</strong>
        <button onClick={onRemove} className="text-red-500 text-sm">Sil</button>
      </div>
      <div className="p-4">
        <InputField
          type={InputType.TEXT}
          id={`question-text-${questionId}`}
          className="w-full mb-3"
          placeholder="Soru metni"
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
        />
        <div className="flex justify-between items-center px-2">
          <span className="text-sm text-gray-600">En Az</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="flex flex-col items-center">
              <input type="radio" disabled />
              <span className="text-sm mt-1">{n}</span>
            </label>
          ))}
          <span className="text-sm text-gray-600">En Çok</span>
        </div>
      </div>
    </div>
  );
}