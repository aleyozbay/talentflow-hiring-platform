import React from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  hideClose?: boolean;
};

const Modal: React.FC<ModalProps> = ({ open, onClose, title, children, className, hideClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" aria-hidden="true"></div>
      <div className={`relative bg-[#FAFAFA] rounded-xl shadow-md p-5 min-w-[320px] max-w-lg w-full ${className ?? ""}`}>
        <div className="flex justify-between items-center mb-4">
          {title && <h3 className="text-lg font-semibold">{title}</h3>}
          {!hideClose && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-xl font-bold"
              aria-label="Kapat"
              type="button"
            >
              ×
            </button>
          )}
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};
export default Modal;
