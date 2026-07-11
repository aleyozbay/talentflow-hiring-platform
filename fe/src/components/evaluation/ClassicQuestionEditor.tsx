import InputField, { InputType } from "@/components/ui/input/InputField"; 

type Props = {
  questionId: number;
  text: string;
  onChangeText: (value: string) => void;
  onRemove: () => void;
};

export default function ClassicQuestionEditor({ questionId, text, onChangeText, onRemove }: Props) {
  return (
    <div className="mb-6 border rounded bg-gray-100">
      <div className="flex justify-between items-center bg-gray-200 px-4 py-2">
        <strong>{questionId}. Soru (Klasik)</strong>
        <button onClick={onRemove} className="text-red-500 text-sm">Sil</button>
      </div>
      <div className="p-4">
        <InputField
          className="w-full mb-3"
          type={InputType.TEXT}
          id={`classic-question-${questionId}`}
          placeholder="Soru metni"
          value={text}
          onChange={(e) => onChangeText(e.target.value)}
        />
        {}
        <InputField 
          type={InputType.TEXT} 
          id={`classic-answer-${questionId}`} 
          placeholder="Cevap Kutusu" 
          readOnly={true} 
          onChange={() => {}} 
        />
      </div>
    </div>
  );
}
