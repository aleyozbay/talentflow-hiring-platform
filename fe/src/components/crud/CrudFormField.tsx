"use client";

import React from "react";
import { formatPhoneNumber, validateField } from "@/utils/validationUtils";

export type CrudFormFieldProps = {
  label: string;
  value: any;
  onChange: (value: any) => void;
  editMode: boolean;
  type?:
  | "text"
  | "textarea"
  | "select"
  | "number"
  | "date"
  | "time"
  | "email"
  | "tel";
  placeholder?: string;
  options?: Array<{ value: any; label: string }>;
  disabled?: boolean;
  rows?: number;
  className?: string;
  renderValue?: (value: any) => string;
  error?: string;
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
};

const CrudFormField: React.FC<CrudFormFieldProps> = ({
  label,
  value,
  onChange,
  editMode,
  type = "text",
  placeholder,
  options = [],
  disabled = false,
  rows = 3,
  className = "",
  renderValue,
  error,
  pattern,
  minLength,
  maxLength,
  required,
}) => {
  const displayValue = renderValue ? renderValue(value) : value || "-";

  const baseInputClass =
    "w-full rounded-md border border-gray-300 px-3 py-2 text-gray-800";
  const editClass = `${baseInputClass} bg-white ${error ? "border-red-500 focus:ring-red-200" : "focus:ring-blue-200"}`;
  const viewClass = `${baseInputClass} bg-gray-100`;

  // Telefon format kontrolü
  const handlePhoneChange = (inputValue: string) => {
    const cleaned = formatPhoneNumber(inputValue);

    if (maxLength && cleaned.length > maxLength) {
      return;
    }

    onChange(cleaned);
  };

  const renderInput = () => {
    if (type === "textarea") {
      if (!editMode) {
        return (
          <div className={`${viewClass} min-h-[100px]`}>{displayValue}</div>
        );
      }
      return (
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className={`${editClass} min-h-[100px] resize-none`}
          placeholder={placeholder}
          rows={rows}
        />
      );
    }

    if (type === "select") {
      if (!editMode) {
        return <input disabled value={displayValue} className={viewClass} />;
      }
      return (
        <select
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className={editClass}
        >
          <option value="">{placeholder || "Seçiniz..."}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      );
    }

    if (type === "tel") {
      if (!editMode) {
        return <input disabled value={displayValue} className={viewClass} />;
      }
      return (
        <input
          type="tel"
          value={value || ""}
          onChange={(e) => handlePhoneChange(e.target.value)}
          className={editClass}
          placeholder={placeholder || "05xxxxxxxxx"}
          maxLength={maxLength}
        />
      );
    }

    // text, number, date, time, email
    if (!editMode) {
      return <input disabled value={displayValue} className={viewClass} />;
    }

    return (
      <input
        type={type}
        value={value || ""}
        onChange={(e) => {
          let newValue: any = e.target.value;

          if (type === "number") {
            newValue = Number(e.target.value);
          }

          if (type === "text" && maxLength && newValue.length > maxLength) {
            return;
          }

          onChange(newValue);
        }}
        className={editClass}
        placeholder={placeholder}
        maxLength={maxLength}
      />
    );
  };

  return (
    <div className={`mb-4 ${className}`}>
      <label className="block text-sm font-medium mb-1 text-gray-900">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}:
      </label>

      {renderInput()}
      {error && (
        <span className="text-sm text-red-600 mt-1 block font-medium">{error}</span>
      )}
    </div>
  );
};

export default CrudFormField;

