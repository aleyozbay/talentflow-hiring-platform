"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { useEffect } from "react";
import { validateField, formatPhoneNumber } from "@/utils/validationUtils";

export type CrudFormField<T> = {
  key: keyof T;
  label: string;
  type?:
  | "text"
  | "tel"
  | "email"
  | "textarea"
  | "checkbox"
  | "select"
  | "date"
  | "file"
  | "number"
  | "password";
  required?: boolean;
  options?: { value: any; label: string }[];
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  disabled?: boolean;
  hidden?: boolean;
  placeholder?: string;
};

export type CrudFormProps<T> = {
  fields: CrudFormField<T>[];
  initialValues: T;
  onSave?: (values: T) => void;
  submitLabel?: string;
  disabled?: boolean;
};

export default function CrudForm<T extends Record<string, any>>({
  fields,
  initialValues,
  onSave,
  submitLabel = "Kaydet",
  disabled = false,
}: CrudFormProps<T>) {
  const [values, setValues] = useState<T>(initialValues);
  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    let newValue: any = type === "checkbox" ? checked : value;

    const field = fields.find((f) => f.key === name);

    // Telefon alanı için özel kontrol
    if (field?.type === "tel") {
      const cleaned = formatPhoneNumber(value);

      if (field.maxLength && cleaned.length > field.maxLength) {
        return;
      }

      newValue = cleaned;
    }

    // Text type için maxLength kontrolü
    if (
      field?.type === "text" &&
      field.maxLength &&
      value.length > field.maxLength
    ) {
      return;
    }

    setValues((prev) => ({ ...prev, [name]: newValue }));

    if (field) {
      const errorMsg = validateField(newValue, field as any);
      setErrors((prev) => ({ ...prev, [name]: errorMsg }));
    }
  };

  const handleBlur = (e: React.FocusEvent<any>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    const val = type === "checkbox" ? checked : value;
    const field = fields.find((f) => f.key === name);
    if (field) {
      const errorMsg = validateField(val, field as any);
      setErrors((prev) => ({ ...prev, [name]: errorMsg }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    fields.forEach((f) => {
      if (f.hidden) return;

      const err = validateField(values[f.key], f as any);
      if (err) newErrors[f.key] = err;
    });
    setErrors(newErrors);

    if (Object.values(newErrors).some((msg) => msg)) {
      const firstKey = fields.find((f) => newErrors[f.key])?.key as string;
      const element = document.getElementsByName(firstKey)[0];
      if (element) element.focus();
      return;
    }

    onSave?.(values);
  };

  const renderInput = (field: CrudFormField<T>) => {
    const val = values[field.key] as any;
    const errorMsg = errors[field.key];
    const isDisabled = disabled || field.disabled;

    const commonProps = {
      name: String(field.key),
      value: val,
      onChange: handleChange,
      onBlur: handleBlur,
      placeholder: field.placeholder,
      className:
        "w-full p-2 border rounded focus:outline-none transition-colors " +
        (isDisabled
          ? "bg-gray-100 text-gray-500 placeholder-gray-400 border-gray-200 cursor-not-allowed focus:outline-none"
          : errorMsg
            ? "border-red-500 focus:ring-1 focus:ring-red-400 focus:outline-none"
            : "border-gray-300 focus:ring-1 focus:ring-blue-400 focus:outline-none"),
      required: field.required,
      pattern: field.pattern,
      minLength: field.minLength,
      maxLength: field.maxLength,
      disabled: disabled || field.disabled,
    } as const;

    let inputEl;
    if (field.type === "textarea") {
      inputEl = <textarea rows={3} {...commonProps} />;
    } else if (field.type === "select") {
      inputEl = (
        <select {...commonProps}>
          <option value="">Seçiniz</option>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    } else if (field.type === "checkbox") {
      inputEl = (
        <input
          type="checkbox"
          checked={!!val}
          onChange={handleChange}
          onBlur={handleBlur}
          name={String(field.key)}
          className={errorMsg ? "border-red-500" : "border-gray-300"}
        />
      );
    } else if (field.type === "tel") {
      inputEl = (
        <input
          type="tel"
          {...commonProps}
          placeholder={commonProps.placeholder || "05xxxxxxxxx"}
        />
      );
    } else {
      inputEl = <input type={field.type || "text"} {...commonProps} />;
    }

    return (
      <div key={String(field.key)} className="flex flex-col">
        {inputEl}
        {errorMsg && (
          <span className="text-sm text-red-600 mt-1 font-medium">{errorMsg}</span>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {fields.map((f) =>
        !f.hidden ? (
          <label key={String(f.key)} className="block">
            <span className="block text-sm font-medium mb-1">{f.label}</span>
            {renderInput(f)}
          </label>
        ) : null,
      )}

      <div className="flex justify-center mt-6">
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}

