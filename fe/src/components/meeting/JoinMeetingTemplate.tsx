"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { useRouter } from "next/navigation";
import InputField, { InputType } from "@/components/ui/input/InputField";
import RightSidebar from "@/components/meeting/MeetingsForm";
import MeetingService from "@/services/base/MeetingService";
import EvaluationService from "@/services/base/EvaluationService";
import {
  Meeting,
  mockEvaluations2,
  MeetingEvaluation,
} from "@/constants/DummyData";
import { useParams } from "next/navigation";
import { useToast } from "@/components/ui/toast/Toast";

// Simple toast function for notifications
function showToast(message: string) {
  alert(message);
}

// Jitsi iFrame bileşeni
const JitsiMeeting = ({ roomUrl }: { roomUrl: string }) => {
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    const jitsiIframe = document.getElementById("jitsi-iframe");
    if (jitsiIframe) {
      jitsiIframe.addEventListener("load", () => {
        setIframeLoaded(true);
      });
    }
  }, []);
  return (
    <div style={{ width: "100%", height: "100%" }}>
      <iframe
        id="jitsi-iframe"
        src={roomUrl}
        style={{
          width: "100%",
          height: "100%",
          border: "none",
        }}
        allow="camera; microphone; fullscreen; display-capture"
      ></iframe>

      {!iframeLoaded && (
        <div className="loading-message">Jitsi Meeting is loading...</div>
      )}
    </div>
  );
};

interface JoinMeetingTemplateProps {
  role?: string;
  candidateView?: boolean;
}

