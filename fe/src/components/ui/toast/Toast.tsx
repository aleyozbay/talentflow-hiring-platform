"use client";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useRef,
  useCallback,
} from "react";

type ToastType = "success" | "error" | "info";

type Toast = {
  id: number;
  message: string;
  type: ToastType;
};

type ToastContextType = {
  showToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const toastBgColors: Record<ToastType, string> = {
  success: "#ebfaeb",
  error: "#f99c94",
  info: "#ebebfa",
};

const progressBarColors: Record<ToastType, string> = {
  success: "#7ddf7d",
  error: "#df7d7d",
  info: "#7d7ddf",
};

type ToastItemProps = {
  id: number;
  message: string;
  type: ToastType;
  onDone: (id: number) => void;
};

function ToastItem({ id, message, type, onDone }: ToastItemProps) {
  const [progress, setProgress] = useState(0);
  const startRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    function step(timestamp: number) {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progressPercent = Math.min((elapsed / 3800) * 100, 100);
      setProgress(progressPercent);

      if (elapsed < 4000) {
        rafIdRef.current = requestAnimationFrame(step);
      } else {
        onDone(id);
      }
    }

    rafIdRef.current = requestAnimationFrame(step);

    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, [id, onDone]);

  return (
    <div
      style={{ backgroundColor: toastBgColors[type], height: 100, width: 280 }}
      className="relative rounded-md px-6 py-3 shadow-md text-gray-900 flex items-center justify-center max-w-xs"
    >
      {message}
      <div
        style={{
          backgroundColor: progressBarColors[type],
          width: `${progress}%`,
          height: "6px",
          borderBottomLeftRadius: "0.375rem",
          borderBottomRightRadius: "0.375rem",
          position: "absolute",
          bottom: 0,
          left: 0,
          transition: "width 0.1s linear",
        }}
      />
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = "info") => {
    const id = Date.now() + Math.random(); // daha benzersiz id için
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const handleDone = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 max-w-xs">
        {toasts.map(({ id, message, type }) => (
          <ToastItem
            key={id}
            id={id}
            message={message}
            type={type}
            onDone={handleDone}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
