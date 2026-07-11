import { adminPanelMeetings2, userMeetingMap } from "@/constants/DummyData";

export async function getMeetingById(userId: number): Promise<number[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(userMeetingMap[userId] || []), 300);
  });
}

export async function getMeetingDetails(id: number) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const found = adminPanelMeetings2.find((m) => m.id === id);
      resolve(found);
    }, 300);
  });
}
