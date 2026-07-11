"use client";
import React, { useEffect, useState } from "react";
import SlideOverPanel from "@/components/ui/popups/SlideOverPanel";
import { Button } from "@/components/ui/buttons/Button";
import CandidateService from "@/services/base/CandidateService";
import ExamService, {
  type Exam,
  checkExamAssignControl,
} from "@/services/base/ExamService";
import { useToast } from "@/components/ui/toast/Toast";
import Pagination from "@/components/ui/Pagination";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

const getExamTypeLabel = (type?: string) => {
  const typeMap: Record<string, string> = {
    TECHNICAL: "Teknik Test",
    PERSONALITY: "Kişilik Testi",
    ENGLISH: "İngilizce Testi",
  };
  return type ? typeMap[type] || type : "";
};

interface CandidateExam {
  id: number;
  name: string;
  date: string;
  description?: string;
  type?: string;
  duration?: number;
  passingScore?: number;
  assignmentId?: number;
  candidateId?: string;
  candidateName?: string;
  startedAt?: string;
  isCompleted?: boolean;
  score?: number | null;
}

export default function CandidateExamsTab({
  candidateId,
}: {
  candidateId: string;
}) {
  const [exams, setExams] = useState<CandidateExam[]>([]);
  const [allExams, setAllExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [loadingAllExams, setLoadingAllExams] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const { showToast } = useToast();
  const [viewingExam, setViewingExam] = useState<CandidateExam | null>(null);
  const [examResults, setExamResults] = useState<any>(null);
  const [loadingResults, setLoadingResults] = useState(false);

  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [examNameFilter, setExamNameFilter] = useState("");

  useEffect(() => {
    const fetchCandidateExams = async () => {
      try {
        setLoading(true);
        const res = await CandidateService.getExams(
          candidateId,
          { page: currentPage, size: pageSize },
          { examName: examNameFilter },
        );

        if (res.success && res.data) {
          let examData: any = res.data;

          if (examData.content) {
            setTotalElements(examData.totalElements);
            setTotalPages(examData.totalPages);
            examData = examData.content;
          }

          const normalizedExams =
            Array.isArray(examData) && examData.length > 0
              ? examData.map((exam: any) => ({
                  id: exam.examId ?? exam.id,
                  name:
                    exam.examName || exam.name || exam.title || "İsimsiz Sınav",
                  date:
                    exam.dueDate ||
                    exam.date ||
                    exam.startDate ||
                    exam.created_at ||
                    new Date().toISOString(),
                  description: exam.examDescription || exam.description,
                  type: exam.examType || exam.type || "Genel",
                  duration: exam.duration,
                  passingScore: exam.passingScore,
                  assignmentId: exam.id,
                  candidateId: exam.candidateId,
                  candidateName: exam.candidateName,
                  startedAt: exam.startedAt,
                  isCompleted: exam.isCompleted,
                  score: exam.score,
                }))
              : [];

          const examsWithScores = await fetchExamScores(normalizedExams);
          setExams(examsWithScores);
        } else {
          setExams([]);
        }
      } catch (err) {
        console.error("Sınavlar alınamadı:", err);
        setExams([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateExams();
  }, [candidateId, currentPage, pageSize, examNameFilter]);

  const loadAllExams = async () => {
    try {
      setLoadingAllExams(true);
      const response = await ExamService.getAllExams();

      if (response.success && Array.isArray(response.data)) {
        setAllExams(response.data);
      } else {
        setAllExams([]);
      }
    } catch (err) {
      console.error("Tüm sınavlar alınamadı:", err);
      setAllExams([]);
    } finally {
      setLoadingAllExams(false);
    }
  };

  const handleOpenAssignModal = () => {
    setAssignModalOpen(true);
    loadAllExams();
  };

  const handleAssign = async () => {
    if (!selectedExamId) return;

    try {
      setAssigning(true);

      const selectedExam = allExams.find(
        (exam) => exam.id === parseInt(selectedExamId),
      );
      if (!selectedExam) {
        showToast("Seçilen sınav bulunamadı!", "error");
        return;
      }

      // Sınav atama kontrolü
      const canAssign = await checkExamAssignControl(selectedExamId);
      console.log("Exam assign control result:", canAssign);

      if (!canAssign) {
        showToast(
          "Bu sınav adaya atanamaz! Sınava soru atanmamış veya sınav hazır değil.",
          "error",
        );
        setAssigning(false);
        return;
      }

      const result = await CandidateService.assignExamIfValid(
        candidateId,
        selectedExamId,
      );

      console.log("Assign exam result:", result);

      if (result.success) {
        const newExam: CandidateExam = {
          id: selectedExam.id,
          name: selectedExam.name || selectedExam.title || "İsimsiz Sınav",
          date: selectedExam.startDate || new Date().toISOString(),
          description: selectedExam.examDescription,
          type: selectedExam.type,
          duration: selectedExam.duration,
          passingScore: selectedExam.passingScore,
          assignmentId: undefined,
          candidateId: candidateId,
          startedAt: undefined,
          isCompleted: false,
          score: null,
        };

        setExams((prev) => {
          const exists = prev.some((exam) => exam.id === newExam.id);
          if (!exists) {
            return [...prev, newExam];
          }
          return prev;
        });

        // Arka planda yenile
        setTimeout(async () => {
          try {
            const examRes = await CandidateService.getExams(candidateId);

            if (examRes.success && examRes.data) {
              let updatedExams: any = examRes.data;

              if (Array.isArray(updatedExams)) {
                // Zaten array
              } else if (
                typeof updatedExams === "object" &&
                updatedExams !== null
              ) {
                if (
                  (updatedExams as any).data &&
                  Array.isArray((updatedExams as any).data)
                ) {
                  updatedExams = (updatedExams as any).data;
                } else if (
                  (updatedExams as any).content &&
                  Array.isArray((updatedExams as any).content)
                ) {
                  updatedExams = (updatedExams as any).content;
                } else {
                  updatedExams = [updatedExams];
                }
              } else {
                updatedExams = [];
              }

              if (Array.isArray(updatedExams) && updatedExams.length > 0) {
                const normalizedExams = updatedExams.map((exam: any) => ({
                  id: exam.examId || exam.id,
                  name:
                    exam.examName || exam.name || exam.title || "İsimsiz Sınav",
                  date:
                    exam.dueDate ||
                    exam.date ||
                    exam.startDate ||
                    exam.created_at ||
                    new Date().toISOString(),
                  description: exam.examDescription || exam.description,
                  type: exam.examType || exam.type || "Genel",
                  duration: exam.duration,
                  passingScore: exam.passingScore,
                  assignmentId: exam.id,
                  candidateId: exam.candidateId,
                  candidateName: exam.candidateName,
                  isCompleted: exam.isCompleted,
                  score: exam.score,
                  startedAt: exam.startedAt,
                }));

                setExams(normalizedExams);
              }
            }
          } catch (error) {}
        }, 2000);

        setAssignModalOpen(false);
        setSelectedExamId("");
        showToast("Sınav başarıyla atandı!", "success");
      } else {
        const errorMsg = result.message || "Atama başarısız!";
        console.error("Assignment failed:", errorMsg);
        showToast(errorMsg, "error");
        setAssigning(false);
      }
    } catch (err: any) {
      console.error("Sınav atama hatası:", err);
      const errorMessage = err.message || "Sınav ataması sırasında hata!";
      showToast(errorMessage, "error");
    } finally {
      setAssigning(false);
    }
  };
  const fetchExamScores = async (examList: CandidateExam[]) => {
    console.log("fetchExamScores çağrıldı, examList:", examList);

    const updatedExams = await Promise.all(
      examList.map(async (exam) => {
        console.log(
          `Sınav ${exam.id} kontrol ediliyor, isCompleted:`,
          exam.isCompleted,
        );

        if (exam.isCompleted) {
          try {
            console.log(`Sınav ${exam.id} için puan getiriliyor...`);
            const scoreResponse = await CandidateService.getExamScore(
              exam.id,
              candidateId,
            );
            console.log(`Sınav ${exam.id} puan response:`, scoreResponse);

            if (
              scoreResponse.success &&
              scoreResponse.data !== null &&
              scoreResponse.data !== undefined
            ) {
              console.log(`Sınav ${exam.id} puan data:`, scoreResponse.data);
              return {
                ...exam,
                score: scoreResponse.data,
              };
            }
          } catch (error) {
            console.error(`Sınav ${exam.id} puanı alınamadı:`, error);
          }
        }
        return exam;
      }),
    );

    console.log("Final exams with scores:", updatedExams);
    return updatedExams;
  };

  const handleRemoveExam = async (examId: number) => {
    confirmAlert({
      title: "Silme Onayı",
      message:
        "Bu sınavı kaldırmak istediğinizden emin misiniz? Bu işlem geri alınamaz.",
      buttons: [
        {
          label: "Evet",
          onClick: async () => {
            try {
              const response = await CandidateService.removeExamAssignment(
                candidateId,
                examId,
              );

              if (response.success) {
                setExams((prev) => prev.filter((exam) => exam.id !== examId));
                showToast("Sınav başarıyla kaldırıldı", "success");
              } else {
                showToast(
                  response.message || "Sınav kaldırılırken hata oluştu",
                  "error",
                );
              }
            } catch (error) {
              console.error("Sınav kaldırma hatası:", error);
              showToast("Sınav kaldırılırken hata oluştu", "error");
            }
          },
        },
        { label: "Hayır", onClick: () => {} },
      ],
    });
  };

  const handleViewExam = async (exam: CandidateExam) => {
    try {
      setLoadingResults(true);
      setViewingExam(exam);

      const response = await CandidateService.getExamAnswers(
        exam.id.toString(),
        candidateId,
      );

      if (response.success && response.data) {
        setExamResults(response.data); // Direkt data'yı set et
        console.log(`Sınav ${exam.id} cevapları:`, response.data);
      } else {
        setExamResults(null); // ull olarak set et
        showToast("Sınav cevapları yüklenemedi", "error");
      }
    } catch (error) {
      console.error("Sınav cevapları yükleme hatası:", error);
      setExamResults(null); // null olarak set et
      showToast("Sınav cevapları yüklenirken hata oluştu", "error");
    } finally {
      setLoadingResults(false);
    }
  };
  const getAvailableExams = () => {
    return allExams.filter(
      (exam) =>
        !exams.some((assignedExam) => assignedExam.id === exam.id) &&
        (exam.totalScore === 100 || 
         (exam.questions && exam.questions.length > 0 && 
          exam.questions.reduce((sum: number, q: any) => sum + (q.questionPoint || q.points || 0), 0) === 100))
    );
  };

  if (loading) return <div className="p-4">Yükleniyor...</div>;

  return (
    <div className="bg-white rounded-xl shadow p-6 space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-lg font-semibold">
          Atanmış Sınavlar ({totalElements || exams.length})
        </h2>
        <div className="flex flex-1 w-full md:w-auto gap-2">
          <input
            type="text"
            placeholder="Sınav adı ile filtrele..."
            value={examNameFilter}
            onChange={(e) => {
              setExamNameFilter(e.target.value);
              setCurrentPage(0);
            }}
            className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Button variant="primary" size="sm" onClick={handleOpenAssignModal}>
            Sınav Ata
          </Button>
        </div>
      </div>

      {exams.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>Bu adaya henüz sınav atanmamış.</p>
          <p className="text-sm mt-2">
            Yeni sınav atamak için "Sınav Ata" butonuna tıklayın.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {exams.map((exam) => (
            <div
              key={exam.id}
              className="flex justify-between items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-medium text-lg">{exam.name}</h3>
                  {exam.type && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {getExamTypeLabel(exam.type)}
                    </span>
                  )}
                </div>

                {/* Çözüldü/Çözülmedi durumu - sınav isminin hemen altında */}
                <div className="mb-3">
                  <span
                    className={`inline-block px-2 py-1 text-xs rounded-full ${
                      exam.startedAt
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {exam.startedAt ? "Çözüldü" : "Çözülmedi"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600">
                  <p>
                    <span className="font-medium">Tarih:</span>{" "}
                    {new Date(exam.date).toLocaleDateString("tr-TR")}
                  </p>
                  {exam.duration && (
                    <p>
                      <span className="font-medium">Süre:</span> {exam.duration}{" "}
                      dakika
                    </p>
                  )}
                  {exam.passingScore && (
                    <p>
                      <span className="font-medium">Geçme Puanı:</span>{" "}
                      {exam.passingScore}
                    </p>
                  )}
                  {exam.startedAt &&
                    exam.score !== null &&
                    exam.score !== undefined && (
                      <p>
                        <span className="font-medium">Aldığı Puan:</span>
                        <span
                          className={`ml-1 font-semibold ${
                            exam.passingScore && exam.score >= exam.passingScore
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {exam.score}
                        </span>
                      </p>
                    )}
                </div>
                {exam.description && (
                  <p className="text-sm text-gray-500 mt-2">
                    {exam.description}
                  </p>
                )}
              </div>
              <div className="ml-4 flex flex-col gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleViewExam(exam)}
                >
                  Görüntüle
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!!exam.startedAt}
                  onClick={() => handleRemoveExam(exam.id)}
                  className={
                    exam.startedAt ? "opacity-50 cursor-not-allowed" : ""
                  }
                >
                  Kaldır
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pt-4 border-t">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalElements={totalElements}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(0);
            }}
            showPageSizeSelector={true}
            showInfo={true}
          />
        </div>
      )}

      <SlideOverPanel
        open={assignModalOpen}
        onClose={() => {
          setAssignModalOpen(false);
          setSelectedExamId("");
        }}
        title="Yeni Sınav Ata"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Atanacak Sınavı Seçin
            </label>
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Sınav seçin...</option>
              {getAvailableExams().map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.name} ({getExamTypeLabel(exam.type) || "Genel"})
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-2">
              💡 Sadece tam puanlı (100 puan) sınavlar gösterilir
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="primary"
              onClick={handleAssign}
              disabled={!selectedExamId || loadingAllExams || assigning}
              className="flex-1"
            >
              {assigning ? "Atanıyor..." : "Ata"}
            </Button>
            <Button
              variant="cancel"
              onClick={() => {
                setAssignModalOpen(false);
                setSelectedExamId("");
              }}
              className="flex-1"
            >
              İptal
            </Button>
          </div>
        </div>
      </SlideOverPanel>

      {/* Sınav Cevaplarını Görüntüleme Paneli */}
      <SlideOverPanel
        open={viewingExam !== null}
        onClose={() => {
          setViewingExam(null);
          setExamResults(null);
        }}
        title={`${viewingExam?.name} - Sınav Cevapları`}
      >
        {loadingResults ? (
          <div className="text-center py-4">Yükleniyor...</div>
        ) : examResults && examResults.questions ? (
          <div className="space-y-6">
            {examResults.questions.map((question: any, index: number) => {
              const selectedAnswerId = examResults.selectedAnswers[index];
              const selectedAnswer = question.answers.find(
                (a: any) => a.id === selectedAnswerId,
              );

              return (
                <div key={question.id} className="border rounded-lg p-4">
                  <div className="mb-3">
                    <h4 className="font-semibold text-lg">
                      Soru {index + 1}: {question.questionText}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Puan: {question.questionPoint} | Tip:{" "}
                      {question.questionType}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {question.answers.map((answer: any) => (
                      <div
                        key={answer.id}
                        className={`p-3 rounded border ${
                          answer.isCorrect
                            ? "bg-green-50 border-green-200"
                            : selectedAnswerId === answer.id &&
                                !answer.isCorrect
                              ? "bg-red-50 border-red-200"
                              : "bg-gray-50 border-gray-200"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-4 h-4 rounded-full ${
                              answer.isCorrect
                                ? "bg-green-500"
                                : selectedAnswerId === answer.id &&
                                    !answer.isCorrect
                                  ? "bg-red-500"
                                  : "bg-gray-300"
                            }`}
                          ></span>
                          <span>{answer.answerText}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedAnswer && (
                    <div className="mt-3 p-2 bg-blue-50 rounded">
                      <p className="text-sm">
                        <span className="font-medium">Adayın Cevabı:</span>{" "}
                        {selectedAnswer.answerText}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-4 text-gray-500">
            Bu sınav için cevap bulunamadı.
          </div>
        )}
      </SlideOverPanel>
    </div>
  );
}
