"use client";

import React from "react";
import JoinMeetingTemplate from "@/components/meeting/JoinMeetingTemplate";
import CrudHeaders from "@/components/crud/CrudHeaders";

export default function MeetingJoinPage() {
  return (
    <>
      <div className="flex justify-between items-center mb-6 px-8 pt-8">
        <CrudHeaders title="Toplantıya Katıl" showBack={true} />
      </div>
      <JoinMeetingTemplate candidateView={true} />
    </>
  );
}
