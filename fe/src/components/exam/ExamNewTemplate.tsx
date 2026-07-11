"use client";

import ExamForm from "@/components/exam/ExamForm";
import CrudHeaders from "@/components/crud/CrudHeaders";
import { useRouter } from "next/navigation";
import ExamService from "@/services/base/ExamService";
import { useToast } from "@/components/ui/toast/Toast";

interface ExamNewTemplateProps {
    role: "admin" | "supervisor";
}

export default function ExamNewTemplate({ role }: ExamNewTemplateProps) {
    const router = useRouter();
    const { showToast } = useToast();

    const handleSave = async (data: any) => {
        try {
            const examData = {
                name: data.name,
                examDescription: data.examDescription || "",
                duration: data.duration,
                status: data.status || "draft",
                type: data.type,
                passingScore: data.passingScore,
                startDate: data.startDate,
                endDate: data.endDate,
            };

            const response = await ExamService.createExam(examData);

            if (response.success) {
                showToast("Sınav başarıyla kaydedildi!", "success");
                router.push(`/${role}/exams`);
            } else {
                showToast(`Sınav kaydedilirken hata!`, "error");
            }
        } catch (error) {
            console.error("Sınav kaydetme hatası:", error);
            showToast("Sınav kaydedilirken hata!", "error");
        }
    };

    return (
        <main className="flex-1 p-8 overflow-y-auto">
            <div className="w-full max-w-5xl mx-auto px-6 pt-2">
                <CrudHeaders title="Yeni Sınav" showBack={true} onBackClick={() => router.push(`/${role}/exams`)} />
            </div>

            <div className="max-w-4xl mx-auto">
                <ExamForm
                    mode="new"
                    onSave={handleSave}
                    saveLabel="Sınav Oluştur"
                />
            </div>
        </main>
    );
}
