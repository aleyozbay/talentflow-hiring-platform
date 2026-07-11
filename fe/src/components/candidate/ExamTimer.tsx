"use client";

import React, { useEffect, useState, useRef } from "react";

interface ExamTimerProps {
  durationInMinutes?: number;
  onTimeUp?: () => void;
  startedAt?: string; // ISO string from backend
}

export const ExamTimer: React.FC<ExamTimerProps> = ({
  durationInMinutes = 60,
  onTimeUp,
  startedAt,
}) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const timeUpHandledRef = useRef(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const calculateTimeLeft = () => {
      if (!startedAt) {
        // Eğer startedAt henüz gelmemişse, tam süreyi göster
        return durationInMinutes * 60;
      }

      const startTime = new Date(startedAt).getTime();
      const now = Date.now();
      const elapsedSeconds = Math.floor((now - startTime) / 1000);
      const totalSeconds = durationInMinutes * 60;
      const remaining = Math.max(0, totalSeconds - elapsedSeconds);
      return remaining;
    };

    // İlk hesaplama
    setTimeLeft(calculateTimeLeft());

    // Her saniye güncelle
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);

      if (remaining <= 0 && !timeUpHandledRef.current) {
        timeUpHandledRef.current = true;
        onTimeUp?.();
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [startedAt, durationInMinutes, onTimeUp]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const pad = (n: number) => n.toString().padStart(2, "0");

    if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
    return `${pad(minutes)}:${pad(secs)}`;
  };

  const isLowTime = timeLeft < 300; // less than 5 minutes

  return (
    <div
      className={`text-lg font-bold font-mono px-3 py-1 rounded-lg border shadow-sm ${isLowTime
        ? "text-red-600 bg-red-50 border-red-200 animate-pulse"
        : "text-gray-800 bg-gray-50 border-gray-200"
        }`}
    >
      {formatTime(timeLeft)}
    </div>
  );
};