export default function JoinMeetingTemplate({
  role,
  candidateView = false,
}: JoinMeetingTemplateProps) {
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedQuestionGroup, setSelectedQuestionGroup] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const params = useParams();
  const meetingId = params.id as string;

  const [meetingUrl, setMeetingUrl] = useState("");
  const [meetingEvaluations, setMeetingEvaluations] = useState<
    MeetingEvaluation[]
  >([]);
  const [evaluationGroups, setEvaluationGroups] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [selectedEvaluationItem, setSelectedEvaluationItem] =
    useState<any>(null);
  const [candidateAnswer, setCandidateAnswer] = useState("");
  const [score, setScore] = useState<number | "">("");
  const [formData, setFormData] = useState<{
    [key: number]: {
      answer: string;
      note: string;
      score: string;
      meetingId: string;
    };
  }>({});
  const [candidateId, setCandidateId] = useState<string | null>(null);

  const [editMode, setEditMode] = useState(false);
  const [editingEvaluation, setEditingEvaluation] = useState<any>(null);

  useEffect(() => {
    // URL'den candidateId parametresini al
    const urlParams = new URLSearchParams(window.location.search);
    const candidateIdFromUrl = urlParams.get("candidateId");

    if (candidateIdFromUrl) {
      setCandidateId(candidateIdFromUrl);
      localStorage.setItem("candidateId", candidateIdFromUrl);
      console.log("Candidate ID from URL:", candidateIdFromUrl);
    } else {
      const candidateIdFromStorage = localStorage.getItem("candidateId");
      if (candidateIdFromStorage) {
        setCandidateId(candidateIdFromStorage);
        console.log("Candidate ID from localStorage:", candidateIdFromStorage);
      }
    }

    const fetchMeetingUrl = async () => {
      try {
        const response = await MeetingService.getMeetingUrl(meetingId);
        console.log("Meeting URL response:", response);
        if (response.success && response.data) {
          const url =
            typeof response.data === "string"
              ? response.data
              : (response.data as any).meetingUrl;
          if (url) {
            setMeetingUrl(url);
          } else {
            console.error("Toplantı URL'si boş döndü", response);
          }
        } else {
          console.error("Toplantı URL'si alınamadı", response);
        }
      } catch (error) {
        console.error("Toplantı URL'si alınırken hata oluştu", error);
      }
    };

    const fetchMeetingInfo = async () => {
      try {
        const response = await MeetingService.getMeetingById(meetingId);
        if (response.success && response.data) {
          const currentMeeting = response.data as any;
          if (
            !candidateIdFromUrl &&
            currentMeeting?.personnelList &&
            Array.isArray(currentMeeting.personnelList)
          ) {
            const candidate = currentMeeting.personnelList.find(
              (person: any) => person.role === "ROLE_ADAY",
            );

            if (candidate) {
              setCandidateId(candidate.id.toString());
              localStorage.setItem("candidateId", candidate.id.toString());
              console.log("✅ Candidate ID from meeting data:", candidate.id);
            }
          }
        } else {
          console.error("Toplantı bilgisi alınamadı", response);
        }
      } catch (error) {
        console.error("Toplantı bilgisi alınırken hata oluştu", error);
      }
    };

    const fetchEvaluationGroups = async () => {
      try {
        const res = await EvaluationService.getAllEvaluationGroups();
        if (res.success && Array.isArray(res.data)) {
          setEvaluationGroups(res.data);
        }
      } catch (err) {
        console.error("Değerlendirme grupları alınamadı:", err);
      }
    };

    const fetchEvaluationsForMeeting = async () => {
      try {
        const candidateIdToUse =
          candidateIdFromUrl || localStorage.getItem("candidateId");

        if (!candidateIdToUse) {
          showToast("Aday bulunamadi. Lutfen adayi tekrar secin.", "error");
          setMeetingEvaluations([]);
          return;
        }

        const candidateResultsResponse =
          await EvaluationService.getCandidateResults(
            candidateIdToUse,
            meetingId,
          );

        if (
          candidateResultsResponse.success &&
          Array.isArray(candidateResultsResponse.data)
        ) {
          const transformedEvaluations: MeetingEvaluation[] =
            candidateResultsResponse.data.map((item: any) => {
              return {
                id:
                  item.evaluationItemResultId ||
                  item.id ||
                  item.evaluationId ||
                  item.evaluationItemId,
                type: item.evaluationGroup || "Backend Data",
                title:
                  item.evaluationTitle ||
                  item.title ||
                  `Değerlendirme ${item.id}`,
                question: item.question || "",
                expectedAnswer: item.expectedAnswer || "",
                maxPoints: item.maxScore || 100,
                score: item.score || 0,
                candidateAnswer: item.answer || "",
                additionalNotes: item.note || "",
                evaluationGroupId: item.evaluationGroupId || 0,
              };
            });

          setMeetingEvaluations(transformedEvaluations);
        } else {
          setMeetingEvaluations([]);
        }
      } catch (err) {
        setMeetingEvaluations([]);
      }
    };

    fetchMeetingUrl();
    fetchMeetingInfo();
    fetchEvaluationGroups();

    if (candidateIdFromUrl || localStorage.getItem("candidateId")) {
      fetchEvaluationsForMeeting();
    }
  }, [meetingId]);

  const filteredGroups = evaluationGroups.filter((group) =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleQuestionGroupClick = (group: { id: number; name: string }) => {
    setSelectedQuestionGroup(group);
    setIsSidebarOpen(true);
    setIsOpen(false);
    setSearchTerm("");

    setEditMode(false);
    setEditingEvaluation(null);

    EvaluationService.getQuestionsByGroupIdForCandidate(
      group.id,
      candidateId ? Number(candidateId) : 0,
    )
      .then((res) => {
        if (
          res.success &&
          res.data &&
          Array.isArray(res.data) &&
          res.data.length > 0
        ) {
          const transformedQuestions = res.data.map((item: any) => ({
            id: item.id,
            title: item.title,
            question: item.evaluationQuestion,
            description: item.description,
            expectedResult: item.expectedResult,
            maxScore: item.maxScore,
            text: item.title,
            type: "evaluation",
          }));
          setQuestions(transformedQuestions);
        } else {
          setQuestions([]);
        }
      })
      .catch((err) => {
        setQuestions([]);
      });
  };

  const closeSidebar = () => {
    console.log("Closing sidebar and resetting edit mode");
    setIsSidebarOpen(false);
    setSelectedQuestionGroup(null);
    setQuestions([]);
    setEditMode(false);
    setEditingEvaluation(null);
  };

  const handleEvaluationClick = (evaluation: MeetingEvaluation) => {
    const questionGroup =
      evaluationGroups.length > 0 ? evaluationGroups[0] : null;

    if (questionGroup) {
      setSelectedQuestionGroup(questionGroup);
      setEditMode(true);
      setEditingEvaluation(evaluation);

      const formDataForEvaluation = {
        answer: evaluation.candidateAnswer || "",
        note: evaluation.additionalNotes || "",
        score: evaluation.score?.toString() || "0",
        meetingId: meetingId,
      };

      setFormData((prev) => {
        const newFormData = {
          ...prev,
          [evaluation.id]: formDataForEvaluation,
        };
        console.log("🔧 Final form data state:", newFormData);
        return newFormData;
      });

      const singleQuestion = {
        id: evaluation.id,
        title: evaluation.title,
        question: evaluation.question || "Değerlendirme sorusu",
        description: "",
        expectedResult: evaluation.expectedAnswer || "",
        maxScore: evaluation.maxPoints || 100,
        text: evaluation.title,
        type: "evaluation",
      };

      setQuestions([singleQuestion]);

      setTimeout(() => {
        setIsSidebarOpen(true);
      }, 100);

      console.log("Evaluation opened with backend data:", evaluation);
    } else {
      console.error("No evaluation groups available!");
      showToast(
        "Değerlendirme grupları yüklenmemiş. Lütfen sayfayı yenileyin.",
      );
    }
  };

  const handleUpdateClick = (evaluation: MeetingEvaluation) => {
    console.log("Opening evaluation for update:", evaluation);

    const questionGroup = evaluationGroups.find(
      (group) => group.id === evaluation.evaluationGroupId,
    );

    if (questionGroup) {
      setSelectedQuestionGroup(questionGroup);
      setEditMode(true);
      setEditingEvaluation(evaluation);

      setFormData((prev) => ({
        ...prev,
        [evaluation.id]: {
          answer: evaluation.answer || "",
          note: evaluation.additionalNotes || "",
          score: evaluation.score?.toString() || "0",
          meetingId: meetingId,
        },
      }));

      setIsSidebarOpen(true);
    }
  };

  const handleDeleteEvaluation = (
    evaluationId: number,
    evaluationTitle: string,
  ) => {
    if (
      confirm(
        `"${evaluationTitle}" değerlendirmesini silmek istediğinize emin misiniz?`,
      )
    ) {
      setMeetingEvaluations((prev) =>
        prev.filter((evaluation) => evaluation.id !== evaluationId),
      );
    }
  };

  const handleQuestionClick = (evaluationItem: any) => {
    setSelectedEvaluationItem(evaluationItem);
  };

  const handleSaveEvaluation = async (evaluation: any) => {
    const currentFormData = formData[evaluation.id] || {
      answer: "",
      note: "",
      score: "0",
      meetingId: meetingId,
    };

    const urlParams = new URLSearchParams(window.location.search);
    const candidateIdFromUrl = urlParams.get("candidateId");
    const finalCandidateId =
      candidateIdFromUrl || candidateId || localStorage.getItem("candidateId");

    if (!finalCandidateId) {
      showToast("Aday bulunamadi. Islem kaydedilemedi.", "error");
      return;
    }

    const currentPersonnelId = localStorage.getItem("userId");
    if (!currentPersonnelId) {
      showToast(
        "Personel bilgisi bulunamadi. Lutfen tekrar giris yapin.",
        "error",
      );
      return;
    }

    try {
      let response;

      if (editMode && editingEvaluation) {
        const updateData = {
          id: evaluation.id,
          candidateAnswer: currentFormData.answer,
          result: parseInt(currentFormData.score) || 0,
          note: currentFormData.note,
        };

        response = await EvaluationService.updateEvaluationItem(updateData);
      } else {
        const evaluationDataForBackend = {
          id: evaluation.id,
          candidateId: parseInt(finalCandidateId),
          personnelId: parseInt(currentPersonnelId),
          answer: currentFormData.answer,
          result: parseInt(currentFormData.score) || 0,
          note: currentFormData.note,
          expectedAnswer:
            evaluation.expectedAnswer || evaluation.expectedResult,
          meetingId: parseInt(meetingId),
        };

        response = await EvaluationService.saveEvaluation(
          evaluationDataForBackend,
        );
      }

      if (response && response.success) {
        setIsSidebarOpen(false);
        setEditMode(false);
        setEditingEvaluation(null);

        await refreshEvaluations();

        const message = editMode
          ? "Değerlendirme başarıyla güncellendi!"
          : "Değerlendirme başarıyla kaydedildi!";
        showToast(message);
      } else {
        throw new Error(response?.message || "İşlem başarısız");
      }
    } catch (error: any) {
      const errorMessage = editMode
        ? "Güncelleme hatası: "
        : "Kaydetme hatası: ";
      showToast(errorMessage + (error.message || "İşlem başarısız"));
    }
  };

  const refreshEvaluations = async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const candidateIdFromUrl = urlParams.get("candidateId");
      const candidateIdToUse =
        candidateIdFromUrl ||
        candidateId ||
        localStorage.getItem("candidateId");

      if (!candidateIdToUse) {
        showToast("Aday bulunamadi. Degerlendirmeler yenilenemedi.", "error");
        setMeetingEvaluations([]);
        return;
      }

      const candidateResultsResponse =
        await EvaluationService.getCandidateResults(
          candidateIdToUse,
          meetingId,
        );

      if (
        candidateResultsResponse.success &&
        Array.isArray(candidateResultsResponse.data)
      ) {
        const transformedEvaluations: MeetingEvaluation[] =
          candidateResultsResponse.data.map((item: any) => {
            return {
              id:
                item.evaluationItemResultId ||
                item.id ||
                item.evaluationId ||
                item.evaluationItemId,
              type: item.evaluationGroup || "Backend Data",
              title: item.evaluationTitle || `Değerlendirme ${item.id}`,
              question: item.question || "",
              expectedAnswer: item.expectedAnswer || "",
              maxPoints: item.maxScore || 100,
              score: item.score || 0,
              candidateAnswer: item.answer || "",
              additionalNotes: item.note || "",
              Id: item.evaluationGroupId || 0,
            };
          });

        setMeetingEvaluations(transformedEvaluations);
      }
    } catch (error) {}
  };

  // Candidate view: Only show Jitsi iframe
  if (candidateView) {
    return (
      <main className="flex-1 p-8">
        <div className="w-full max-w-7xl mx-auto">
          <div className="bg-gray-900 rounded-lg overflow-hidden h-[70vh] min-h-[600px] flex items-center justify-center">
            {meetingUrl ? (
              <JitsiMeeting roomUrl={meetingUrl} />
            ) : (
              <div className="text-white">Toplantı yükleniyor...</div>
            )}
          </div>
        </div>
      </main>
    );
  }

  // Supervisor view: Full interface with evaluations
  return (
    <>
      <RightSidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
        selectedQuestionGroup={selectedQuestionGroup}
        meetingEvaluations={meetingEvaluations}
        setMeetingEvaluations={setMeetingEvaluations}
        meetingId={meetingId}
        questions={questions}
        onSaveEvaluation={handleSaveEvaluation}
        candidateId={candidateId}
        editMode={editMode}
        editingEvaluation={editingEvaluation}
        formData={formData}
        setFormData={setFormData}
      />

      <main>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4">
          <div
            className={`flex items-center justify-left bg-gray-100 col-span-4 transition-all duration-300 ${
              isSidebarOpen ? "pr-[30%]" : ""
            }`}
          >
            <div
              className={`w-full bg-gray-700 rounded-lg flex items-center justify-center text-white text-xl transition-all duration-300 ${
                isSidebarOpen ? "h-[50vh]" : "h-[70vh]"
              }`}
            >
              {meetingUrl ? (
                <JitsiMeeting roomUrl={meetingUrl} />
              ) : (
                <div>Toplantı yükleniyor...</div>
              )}
            </div>
          </div>

          <div className="grid grid-rows-[auto_1fr] gap-10 p-4 h-[80vh]">
            <div className="relative">
              <button
                className="flex items-center border-b border-blue-900 justify-between w-full text-blue-900 hover:text-blue-800 font-medium text-lg transition-colors duration-150 hover:cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
              >
                Soru Grubu
                <svg
                  className={`transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  width={20}
                  height={20}
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 9l6 6 6-6"
                  />
                </svg>
              </button>

              {isOpen && (
                <div className="mt-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden max-h-60">
                  <div className="p-1 border-b border-gray-200 bg-white sticky top-0">
                    <InputField
                      type={InputType.TEXT}
                      id="questionGroupSearch"
                      placeholder="Soru grubu ara..."
                      value={searchTerm}
                      className="w-full border-0 border-gray-300 bg-transparent focus:border-blue-500 focus:outline-none rounded-none"
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto">
                    {filteredGroups.length > 0 ? (
                      filteredGroups.map((group) => (
                        <div
                          key={group.id}
                          className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-t border-gray-100"
                          onClick={() => handleQuestionGroupClick(group)}
                        >
                          {group.name}
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-2 text-gray-500 text-center">
                        Sonuç bulunamadı
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col min-h-0">
              <div className="mb-3 text-blue-900 font-medium text-lg border-b border-blue-900 pb-1">
                Değerlendirmeler
              </div>
              <div className="flex-1 w-full bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden">
                {meetingEvaluations.length > 0 ? (
                  <div className="h-full overflow-y-auto p-3">
                    <div className="flex flex-col gap-2">
                      {meetingEvaluations.map((evaluation) => (
                        <div
                          key={evaluation.id}
                          className="w-full px-3 py-3 bg-gray-50 border transition-colors duration-500 border-gray-200 rounded hover:bg-gray-100 relative"
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEvaluation(
                                evaluation.id,
                                evaluation.title,
                              );
                            }}
                            className="absolute top-2 right-2 p-1 rounded-full transition-colors duration-500 text-gray-500 hover:text-red-700 hover:cursor-pointer"
                            title="Değerlendirmeyi sil"
                          >
                            <svg
                              className="w-4 h-4"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 28 28"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>

                          <div
                            className="cursor-pointer"
                            onClick={() => handleEvaluationClick(evaluation)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex flex-col">
                                <span className="font-medium text-gray-800 text-sm">
                                  {evaluation.title}
                                </span>
                                <span className="text-xs text-gray-500 mt-1">
                                  {evaluation.type} • {evaluation.score}/
                                  {evaluation.maxPoints} puan
                                </span>
                              </div>
                              <span className="text-xs mt-5 bg-green-100 text-green-700 px-2 py-1 rounded">
                                Tamamlandı
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-500 text-center py-8">
                      <p>Henüz bir değerlendirme yok.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
