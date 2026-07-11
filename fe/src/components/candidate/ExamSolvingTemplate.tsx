"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/buttons/Button";
import QuestionEditor from "@/components/exam/QuestionEditor";
import CrudHeaders from "@/components/crud/CrudHeaders";
import ExamService from "@/services/base/ExamService";
import CandidateService from "@/services/base/CandidateService";
import { useToast } from "@/components/ui/toast/Toast";
import { ExamTimer } from "./ExamTimer";
import { QuestionNavigation } from "./QuestionNavigation";
import { ErrorState, LoadingState } from "@/components/ui/StateComponents";
import { formatErrorMessage } from "@/utils/apiErrorHandler";
import Modal from "@/components/modal/Modal";
import { AuthError } from "@/types/ApiErrors";
import { logout } from "@/services/Auth";

const getExamTypeLabel = (type?: string) => {
  const typeMap: Record<string, string> = {
    TECHNICAL: "Teknik Test",
    PERSONALITY: "Kişilik Testi",
    ENGLISH: "İngilizce Testi",
  };
  return type ? typeMap[type] || type : "";
};

export default function ExamSolvingTemplate() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const examId = params.id as string;

  const [exam, setExam] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [savedQuestions, setSavedQuestions] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showConfirmFinish, setShowConfirmFinish] = useState(false);
  const [showIncompleteWarning, setShowIncompleteWarning] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [isOnline, setIsOnline] = useState(
    typeof window !== "undefined" ? navigator.onLine : true,
  );
  const [pendingSaves, setPendingSaves] = useState<
    Array<{ questionId: number; answer: string }>
  >([]);
  const [examStartedAt, setExamStartedAt] = useState<string | undefined>();
  const hasShownSavedAnswersToast = useRef(false);

  const fetchExam = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError("");

      const candidateId = Number(localStorage.getItem("userId"));
      if (!candidateId) {
        setFetchError("Kullanıcı bilgisi bulunamadı");
        return;
      }

      // Sınav bilgilerini ve durumunu paralel olarak getir
      const [examResponse, stateResponse] = await Promise.all([
        ExamService.getExamById(examId),
        ExamService.getExamState(examId, candidateId),
      ]);

      if (examResponse) {
        const data = examResponse.data as any;
        const transformed = {
          ...data,
          assignedQuestions: (data.questions || [])
            .filter(
              (q: any) =>
                q.questionType === "MULTIPLE_CHOICE" ||
                q.questionType === "Çoktan Seçmeli",
            )
            .map((q: any) => ({
              ...q,
              options:
                q.answers?.map((a: any) => ({
                  id: a.id,
                  text: a.answerText,
                })) || [],
            })),
        };
        setExam(transformed);

        // Sınav durumunu işle
        if (stateResponse && stateResponse.success) {
          const state = stateResponse.data;
          setExamStartedAt(state.startedAt);

          // Kaydedilmiş cevapları yükle
          if (
            state.savedAnswers &&
            Object.keys(state.savedAnswers).length > 0
          ) {
            const loadedAnswers: Record<string, string> = {};
            const savedQuestionsSet = new Set<number>();

            Object.entries(state.savedAnswers).forEach(
              ([questionId, answerId]) => {
                loadedAnswers[questionId] = String(answerId);
                savedQuestionsSet.add(Number(questionId));
              },
            );

            setAnswers(loadedAnswers);
            setSavedQuestions(savedQuestionsSet);

            if (!hasShownSavedAnswersToast.current) {
              hasShownSavedAnswersToast.current = true;
              showToast(
                `${savedQuestionsSet.size} kaydedilmiş cevap yüklendi`,
                "success",
              );
            }
          }
        }

        const stored = localStorage.getItem(`exam_${examId}_pending`);
        if (stored) {
          try {
            const pending = JSON.parse(stored);
            setPendingSaves(pending);
            if (pending.length > 0) {
              showToast(
                `${pending.length} kaydedilmemiş cevap bulundu`,
                "info",
              );
            }
          } catch (e) {
            console.error("Failed to parse pending saves:", e);
          }
        }
      } else {
        setFetchError("Sınav yüklenemedi");
      }
    } catch (error) {
      console.error(error);
      if (error instanceof AuthError) {
        logout(router);
        return;
      }
      setFetchError(formatErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [examId, showToast]);

  useEffect(() => {
    fetchExam();
  }, [fetchExam]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast("İnternet bağlantısı tekrar kuruldu", "success");
    };

    const handleOffline = () => {
      setIsOnline(false);
      showToast(
        "İnternet bağlantısı kesildi! Cevaplarınız yerel olarak saklanacak.",
      );
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [showToast]);

  const retryInProgressRef = useRef(false);

  useEffect(() => {
    if (isOnline && pendingSaves.length > 0 && !retryInProgressRef.current) {
      const timer = setTimeout(() => {
        showToast(
          `${pendingSaves.length} kaydedilmeyi bekleyen cevap bulundu, gönderiliyor...`,
          "info",
        );
        retryPendingSaves();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, pendingSaves.length]);

  const retryPendingSaves = async () => {
    if (!isOnline || pendingSaves.length === 0 || retryInProgressRef.current)
      return;

    retryInProgressRef.current = true;
    const candidateId = Number(localStorage.getItem("userId"));
    const failedSaves: Array<{ questionId: number; answer: string }> = [];

    for (const save of pendingSaves) {
      try {
        const res = await CandidateService.submitCandidateAnswers(
          candidateId,
          Number(examId),
          [
            {
              questionId: save.questionId,
              selectedOptions: [Number(save.answer)],
            },
          ],
          false,
        );

        if (res.success) {
          setSavedQuestions((prev) => new Set(prev).add(save.questionId));
        } else {
          failedSaves.push(save);
        }
      } catch (err) {
        if (err instanceof AuthError) {
          logout(router);
          return;
        }
        failedSaves.push(save);
      }
    }

    setPendingSaves(failedSaves);

    if (failedSaves.length === 0) {
      showToast("Tüm bekleyen cevaplar başarıyla kaydedildi!", "success");
      localStorage.removeItem(`exam_${examId}_pending`);
    } else {
      showToast(
        `${pendingSaves.length - failedSaves.length} cevap kaydedildi, ${failedSaves.length} başarısız`,
      );
      localStorage.setItem(
        `exam_${examId}_pending`,
        JSON.stringify(failedSaves),
      );
    }

    retryInProgressRef.current = false;
  };

  const handleSaveCurrent = async () => {
    const question = exam.assignedQuestions[currentPage - 1];
    const answer = answers[question.id.toString()];

    if (!answer) {
      showToast("Lütfen bir seçenek işaretleyin!", "error");
      return;
    }

    const isCurrentlyOnline = navigator.onLine && isOnline;
    if (!isCurrentlyOnline) {
      console.log("Offline detected, saving locally");
      setPendingSaves((prev) => {
        const updated = [
          ...prev.filter((p) => p.questionId !== question.id),
          { questionId: question.id, answer },
        ];
        localStorage.setItem(`exam_${examId}_pending`, JSON.stringify(updated));
        return updated;
      });
      showToast(
        "İnternet bağlantısı yok! Cevap yerel olarak kaydedildi ve internet geldiğinde gönderilecek.",
      );
      return;
    }

    try {
      const candidateId = Number(localStorage.getItem("userId"));

      if (!candidateId) {
        showToast(
          "Kullanıcı bilgisi bulunamadı. Lütfen tekrar giriş yapın.",
          "error",
        );
        setTimeout(() => router.push("/login"), 2000);
        return;
      }

      console.log("Attempting to save answer online...");
      const res = await CandidateService.submitCandidateAnswers(
        candidateId,
        Number(examId),
        [{ questionId: question.id, selectedOptions: [Number(answer)] }],
        false,
      );

      if (res.success) {
        setSavedQuestions((prev) => new Set(prev).add(question.id));
        showToast("Soru kaydedildi!", "success");

        setPendingSaves((prev) =>
          prev.filter((p) => p.questionId !== question.id),
        );
      } else {
        showToast("Hata: " + res.message, "error");
      }
    } catch (err: any) {
      console.error("Save error details:", err);

      if (err instanceof AuthError) {
        showToast(
          "Oturum süreniz dolmuş olabilir. Lütfen tekrar giriş yapın.",
          "error",
        );
        logout(router);
        return;
      }

      const isNetworkError =
        err.message?.includes("Failed to fetch") ||
        err.message?.includes("Network") ||
        err.message?.includes("fetch") ||
        err.message?.includes("Cannot") ||
        err?.name === "TypeError";

      if (isNetworkError) {
        console.log("Network error detected, switching to offline mode");
        setIsOnline(false);
        setPendingSaves((prev) => {
          const updated = [
            ...prev.filter((p) => p.questionId !== question.id),
            { questionId: question.id, answer },
          ];
          localStorage.setItem(
            `exam_${examId}_pending`,
            JSON.stringify(updated),
          );
          return updated;
        });
        showToast(
          "Bağlantı hatası! Cevap yerel olarak kaydedildi. Lütfen internet bağlantınızı kontrol edin.",
        );
      } else if (
        err.message?.includes("aday") ||
        err.message?.includes("401") ||
        err.message?.includes("unauthorized")
      ) {
        showToast(
          "Oturum süreniz dolmuş olabilir. Lütfen tekrar giriş yapın.",
          "error",
        );
        setTimeout(() => router.push("/login"), 2000);
      } else {
        showToast(
          "Kaydetme hatası: " + (err.message || "Bilinmeyen hata"),
          "error",
        );
      }
    }
  };

  const handlePageChange = (newPage: number) => {
    const question = exam.assignedQuestions[currentPage - 1];
    const answer = answers[question.id.toString()];

    if (!savedQuestions.has(question.id) && answer) {
      showToast("Lütfen soruyu kaydetmeden başka soruya geçmeyiniz!", "error");
      return;
    }

    setCurrentPage(newPage);
  };

  const handleFinish = async () => {
    if (pendingSaves.length > 0) {
      showToast(
        `${pendingSaves.length} bekleyen kayıt var! Lütfen internet bağlantınızı kontrol edin ve bekleyen kayıtlar gönderilene kadar bekleyin.`,
        "error",
      );
      return;
    }

    if (savedQuestions.size < exam.assignedQuestions.length) {
      setShowIncompleteWarning(true);
      return;
    }
    setShowConfirmFinish(true);
  };

  const confirmFinish = useCallback(async () => {
    const isCurrentlyOnline = navigator.onLine && isOnline;
    if (!isCurrentlyOnline) {
      showToast(
        "İnternet bağlantısı yok! Sınavı bitirmek için bağlantı gereklidir.",
        "error",
      );
      setShowConfirmFinish(false);
      return;
    }

    try {
      const candidateId = Number(localStorage.getItem("userId"));

      if (!candidateId) {
        showToast(
          "Kullanıcı bilgisi bulunamadı. Lütfen tekrar giriş yapın.",
          "error",
        );
        setTimeout(() => router.push("/login"), 2000);
        return;
      }

      console.log("Marking exam as completed...");
      const res = await ExamService.markExamAsCompleted(
        candidateId,
        Number(examId),
      );
      if (res.success) {
        localStorage.removeItem(`exam_${examId}_pending`);
        showToast("Sınav başarıyla tamamlandı!", "success");
        setTimeout(() => {
          router.push("/candidate/exams");
        }, 500);
      } else {
        showToast(
          "Sınav tamamlanamadı: " + (res.message || "Bilinmeyen hata"),
          "error",
        );
      }
    } catch (err: any) {
      console.error("Finish error details:", err);

      if (err instanceof AuthError) {
        showToast(
          "Oturum süreniz dolmuş olabilir. Lütfen tekrar giriş yapın.",
          "error",
        );
        logout(router);
        return;
      }

      const isNetworkError =
        err.message?.includes("Failed to fetch") ||
        err.message?.includes("Network") ||
        err.message?.includes("fetch") ||
        err?.name === "TypeError";

      if (isNetworkError) {
        showToast(
          "Bağlantı hatası! İnternet bağlantınızı kontrol edip tekrar deneyin.",
          "error",
        );
      } else if (
        err.message?.includes("aday") ||
        err.message?.includes("401") ||
        err.message?.includes("unauthorized")
      ) {
        showToast(
          "Oturum süreniz dolmuş olabilir. Lütfen tekrar giriş yapın.",
          "error",
        );
        setTimeout(() => router.push("/login"), 2000);
      } else {
        showToast(
          "Bitiş hatası: " + (err.message || "Bilinmeyen hata"),
          "error",
        );
      }
    }
  }, [examId, router, showToast, isOnline]);

  useEffect(() => {
    if (
      exam &&
      (currentPage < 1 || currentPage > exam.assignedQuestions.length)
    ) {
      setCurrentPage(1);
    }
  }, [exam]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue =
        "Sınavınız devam ediyor. Sayfadan ayrılmak istediğinize emin misiniz? Kaydedilmeyen cevaplarınız kaybolabilir.";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    window.history.pushState(null, "", window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
      showToast(
        "Sınav anında geri gidemezsiniz. Lütfen sınavı bitir butonunu kullanın.",
        "info",
      );
    };
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [showToast]);

  if (loading && !exam) {
    return <LoadingState message="Sınav yükleniyor..." />;
  }

  if (fetchError && !exam) {
    return (
      <ErrorState
        error={fetchError}
        onRetry={() => {
          setFetchError("");
          fetchExam();
        }}
      />
    );
  }

  if (!exam) {
    return <LoadingState message="Sınav hazırlanıyor..." />;
  }

  const currentQuestion = exam.assignedQuestions[currentPage - 1];
  const totalQuestions = exam.assignedQuestions.length;

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-start bg-gray-50">
      {/* Header */}
      <div className="w-full border-b border-gray-200 bg-white shadow-sm">
        <div className="flex w-full items-center justify-between gap-4 px-6 py-4">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{exam.name}</h1>
              {/* Connection Status Indicator */}
              {!isOnline && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full border border-red-200">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                  Çevrimdışı
                </span>
              )}
              {pendingSaves.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full border border-yellow-200">
                  <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                  {pendingSaves.length} bekleyen kayıt
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {exam.examDescription || exam.description || ""}
            </p>
            <div className="text-xs text-gray-500 mt-2 space-x-4">
              <span>Süre: {exam.duration} dakika</span>
              <span>•</span>
              <span>Toplam: {totalQuestions} soru</span>
              <span>•</span>
              <span>Tür: {getExamTypeLabel(exam.type)}</span>
            </div>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <ExamTimer
                durationInMinutes={exam.duration || 60}
                onTimeUp={confirmFinish}
                startedAt={examStartedAt}
              />
            </div>
            <Button
              variant="primary"
              onClick={handleFinish}
              className="shadow-md hover:shadow-lg transition-all"
            >
              Sınavı Bitir
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          {/* Question Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            {/* Question Header */}
            <div className="mb-6 pb-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full inline-block">
                  Soru {currentPage} / {totalQuestions}
                </span>
                <span className="text-sm font-medium text-gray-500">
                  {currentQuestion.questionPoint || currentQuestion.points} Puan
                </span>
              </div>
            </div>

            {/* Question Content */}
            <div className="mb-8">
              <QuestionEditor
                question={currentQuestion}
                value={answers[currentQuestion.id.toString()] || ""}
                onAnswerChange={(id, val) =>
                  setAnswers((prev) => ({ ...prev, [id]: val }))
                }
                editable={false}
                solving
              />
            </div>

            {/* Navigation Controls */}
            <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-between gap-4 flex-wrap">
              <Button
                variant="secondary"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                ← Önceki Soru
              </Button>

              {/* Question Navigation Grid - shown on larger screens */}
              <div className="hidden md:flex flex-wrap justify-center gap-2">
                {Array.from({ length: totalQuestions }, (_, i) => i + 1).map(
                  (pageNum) => {
                    const questionForPage = exam.assignedQuestions[pageNum - 1];
                    const isSaved = savedQuestions.has(questionForPage.id);
                    const isAnswered = answers[questionForPage.id.toString()];

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`relative h-8 w-8 rounded-lg border text-sm font-medium transition-colors ${
                          pageNum === currentPage
                            ? "border-blue-600 bg-blue-600 text-white"
                            : isSaved
                              ? "border-green-500 bg-green-500 text-white hover:bg-green-600"
                              : isAnswered
                                ? "border-yellow-400 bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                        title={`Soru ${pageNum} ${
                          isSaved
                            ? "(Kaydedildi)"
                            : isAnswered
                              ? "(Cevaplanmış)"
                              : "(Cevaplanmamış)"
                        }`}
                      >
                        {pageNum}
                        {isSaved && (
                          <span className="absolute -top-1 -right-1 bg-white text-green-600 rounded-full text-xs w-5 h-5 flex items-center justify-center border-2 border-green-500 shadow-sm font-bold">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  },
                )}
              </div>

              <div className="flex gap-3">
                <Button variant="save" onClick={handleSaveCurrent}>
                  Kaydet
                </Button>
                <Button
                  variant="primary"
                  disabled={currentPage === totalQuestions}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  Sonraki Soru →
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={showIncompleteWarning}
        onClose={() => setShowIncompleteWarning(false)}
        className="max-w-sm"
        hideClose={true}
      >
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
            <svg
              className="h-6 w-6 text-yellow-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>

          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Tüm Soruları Kaydetmediniz
          </h3>

          <p className="text-sm text-gray-600 mb-6">
            {savedQuestions.size} / {exam.assignedQuestions.length} soruyu
            kaydetmişsiniz. Yine de sınavı bitirmek istiyor musunuz?
          </p>

          <div className="flex gap-3 justify-center">
            <Button
              variant="secondary"
              onClick={() => setShowIncompleteWarning(false)}
            >
              Geri Dön
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setShowIncompleteWarning(false);
                setShowConfirmFinish(true);
              }}
            >
              Yine de Bitir
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={showConfirmFinish}
        onClose={() => setShowConfirmFinish(false)}
        className="max-w-sm"
        hideClose={true}
      >
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
            <svg
              className="h-6 w-6 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>

          <p className="text-sm text-gray-800 mb-6">
            Sınavı bitirmek istediğinize emin misiniz?
            <br />
            <span className="font-semibold text-red-600">
              Bu işlem geri alınamaz.
            </span>
          </p>

          <div className="flex gap-3 justify-center">
            <Button
              variant="secondary"
              onClick={() => setShowConfirmFinish(false)}
            >
              Vazgeç
            </Button>
            <Button variant="danger" onClick={confirmFinish}>
              Bitir
            </Button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
