"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/buttons/Button";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import QuestionPoolService from "@/services/base/QuestionPoolService";
import type { PoolQuestion } from "@/services/base/QuestionPoolService";
import { useToast } from "../ui/toast/Toast";
import ExamService from "@/services/base/ExamService";

// Updated question structure to match backend
type Question = PoolQuestion;

type AssignedQuestionsSectionProps = {
  examId?: string | number;
  questions?: Question[];
  onQuestionsChange?: (questions: Question[]) => void;
  onValidationChange?: (isValid: boolean) => void;
  mode?: "view" | "edit";
  groupOptions?: { id: string; value: string; label: string }[];
  labelOptions?: { id: string; value: string; label: string }[];
};

const AssignedQuestionsSection: React.FC<AssignedQuestionsSectionProps> = ({
  examId,
  questions = [],
  onQuestionsChange,
  onValidationChange,
  mode = "view",
  groupOptions = [],
  labelOptions = [],
}) => {
  const [assignedQuestions, setAssignedQuestions] =
    useState<Question[]>(questions);
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
  const [showQuestionPool, setShowQuestionPool] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const { showToast } = useToast();

  // Filter options
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Calculate total points - Backend alan adlarını da kontrol et
  const totalPoints = assignedQuestions.reduce((sum, q) => {
    const points = q.questionPoint || q.points || 0;
    return sum + points;
  }, 0);

  const maxPoints = 100;
  const remainingPoints = maxPoints - totalPoints;
  const isOverLimit = totalPoints > maxPoints;
  const isAtLimit = totalPoints === maxPoints;
  const isUnderLimit = totalPoints < maxPoints;

  // Pending selection points for slide-over live preview
  const selectedQuestionsPoints = selectedQuestions.reduce((sum, id) => {
    const found =
      availableQuestions.find((q) => q.id === id) ||
      assignedQuestions.find((q) => q.id === id);
    const points = found?.questionPoint || found?.points || 0;
    return sum + points;
  }, 0);
  const totalPointsWithSelection = totalPoints + selectedQuestionsPoints;
  const remainingPointsWithSelection = maxPoints - totalPointsWithSelection;
  const isOverLimitWithSelection = totalPointsWithSelection > maxPoints;
  const isAtLimitWithSelection = totalPointsWithSelection === maxPoints;
  const isUnderLimitWithSelection = totalPointsWithSelection < maxPoints;

  useEffect(() => {
    setAssignedQuestions(questions);
  }, [questions]);

  // Notify parent about validation status
  useEffect(() => {
    if (onValidationChange) {
      onValidationChange(isAtLimit);
    }
  }, [totalPoints, onValidationChange, isAtLimit]);

  // Dropdown dışına tıklayınca kapat
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".tag-dropdown-container")) {
        setShowTagDropdown(false);
      }
    };

    if (showTagDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showTagDropdown]);

  // Load available questions from API
  const loadAvailableQuestions = async () => {
    setLoading(true);
    try {
      const response = await QuestionPoolService.getAllQuestions();

      if (response.success && response.data) {
        // Filter out already assigned questions
        const availableQs = response.data.filter(
          (q) => !assignedQuestions.some((aq) => aq.id === q.id),
        );
        setAvailableQuestions(availableQs);
      } else {
        console.error("Sorular yüklenirken hata:", response.message);
        setAvailableQuestions([]);
      }
    } catch (error) {
      console.error("Soru yükleme hatası:", error);
      setAvailableQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  // Get unique values for filters - Backend alan adlarını da kontrol et
  const getUniqueGroups = () => {
    const groups = availableQuestions
      .map((q) => q.questionGroupName || q.questionGroup || q.category || "")
      .filter(Boolean);
    return [...new Set(groups)];
  };

  const getUniqueDifficulties = () => {
    const difficulties = availableQuestions
      .map((q) => q.difficulty || "")
      .filter(Boolean);
    return [...new Set(difficulties)];
  };

  const getUniqueTypes = () => {
    const types = availableQuestions
      .map((q) => q.questionType || q.type || "")
      .filter(Boolean);
    return [...new Set(types)];
  };

  // Etiketleri al - Backend'den gelen labelNames'i kullan
  const getUniqueTags = () => {
    const allTags: string[] = [
      ...availableQuestions.flatMap((q) =>
        (q.labelNames || []).filter(
          (tag: string): tag is string =>
            typeof tag === "string" && tag.trim() !== "",
        ),
      ),
      ...availableQuestions
        .map((q) => q.label)
        .filter(
          (tag): tag is string => typeof tag === "string" && tag.trim() !== "",
        ),
      ...availableQuestions.flatMap((q) =>
        (q.tags || []).filter(
          (tag: string): tag is string =>
            typeof tag === "string" && tag.trim() !== "",
        ),
      ),
    ];
    return [...new Set(allTags)];
  };

  // Etiket seçimini yönet
  const handleTagSelection = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  // Filter available questions - Backend alan adlarını da kontrol et
  const getFilteredQuestions = () => {
    return availableQuestions.filter((q) => {
      const groupMatch =
        !selectedGroup ||
        q.questionGroupName === selectedGroup ||
        q.questionGroup === selectedGroup ||
        q.category === selectedGroup;

      const difficultyMatch =
        !selectedDifficulty || q.difficulty === selectedDifficulty;

      const typeMatch =
        !selectedType ||
        q.questionType === selectedType ||
        q.type === selectedType;

      // Label ve tags kontrolü - Backend'den gelen labelNames'i öncelikle kullan
      const tagMatch =
        selectedTags.length === 0 ||
        (q.labelNames &&
          q.labelNames.some((tag) => selectedTags.includes(tag))) ||
        (q.label && selectedTags.includes(q.label)) ||
        (q.tags && q.tags.some((tag) => selectedTags.includes(tag)));

      // Puan kontrolü - Her iki alan adını da kontrol et
      const questionPoints = q.questionPoint || q.points || 0;
      const pointsMatch = totalPoints + questionPoints <= maxPoints;

      return (
        groupMatch && difficultyMatch && typeMatch && tagMatch && pointsMatch
      );
    });
  };

  const handleAddQuestions = async () => {
    if (isAtLimit) {
      showToast("Maksimum puan limitine ulaşıldı!", "error");
      return;
    }
    setShowQuestionPool(true);
    setSelectedQuestions([]);
    await loadAvailableQuestions();
  };

  const handleSelectQuestion = (questionId: number) => {
    setSelectedQuestions((prev) =>
      prev.includes(questionId)
        ? prev.filter((id) => id !== questionId)
        : [...prev, questionId],
    );
  };

  const handleConfirmSelection = async () => {
    if (selectedQuestions.length === 0) return;

    const filteredQuestions = getFilteredQuestions();
    const questionsToAdd = filteredQuestions.filter((q) =>
      selectedQuestions.includes(q.id),
    );

    if (questionsToAdd.length > 0) {
      const totalNewPoints = questionsToAdd.reduce(
        (sum, q) => sum + (q.questionPoint || q.points || 0),
        0,
      );
      if (totalPoints + totalNewPoints > maxPoints) {
        showToast("Seçilen soruları eklemek puan limitini aşar!", "error");
        return;
      }
      if (examId) {
        try {
          const questionIds = questionsToAdd.map((q) => q.id);
          const response = await ExamService.addQuestions(examId, questionIds);

          if (response.success) {
            const examResponse = await ExamService.getExamById(examId);
            if (examResponse.success && examResponse.data) {
              const cleanExam = {
                ...examResponse.data,
                examDescription: examResponse.data.examDescription || "",
                questions: examResponse.data.questions || [],
              };

              // Local state'i güncelle
              setAssignedQuestions(cleanExam.questions || []);

              // Parent component'e güncel veriyi gönder
              if (onQuestionsChange) {
                onQuestionsChange(cleanExam.questions || []);
              }

              showToast(
                `${questionsToAdd.length} soru başarıyla eklendi!`,
                "success",
              );
            }
          } else {
            showToast("Sorular eklenirken hata oluştu!", "error");
          }
        } catch (error) {
          console.error("Add questions error:", error);
        }
      } else {
        const updatedQuestions = [...assignedQuestions, ...questionsToAdd];
        setAssignedQuestions(updatedQuestions);

        if (onQuestionsChange) {
          onQuestionsChange(updatedQuestions);
        }

        showToast(`${questionsToAdd.length} soru eklendi!`, "success");
      }
    }

    setShowQuestionPool(false);
    setSelectedQuestions([]);
    // Reset filters
    setSelectedGroup("");
    setSelectedDifficulty("");
    setSelectedType("");
    setSelectedTags([]);
  };

  const handleRemoveQuestion = async (questionId: number) => {
    if (!examId) {
      const updatedQuestions = assignedQuestions.filter(
        (q) => q.id !== questionId,
      );
      setAssignedQuestions(updatedQuestions);

      if (onQuestionsChange) {
        onQuestionsChange(updatedQuestions);
      }
      return;
    }

    try {
      const response = await ExamService.deleteQuestionLink(examId, questionId);

      if (response.success) {
        const examResponse = await ExamService.getExamById(examId);
        if (examResponse.success && examResponse.data) {
          const cleanExam = {
            ...examResponse.data,
            examDescription: examResponse.data.examDescription || "",
            questions: examResponse.data.questions || [],
          };

          setAssignedQuestions(cleanExam.questions || []);

          if (onQuestionsChange) {
            onQuestionsChange(cleanExam.questions || []);
          }

          showToast("Soru başarıyla kaldırıldı!", "success");
        }
      } else {
        showToast("Soru kaldırılırken hata oluştu!", "error");
      }
    } catch (error) {
      console.error("Delete question link error:", error);
    }
  };

  const getTypeColor = (type: string) => {
    if (!type) {
      return "text-gray-600 bg-gray-100";
    }

    switch (type.toLowerCase()) {
      case "çoktan seçmeli":
      case "multiple-choice":
        return "text-blue-600 bg-blue-100";
      case "doğru/yanlış":
      case "true-false":
        return "text-purple-600 bg-purple-100";
      case "açık uçlu":
      case "open-ended":
        return "text-orange-600 bg-orange-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    if (!difficulty) {
      return "text-gray-600 bg-gray-100";
    }

    switch (difficulty.toLowerCase()) {
      case "kolay":
      case "easy":
        return "text-green-600 bg-green-100";
      case "orta":
      case "medium":
        return "text-yellow-600 bg-yellow-100";
      case "zor":
      case "hard":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getGroupColor = (group: string) => {
    if (!group) {
      return "text-gray-600 bg-gray-100";
    }

    const colors = [
      "text-indigo-600 bg-indigo-100",
      "text-pink-600 bg-pink-100",
      "text-teal-600 bg-teal-100",
      "text-cyan-600 bg-cyan-100",
      "text-amber-600 bg-amber-100",
    ];
    const index = group.length % colors.length;
    return colors[index];
  };

  const getTagColor = (tag: string) => {
    if (!tag) {
      return "text-gray-600 bg-gray-100";
    }

    const colors = [
      "text-emerald-600 bg-emerald-100",
      "text-violet-600 bg-violet-100",
      "text-rose-600 bg-rose-100",
      "text-sky-600 bg-sky-100",
      "text-orange-600 bg-orange-100",
    ];
    const index = tag.length % colors.length;
    return colors[index];
  };

  const getPointsStatusColor = () => {
    if (isOverLimit) return "text-red-600 bg-red-100";
    if (isAtLimit) return "text-green-600 bg-green-100";
    if (totalPoints >= 80) return "text-yellow-600 bg-yellow-100";
    return "text-blue-600 bg-blue-100";
  };

  const filteredQuestions = getFilteredQuestions();

  return (
    <div>
      <div className="flex justify-between items-center mb-4 border-b border-gray-200">
        <div className="flex flex-col">
          <h3 className="text-lg font-semibold text-blue-900 mb-1">
            Atanmış Sorular ({assignedQuestions.length})
          </h3>
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium ${getPointsStatusColor()} mb-2`}
          >
            {totalPoints}/{maxPoints} Puan
            {remainingPoints > 0 && ` (${remainingPoints} puan kaldı)`}
          </div>
        </div>
        {mode === "edit" && (
          <Button
            variant="primary"
            onClick={handleAddQuestions}
            className={`text-sm rounded-3xl mb-2 flex items-center gap-2 ${
              isAtLimit ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={isAtLimit}
          >
            <Plus size={16} />
            Soru Ekle
          </Button>
        )}
      </div>

      {/* Enhanced Progress Bar */}
      <div className="mb-4">
        <div className="w-full bg-gray-200 rounded-full h-3 relative">
          <div
            className={`h-3 rounded-full transition-all duration-300 ${
              isOverLimit
                ? "bg-red-500"
                : isAtLimit
                  ? "bg-green-500"
                  : totalPoints >= 80
                    ? "bg-yellow-500"
                    : "bg-blue-500"
            }`}
            style={{
              width: `${Math.min((totalPoints / maxPoints) * 100, 100)}%`,
            }}
          ></div>
          <div className="absolute top-0 right-0 w-1 h-3 bg-gray-600 rounded-r-full"></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>0</span>
          <span>50</span>
          <span className="font-bold text-gray-700">100</span>
        </div>
        {!isAtLimit && (
          <div className="text-center mt-2">
            <span
              className={`text-sm font-medium px-3 py-1 rounded-full ${
                isOverLimit
                  ? "bg-red-100 text-red-700"
                  : isUnderLimit
                    ? "bg-orange-100 text-orange-700"
                    : ""
              }`}
            >
              {isOverLimit
                ? "Limit aşıldı!"
                : isUnderLimit
                  ? `${remainingPoints} puan daha gerekli`
                  : ""}
            </span>
          </div>
        )}
      </div>

      {assignedQuestions.length === 0 ? (
        <div className="text-gray-500 text-center py-6">
          {mode === "edit"
            ? "Henüz soru eklenmemiş. Soru eklemek için 'Soru Ekle' butonuna tıklayın."
            : "Atanmış soru yok."}
        </div>
      ) : (
        <div className="space-y-3">
          {assignedQuestions.map((question, index) => (
            <div
              key={question.id}
              className="border border-gray-200 rounded-lg p-3 bg-gray-50"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-gray-700">
                    Soru {index + 1}:
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(
                      question.difficulty || "Belirtilmemiş",
                    )}`}
                  >
                    {question.difficulty || "Belirtilmemiş"}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(
                      question.questionType || question.type || "Belirtilmemiş",
                    )}`}
                  >
                    {question.questionType || question.type || "Belirtilmemiş"}
                  </span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getGroupColor(
                      question.questionGroupName ||
                        question.questionGroup ||
                        question.category ||
                        "Belirtilmemiş",
                    )}`}
                  >
                    {question.questionGroupName ||
                      question.questionGroup ||
                      question.category ||
                      "Belirtilmemiş"}
                  </span>
                  {/* Label'ları etiket olarak göster - Backend'den gelen labelNames'i kullan */}
                  {question.labelNames &&
                    question.labelNames.length > 0 &&
                    question.labelNames.map((label, labelIndex) => (
                      <span
                        key={labelIndex}
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getTagColor(
                          label,
                        )}`}
                      >
                        #{label}
                      </span>
                    ))}
                  {/* Eski label alanını da destekle */}
                  {question.label && (
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getTagColor(
                        question.label,
                      )}`}
                    >
                      #{question.label}
                    </span>
                  )}
                  {/* Etiketleri güvenli göster */}
                  {question.tags &&
                    question.tags
                      .filter((tag) => tag)
                      .map((tag, tagIndex) => (
                        <span
                          key={tagIndex}
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getTagColor(
                            tag,
                          )}`}
                        >
                          #{tag}
                        </span>
                      ))}
                  <span className="px-2 py-1 bg-gray-200 text-gray-700 rounded-full text-xs font-medium">
                    {question.questionPoint || question.points || 0} puan
                  </span>
                </div>
                {mode === "edit" && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleRemoveQuestion(question.id)}
                    className="text-xs flex items-center gap-1"
                  >
                    <Trash2 size={14} />
                  </Button>
                )}
              </div>

              <div className="font-medium text-gray-800 mb-1">
                {question.questionText ||
                  question.text ||
                  "Soru metni bulunamadı"}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SlideOverPanel for Question Pool */}
      <SlideOverPanel
        open={showQuestionPool}
        onClose={() => setShowQuestionPool(false)}
        title="Soru Havuzundan Seç"
      >
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Kalan puan:{" "}
            <span className="font-medium text-blue-600">
              {Math.max(0, remainingPointsWithSelection)} puan
            </span>
          </p>
        </div>

        {/* Puan ilerleme çubuğu (ana sayfadakiyle aynı) */}
        <div className="mb-4">
          <div className="w-full bg-gray-200 rounded-full h-3 relative">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${
                isOverLimitWithSelection
                  ? "bg-red-500"
                  : isAtLimitWithSelection
                    ? "bg-green-500"
                    : totalPointsWithSelection >= 80
                      ? "bg-yellow-500"
                      : "bg-blue-500"
              }`}
              style={{
                width: `${Math.min(
                  (totalPointsWithSelection / maxPoints) * 100,
                  100,
                )}%`,
              }}
            ></div>
            <div className="absolute top-0 right-0 w-1 h-3 bg-gray-600 rounded-r-full"></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0</span>
            <span>50</span>
            <span className="font-bold text-gray-700">100</span>
          </div>
          {!isAtLimitWithSelection && (
            <div className="text-center mt-2">
              <span
                className={`text-sm font-medium px-3 py-1 rounded-full ${
                  isOverLimitWithSelection
                    ? "bg-red-100 text-red-700"
                    : isUnderLimitWithSelection
                      ? "bg-orange-100 text-orange-700"
                      : ""
                }`}
              >
                {isOverLimitWithSelection
                  ? "Limit aşıldı!"
                  : isUnderLimitWithSelection
                    ? `${Math.max(
                        0,
                        remainingPointsWithSelection,
                      )} puan daha gerekli`
                    : ""}
              </span>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="space-y-4 mb-4 p-4 bg-gray-50 rounded-lg">
          {/* İlk satır: Soru Grubu, Zorluk, Soru Türü */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Soru Grubu
              </label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Tümü</option>
                {getUniqueGroups().map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Zorluk
              </label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Tümü</option>
                {getUniqueDifficulties().map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Soru Türü
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Tümü</option>
                {getUniqueTypes().map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* İkinci satır: Soru Etiketleri */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Soru Etiketleri
              </label>
              <div className="relative tag-dropdown-container">
                <div
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 cursor-pointer bg-white min-h-[40px] flex items-center justify-between"
                  onClick={() => setShowTagDropdown(!showTagDropdown)}
                >
                  <div className="flex-1">
                    {selectedTags.length === 0 ? (
                      <span className="text-gray-500">Etiket seçin...</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {selectedTags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            #{tag}
                          </span>
                        ))}
                        {selectedTags.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{selectedTags.length - 3} daha
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      showTagDropdown ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>

                {showTagDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                    {getUniqueTags().length === 0 ? (
                      <div className="p-3 text-gray-500 text-sm">
                        Etiket bulunamadı
                      </div>
                    ) : (
                      <div className="p-2">
                        {getUniqueTags().map((tag) => (
                          <label
                            key={tag}
                            className="flex items-center p-2 hover:bg-gray-50 cursor-pointer rounded"
                          >
                            <input
                              type="checkbox"
                              checked={selectedTags.includes(tag)}
                              onChange={() => handleTagSelection(tag)}
                              className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <span className="text-sm">#{tag}</span>
                          </label>
                        ))}

                        {selectedTags.length > 0 && (
                          <div className="border-t pt-2 mt-2">
                            <button
                              type="button"
                              onClick={() => setSelectedTags([])}
                              className="w-full text-left p-2 text-xs text-red-600 hover:bg-red-50 rounded"
                            >
                              Tüm seçimleri temizle
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Seçili etiketlerin detaylı gösterimi */}
              {selectedTags.length > 0 && (
                <div className="mt-2">
                  <div className="text-xs text-gray-600 mb-1">
                    Seçili etiketler ({selectedTags.length}):
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {selectedTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedTags((prev) =>
                              prev.filter((t) => t !== tag),
                            )
                          }
                          className="ml-1 text-blue-600 hover:text-blue-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mb-3 text-sm text-gray-600">
          {filteredQuestions.length} soru bulundu
          {availableQuestions.length > filteredQuestions.length && (
            <span className="text-orange-600">
              {" "}
              ({availableQuestions.length - filteredQuestions.length} soru puan
              limiti nedeniyle gizlendi)
            </span>
          )}
        </div>

        <div className="overflow-y-auto max-h-96 border border-gray-200 rounded">
          {loading ? (
            <div className="text-center py-8">Sorular yükleniyor...</div>
          ) : filteredQuestions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {availableQuestions.length > 0
                ? "Puan limiti nedeniyle eklenebilecek soru bulunamadı."
                : "Seçilen filtrelere uygun soru bulunamadı."}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredQuestions.map((question) => (
                <div
                  key={question.id}
                  className={`border p-3 rounded cursor-pointer transition-colors ${
                    selectedQuestions.includes(question.id)
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <input
                      type="checkbox"
                      checked={selectedQuestions.includes(question.id)}
                      onChange={() => handleSelectQuestion(question.id)}
                      className="mr-2"
                    />
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(
                        question.difficulty || "Belirtilmemiş",
                      )}`}
                    >
                      {question.difficulty || "Belirtilmemiş"}
                    </span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(
                        question.questionType ||
                          question.type ||
                          "Belirtilmemiş",
                      )}`}
                    >
                      {question.questionType ||
                        question.type ||
                        "Belirtilmemiş"}
                    </span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getGroupColor(
                        question.questionGroupName ||
                          question.questionGroup ||
                          question.category ||
                          "Belirtilmemiş",
                      )}`}
                    >
                      {question.questionGroupName ||
                        question.questionGroup ||
                        question.category ||
                        "Belirtilmemiş"}
                    </span>
                    {/* Label'ları etiket olarak göster - Backend'den gelen labelNames'i kullan */}
                    {question.labelNames &&
                      question.labelNames.length > 0 &&
                      question.labelNames.map((label, labelIndex) => (
                        <span
                          key={labelIndex}
                          className={`px-2 py-1 rounded text-xs font-medium ${getTagColor(
                            label,
                          )}`}
                        >
                          #{label}
                        </span>
                      ))}
                    {/* Eski label alanını da destekle */}
                    {question.label && (
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${getTagColor(
                          question.label,
                        )}`}
                      >
                        #{question.label}
                      </span>
                    )}
                    {/* Etiketleri güvenli göster */}
                    {question.tags &&
                      question.tags
                        .filter((tag) => tag)
                        .map((tag, tagIndex) => (
                          <span
                            key={tagIndex}
                            className={`px-2 py-1 rounded text-xs font-medium ${getTagColor(
                              tag,
                            )}`}
                          >
                            #{tag}
                          </span>
                        ))}
                    <span className="px-2 py-1 bg-gray-200 text-gray-700 rounded text-xs font-medium">
                      {question.questionPoint || question.points || 0} puan
                    </span>
                  </div>
                  <div className="text-sm font-medium text-gray-800">
                    {question.questionText ||
                      question.text ||
                      "Soru metni bulunamadı"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom buttons */}
        <div className="flex justify-end gap-2 mt-4">
          <Button
            variant="secondary"
            onClick={() => setShowQuestionPool(false)}
          >
            İptal
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirmSelection}
            disabled={selectedQuestions.length === 0}
          >
            {selectedQuestions.length > 0
              ? `${selectedQuestions.length} Soru Ekle`
              : "Soru Ekle"}
          </Button>
        </div>
      </SlideOverPanel>
    </div>
  );
};

export default AssignedQuestionsSection;
