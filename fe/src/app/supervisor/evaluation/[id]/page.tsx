"use client";

import EvaluationDetailPage from "@/app/admin/evaluation/[id]/page";

export default function SupervisorEvaluationDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return <EvaluationDetailPage {...props} />;
}
