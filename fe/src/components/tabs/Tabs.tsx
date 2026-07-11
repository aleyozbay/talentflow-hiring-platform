import React, { useState, ReactNode, useEffect } from "react";
import { useParams, useRouter, usePathname } from "next/navigation";
import CandidateExamsTab from "./CandidateExamsTab";
import CandidateMeetingsTab from "./CandidateMeetingsTab";
import ResetPasswordModal from "@/components/modal/ResetPasswordModal";
import CandidateService from "@/services/base/CandidateService";
import PersonnelService from "@/services/base/PersonnelService";
import CrudFormField from "@/components/crud/CrudFormField";
import { validateField, VALIDATION_PATTERNS } from "@/utils/validationUtils";
import { formatErrorMessage } from "@/utils/apiErrorHandler";

export { CandidateExamsTab, CandidateMeetingsTab };

export function Panel({ children }: { children?: ReactNode }) {
  return <div className="p-6 min-h-[200px]">{children}</div>;
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center min-h-[200px]">
      <p className="text-sm font-medium text-gray-500">{message}</p>
    </div>
  );
}

export function GeneralInfoTab({
  form,
  mode = "view",
  onFormChange,
  onEdit,
  onSave,
  onCancel,
  userType = "candidate",
  userId,
  applicationTypes,
  loadingApplicationTypes,
  applicationTitles,
  loadingApplicationTitles,
  hasChanges = true,
}: {
  form: any;
  mode?: "new" | "view" | "edit";
  onFormChange?: (updatedForm: any) => void;
  onEdit?: () => void;
  onSave?: () => void;
  onCancel?: () => void;
  userType?: "candidate" | "personnel";
  userId?: string | number;
  applicationTypes?: any[];
  loadingApplicationTypes?: boolean;
  applicationTitles?: any[];
  loadingApplicationTitles?: boolean;
  hasChanges?: boolean;
}) {
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] =
    useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resolveApplicationTypeLabel = (value: string | number | undefined) => {
    if (value === undefined || value === null || value === "") return "-";
    const matched = applicationTypes?.find(
      (type) =>
        type.id === value ||
        String(type.id) === String(value) ||
        type.typeName === value,
    );
    return matched?.typeName ?? String(value);
  };

  const getResetPasswordEndpoint = () => {
    const actualUserId = form?.userid ?? form?.userId ?? userId;
    if (!actualUserId) return undefined;
    return PersonnelService.getResetPasswordEndpoint(userType, actualUserId);
  };

  const handleFieldChange = (field: string, value: string) => {
    const nextValue =
      field === "applicationType" && value !== ""
        ? Number.isNaN(Number(value))
          ? value
          : Number(value)
        : value;

    // Validate on change
    const fieldConfig: any = {
      firstName: { label: "İsim", required: true },
      lastName: { label: "Soyisim", required: true },
      email: { label: "E-posta", type: "email", required: true },
      phone: {
        label: "Telefon",
        type: "tel",
        required: true,
        minLength: 11,
        maxLength: 11,
      },
      address: { label: "Adres", required: true },
      applicationTitle: {
        label: "Başvuru Başlığı",
        required: userType === "candidate",
      },
    };

    if (fieldConfig[field]) {
      const errorMsg = validateField(nextValue, fieldConfig[field]);
      setErrors((prev) => ({ ...prev, [field]: errorMsg }));
    }

    if (onFormChange) {
      onFormChange({
        ...form,
        [field]: nextValue,
      });
    }
  };

  const validateAll = () => {
    const fieldConfig: any = {
      firstName: { label: "İsim", required: true },
      lastName: { label: "Soyisim", required: true },
      email: { label: "E-posta", type: "email", required: true },
      phone: {
        label: "Telefon",
        type: "tel",
        required: true,
        minLength: 11,
        maxLength: 11,
      },
      address: { label: "Adres", required: true },
      applicationTitle: {
        label: "Başvuru Başlığı",
        required: userType === "candidate",
      },
    };

    const newErrors: Record<string, string> = {};
    Object.keys(fieldConfig).forEach((key) => {
      // Check if candidate specific fields should be checked
      if (key === "applicationTitle" && userType !== "candidate") return;

      const errorMsg = validateField(form[key], fieldConfig[key]);
      if (errorMsg) newErrors[key] = errorMsg;
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateAll() && onSave) {
      onSave();
    }
  };

  return (
    <Panel>
      <div className="flex justify-between items-start mb-6">
        <h3 className="text-lg font-semibold text-gray-900"></h3>
        {mode !== "edit" && mode !== "new" && (
          <div className="flex gap-2">
            <button
              onClick={() => setIsResetPasswordModalOpen(true)}
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-gray-600 text-white hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
              title="Şifre Sıfırla"
            >
              Şifre Sıfırla
            </button>
            <button
              onClick={onEdit}
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
            >
              Düzenle
            </button>
          </div>
        )}
        {(mode === "edit" || mode === "new") && (
          <div className="flex gap-2">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-gray-600 text-white hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
            >
              Vazgeç
            </button>
            <button
              onClick={handleSave}
              disabled={!hasChanges}
              className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[100px]"
            >
              Kaydet
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <CrudFormField
          label="İsim"
          value={form?.firstName || ""}
          onChange={(val) => handleFieldChange("firstName", val)}
          editMode={mode === "edit" || mode === "new"}
          type="text"
          placeholder="İsim girin"
          error={errors.firstName}
          required
        />

        <CrudFormField
          label="Soyisim"
          value={form?.lastName || ""}
          onChange={(val) => handleFieldChange("lastName", val)}
          editMode={mode === "edit" || mode === "new"}
          type="text"
          placeholder="Soyisim girin"
          error={errors.lastName}
          required
        />

        <CrudFormField
          label="E-posta"
          value={form?.email || ""}
          onChange={(val) => handleFieldChange("email", val)}
          editMode={mode === "edit" || mode === "new"}
          type="email"
          placeholder="E-posta girin"
          pattern={VALIDATION_PATTERNS.EMAIL_STR}
          error={errors.email}
          required
        />

        <CrudFormField
          label="Telefon"
          value={form?.phone || ""}
          onChange={(val) => handleFieldChange("phone", val)}
          editMode={mode === "edit" || mode === "new"}
          type="tel"
          placeholder="05xxxxxxxxx"
          pattern={VALIDATION_PATTERNS.PHONE_STR}
          minLength={11}
          maxLength={11}
          error={errors.phone}
          required
        />

        <CrudFormField
          label="Adres"
          value={form?.address || ""}
          onChange={(val) => handleFieldChange("address", val)}
          editMode={mode === "edit" || mode === "new"}
          type="textarea"
          placeholder="Adres girin"
          error={errors.address}
          required
        />

        {userType === "candidate" && (
          <>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-900">
                Başvuru Tipi:
              </label>
              {loadingApplicationTypes ? (
                <div className="text-sm text-gray-500 px-3 py-2">
                  Başvuru tipleri yüklüyor...
                </div>
              ) : (
                <input
                  disabled
                  value={resolveApplicationTypeLabel(form?.applicationType)}
                  className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                />
              )}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-900">
                Başvuru Başlığı:
                {userType === "candidate" && (
                  <span className="text-red-500 ml-1">*</span>
                )}
              </label>
              {loadingApplicationTitles ? (
                <div className="text-sm text-gray-500 px-3 py-2">
                  Başvuru başlıkları yükleniyor...
                </div>
              ) : (
                <input
                  disabled
                  value={form?.applicationTitle || "-"}
                  className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-gray-800"
                />
              )}
            </div>
          </>
        )}
      </div>

      <ResetPasswordModal
        open={isResetPasswordModalOpen}
        onClose={() => setIsResetPasswordModalOpen(false)}
        userId={form?.userid ?? form?.userId}
        id={userId}
        userType={userType}
        resetPasswordEndpoint={getResetPasswordEndpoint()}
        onSuccess={() => setIsResetPasswordModalOpen(false)}
      />
    </Panel>
  );
}

// Other tabs (simple wrappers)
export function CommentsTab() {
  return <Panel>TODO: Buraya yorumlar gelecek...</Panel>;
}

export function EvaluationsTab({ type }: { type?: "candidate" | "personnel" }) {
  const params = useParams();
  const id = params.id as string;

  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchEvaluations = async () => {
      try {
        setLoading(true);
        let res;

        const currentPath = window.location.pathname;
        const isPersonnelPage = currentPath.includes("/admin/personnel/");
        const isCandidatePage = currentPath.includes("/admin/candidate/");

        if (isPersonnelPage || type === "personnel") {
          res = await PersonnelService.getEvaluations(id);
        } else if (isCandidatePage || type === "candidate") {
          res = await CandidateService.getEvaluationResults(id);
        } else {
          throw new Error("Sayfa tipi belirlenemedi");
        }

        if (res.success) {
          setEvaluations(res.data || []);
        } else {
          throw new Error(res.message || "Değerlendirmeler alınamadı");
        }
      } catch (err: any) {
        console.error("Değerlendirme hatası:", err);
        setError(formatErrorMessage(err));
        setEvaluations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluations();
  }, [id, type]);

  if (loading) return <Panel>Değerlendirmeler yükleniyor...</Panel>;
  if (error) return <Panel>Hata: {error}</Panel>;

  return (
    <Panel>
      {evaluations.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold mb-4">Değerlendirmeler</h3>

          {evaluations.map((evaluation, index) => (
            <div
              key={evaluation.id || index}
              className="border border-gray-200 rounded p-4 bg-gray-50"
            >
              <div className="space-y-3">
                {/* Aday Bilgisi - Sadece Personnel sayfalarında göster */}
                {(type === "personnel" ||
                  window.location.pathname.includes("/admin/personnel/")) && (
                  <div>
                    <p className="text-sm text-black-600 font-semibold">
                      Değerlendirilen Aday:
                    </p>
                    <p className="font-medium text-gray-800">
                      {evaluation.candidateFirstName}{" "}
                      {evaluation.candidateLastName}
                    </p>
                  </div>
                )}

                {/* Değerlendirme Başlığı */}
                <div>
                  <p className="text-sm text-black-600 font-semibold">
                    Değerlendirme Başlığı:
                  </p>
                  <p className="text-gray-800">
                    {evaluation.evaluationTitle || "Başlık belirtilmemiş"}
                  </p>
                </div>

                {/* Değerlendirme Sorusu */}
                <div>
                  <p className="text-sm text-black-600 font-semibold">Soru:</p>
                  <p className="text-gray-800">
                    {evaluation.evaluationQuestion}
                  </p>
                </div>

                {/* Beklenen Cevap */}
                {evaluation.expectedAnswer && (
                  <div>
                    <p className="text-sm text-black-600 font-semibold">
                      Beklenen Cevap:
                    </p>
                    <p className="text-gray-800">{evaluation.expectedAnswer}</p>
                  </div>
                )}

                <div>
                  <p className="text-sm text-black-600 font-semibold">
                    Adayın Cevabı:
                  </p>
                  <p className="text-gray-800">{evaluation.candidateAnswer}</p>
                </div>

                {/* Puan */}
                <div>
                  <p className="text-sm text-black-600 font-semibold">
                    Aldığı Puan:
                  </p>
                  <p className=" text-gray-600">
                    {evaluation.result}/{evaluation.maxScore}
                  </p>
                </div>

                {/* Not (varsa) */}
                {evaluation.note && (
                  <div>
                    <p className="text-sm text-black-600 font-semibold">Not:</p>
                    <p className="text-gray-800">{evaluation.note}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState message="Henüz değerlendirme bulunamadı." />
      )}
    </Panel>
  );
}

export function CvTab({ candidateId }: { candidateId: string }) {
  const [cvUrl, setCvUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [previewLoading, setPreviewLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [cvBlobUrl, setCvBlobUrl] = useState<string>("");
  useEffect(() => {
    if (!cvUrl) {
      setCvBlobUrl("");
      return;
    }

    setPreviewLoading(true);

    fetch(cvUrl)
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        setCvBlobUrl(url);
        setError(null);
        setPreviewLoading(false);
      })
      .catch((err) => {
        console.error("PDF yüklenemedi:", err);
        setCvBlobUrl("");
        setError("Adaya ait CV bulunamadı.");
        setPreviewLoading(false);
      });

    return () => {
      if (cvBlobUrl) {
        URL.revokeObjectURL(cvBlobUrl);
      }
    };
  }, [cvUrl]);

  useEffect(() => {
    if (!candidateId) return;

    setLoading(true);
    setPreviewLoading(false);
    CandidateService.viewCv(candidateId)
      .then((res) => {
        if (res.success && res.data.url) {
          setCvUrl(res.data.url);
          setError(null);
        } else {
          setCvUrl("");
          setCvBlobUrl("");
          setError("Adaya ait CV bulunamadı.");
        }
      })
      .finally(() => setLoading(false));
  }, [candidateId]);

  return (
    <Panel>
      <div className="flex flex-col items-center justify-center min-h-[200px]">
        {loading || previewLoading ? (
          <div className="text-gray-500">CV yükleniyor...</div>
        ) : error || !cvBlobUrl ? (
          <EmptyState message={error || "Adaya ait CV bulunamadı."} />
        ) : (
          <>
            <div className="px-4 w-full overflow-x-auto mt-4 flex justify-center">
              <div className="w-[70%] h-[600px]">
                <iframe
                  src={cvBlobUrl}
                  title="Aday CV"
                  width="100%"
                  height="100%"
                  className="border rounded"
                />
              </div>
            </div>

            <div className="mt-4 flex gap-4">
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline"
              >
                Yeni Sekmede Aç
              </a>
              <a href={cvUrl} download className="text-blue-600 underline">
                İndir
              </a>
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}

export function ExamsTab() {
  return <Panel>TODO: Buraya sınavlar gelecek...</Panel>;
}

export function MeetingsTab({
  meetings: initialMeetings,
}: {
  meetings: any[];
}) {
  const params = useParams();
  const id = params?.id as string;

  const [meetings, setMeetings] = useState<any[]>(initialMeetings || []);
  const [loading, setLoading] = useState(
    !initialMeetings || initialMeetings.length === 0,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || meetings.length > 0) return;

    const fetchMeetings = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await CandidateService.getMeetings(id);

        if (res?.success) {
          let meetingData: any = res.data || [];
          if (
            meetingData &&
            typeof meetingData === "object" &&
            !Array.isArray(meetingData) &&
            meetingData.content
          ) {
            meetingData = meetingData.content;
          }
          setMeetings(Array.isArray(meetingData) ? meetingData : []);
        } else {
          setError(res?.message || "Toplantılar yüklenirken hata oluştu");
          setMeetings([]);
        }
      } catch (err: any) {
        console.error("Toplantılar alınamadı:", err);
        setError(formatErrorMessage(err));
        setMeetings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMeetings();
  }, [id, meetings.length]);

  if (loading) return <Panel>Toplantılar yükleniyor...</Panel>;
  if (error) return <Panel>Hata: {error}</Panel>;

  return (
    <Panel>
      {meetings.length > 0 ? (
        <ul className="space-y-4">
          {meetings.map((meeting, index) => (
            <li key={index} className="bg-white p-4 rounded shadow">
              <div>
                <strong>Tarih:</strong>{" "}
                {meeting.meetingDate
                  ? new Date(meeting.meetingDate).toLocaleString("tr-TR", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Tarih belirtilmemiş"}
              </div>
              {meeting.meetingUrl && (
                <div>
                  <strong>Link:</strong>{" "}
                  <a
                    href={meeting.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline"
                  >
                    {meeting.meetingUrl}
                  </a>
                </div>
              )}
              {meeting.meetingNote && (
                <div>
                  <strong>Not:</strong> {meeting.meetingNote}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message="Toplantı bulunamadı." />
      )}
    </Panel>
  );
}

export function ExamDetailsTab() {
  return <Panel>TODO: Buraya sınav detayları gelecek...</Panel>;
}

export function CandidateAssignTab() {
  return <Panel>TODO: Buraya aday atama ekranı gelecek...</Panel>;
}

export type TabItem = {
  label: string;
  key: string;
  content: ReactNode;
};

export type TabsProps = {
  tabs: TabItem[];
  initialKey?: string;
  form?: any; // Optional, for GeneralInfoTab
};

export default function Tabs({ tabs, initialKey, form }: TabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [activeKey, setActiveKey] = useState(initialKey || tabs[0]?.key);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlTab = urlParams.get("tab");
    if (urlTab && tabs.some((tab) => tab.key === urlTab)) {
      setActiveKey(urlTab);
    }
  }, [tabs]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (!urlParams.has("tab")) {
      const newUrl = `${pathname}?tab=${activeKey}`;
      router.replace(newUrl, { scroll: false });
    }
  }, [pathname, activeKey, router]);
  const handleTabChange = (tabKey: string) => {
    setActiveKey(tabKey);
    const newUrl = `${pathname}?tab=${tabKey}`;
    router.replace(newUrl, { scroll: false });
  };

  return (
    <div>
      {/* Sekme başlıkları */}
      <div className="flex gap-0 mb-0">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`px-6 py-2 rounded-t-md border border-b-0 ${
              activeKey === tab.key
                ? "bg-white font-bold border-gray-300"
                : "bg-gray-100 text-gray-500 border-gray-200"
            }`}
            onClick={() => handleTabChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Aktif sekmenin içeriği */}
      <div className="border border-gray-300 rounded-b-md white p-4 min-h-[300px]">
        {tabs.find((tab) => tab.key === activeKey)?.content}
      </div>
    </div>
  );
}
