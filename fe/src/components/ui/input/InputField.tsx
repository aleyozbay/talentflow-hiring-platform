"use client";
import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import classNames from "classnames";
interface Option {
  value: string | number;
  label: string;
}
export enum InputType {
  TEXT = "text",
  PASSWORD = "password",
  TEXTAREA = "textarea",
  SELECT = "select",
  MULTISELECT = "multiselect",
  FILE = "file",
  IMAGE = "image",
  DATE = "date",
  TIME = "time",
}
interface InputFieldProps {
  type: InputType;
  id: string;
  label?: string;
  value?: any;
  onChange: (e: any) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  helperText?: string;
  readOnly?: boolean;
  disabled?: boolean;           // Added disabled prop
  autoFocus?: boolean;          // Added autoFocus prop
  multiple?: boolean;
  accept?: string | string[];
  maxSize?: number;
  formData?: Record<string, any>;
  options?: Option[];
  name?: string;
  defaultValue?: string | number;
  onBlur?: (e: React.FocusEvent<any>) => void;
  onKeyDown?: (e: React.KeyboardEvent<any>) => void;
  min?: number | string;
  max?: number | string;
  step?: number;
  maxLength?: number;
  visible?: boolean;
  isAdd?: boolean;
  isEdit?: boolean;
  isAddHidden?: boolean;
  isEditHidden?: boolean;
  isImported?: boolean;
  disableImported?: boolean;
  autoComplete?: string;
  inputType?: string;
  className?: string;
  rows?: number;
}
const numberControl = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (!/[0-9]/.test(e.key) && e.key !== "Backspace") {
    e.preventDefault();
  }
};
const floatControl = (e: React.KeyboardEvent<HTMLInputElement>, step?: number) => {
  if (!/[0-9.]/.test(e.key) && e.key !== "Backspace") {
    e.preventDefault();
  }
  if (e.key === "." && step && step % 1 === 0) {
    e.preventDefault();
  }
};
const readonlyClass = "bg-gray-100 text-gray-500 cursor-not-allowed";
const InputField: React.FC<InputFieldProps> = ({
  type,
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  helperText,
  readOnly = false,
  disabled = false,          // default false
  autoFocus = false,         // default false
  multiple = false,
  accept,
  maxSize,
  formData,
  options,
  name,
  defaultValue,
  onBlur,
  onKeyDown,
  min,
  max,
  step,
  maxLength,
  visible = true,
  isAdd,
  isEdit,
  isAddHidden,
  isEditHidden,
  isImported,
  disableImported,
  autoComplete,
  inputType,
  className,
  rows,
}) => {
  if (visible === false) return null;
  if ((isAdd && isAddHidden) || (isEdit && isEditHidden)) return null;
  const inputValue =
    value ?? (formData ? formData[id] : undefined) ?? defaultValue ?? "";
  const isNumeric =
    (type === InputType.TEXT || type === InputType.PASSWORD) &&
    (typeof inputValue === "number" || typeof min === "number");
  // Final disabled/readOnly state:
  // Disabled from prop OR readonly OR imported+disableImported flag
  const isFieldDisabled = disabled || readOnly || (isImported && disableImported);
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (isFieldDisabled) return;
      const validFiles = acceptedFiles.filter((file) => {
        if (maxSize && file.size > maxSize) {
          alert(`Dosya boyutu "${file.name}" için çok büyük!`);
          return false;
        }
        if (accept) {
          const accepted = Array.isArray(accept) ? accept : [accept];
          const isValidType = accepted.some((type) => file.type.includes(type));
          if (!isValidType) {
            alert(`"${file.name}" geçersiz dosya türünde!`);
            return false;
          }
        }
        return true;
      });
      if (validFiles.length) {
        onChange({
          target: {
            id,
            value: multiple ? validFiles : validFiles[0],
          },
        });
      }
    },
    [id, multiple, onChange, accept, maxSize, isFieldDisabled]
  );
  const getAcceptProp = (accept: string | string[] | undefined) => {
    if (!accept) return undefined;
    if (Array.isArray(accept)) {
      return accept.reduce((acc: Record<string, string[]>, item) => {
        acc[item] = [];
        return acc;
      }, {});
    }
    return { [accept]: [] };
  };
  const { getRootProps, getInputProps, isDragActive, acceptedFiles } =
    useDropzone({
      onDrop,
      multiple,
      accept: getAcceptProp(accept),
      maxSize,
      disabled: isFieldDisabled,
    });
  const inputClass = classNames(
    "w-full border rounded-lg px-3 py-2 text-sm shadow-sm focus:outline-none",
    className,
    {
      "border-red-500": error,
      [readonlyClass]: isFieldDisabled,
    }
  );
  const renderInput = () => {
    switch (type) {
      case InputType.TEXT:
      case InputType.PASSWORD:
        return (
          <input
            id={id}
            name={name ?? id}
            type={inputType || (type === InputType.PASSWORD ? "password" : "text")}
            value={inputValue}
            onChange={onChange}
            onBlur={onBlur}
            onKeyDown={(e) => {
              if (isNumeric) {
                step ? floatControl(e, step) : numberControl(e);
              } else if (onKeyDown) {
                onKeyDown(e);
              }
            }}
            placeholder={placeholder}
            autoComplete={autoComplete}
            readOnly={readOnly || (isImported && disableImported)}
            disabled={disabled}
            required={required}
            min={min}
            max={max}
            step={step}
            maxLength={maxLength}
            className={inputClass}
            autoFocus={autoFocus}  // <-- added here
          />
        );
      case InputType.TEXTAREA:
        return (
          <textarea
            id={id}
            name={name ?? id}
            value={inputValue}
            onChange={onChange}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            autoComplete={autoComplete}
            readOnly={readOnly || (isImported && disableImported)}
            disabled={disabled}
            required={required}
            maxLength={maxLength}
            rows={rows ?? 4}
            className={classNames(inputClass, "resize-none")}
            autoFocus={autoFocus}  // <-- added here
          />
        );
      case InputType.SELECT:
      case InputType.MULTISELECT:
        const selectOptions = options ?? (formData?.[id] ?? []);
        return (
          <select
            id={id}
            name={name ?? id}
            value={inputValue}
            onChange={onChange}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            disabled={isFieldDisabled}
            required={required}
            multiple={type === InputType.MULTISELECT}
            className={inputClass}
          >
            {type === InputType.SELECT && (
              <option value="">{placeholder || "Bir seçenek seçin"}</option>
            )}
            {Array.isArray(selectOptions) && selectOptions.length === 0 ? (
              <option disabled>Sonuç bulunamadı</option>
            ) : (
              selectOptions.map((opt: Option) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            )}
          </select>
        );
      case InputType.DATE:
      case InputType.TIME:
        return (
          <input
            id={id}
            name={name ?? id}
            type={type === InputType.DATE ? "date" : "time"}
            value={inputValue}
            onChange={onChange}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            readOnly={readOnly || (isImported && disableImported)}
            disabled={isFieldDisabled}
            required={required}
            min={min}
            max={max}
            step={step}
            className={inputClass}
            autoFocus={autoFocus}
          />
        );
      case InputType.FILE:
      case InputType.IMAGE:
        const isImage = type === InputType.IMAGE;
        return (
          <div
            {...getRootProps({
              className: classNames(
                "border border-dashed rounded-lg p-4 text-center cursor-pointer",
                {
                  "bg-gray-100": isDragActive,
                  "border-red-500": error,
                  "cursor-not-allowed bg-gray-50 text-gray-500":
                    isFieldDisabled,
                }
              ),
            })}
          >
            <input {...getInputProps()} id={id} disabled={isFieldDisabled} />
            {isDragActive ? (
              <p>Dosyanızı buraya bırakın...</p>
            ) : (
              <p>Dosya yüklemek için tıklayın veya sürükleyin</p>
            )}
            {acceptedFiles.length > 0 && (
              <ul className="mt-2 space-y-1 text-left">
                {acceptedFiles.map((file, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    {isImage && file.type.startsWith("image/") && (
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                    )}
                    <span>{file.name}</span>
                    <span className="text-xs text-gray-500">
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      default:
        return null;
    }
  };
  return (
    <div className="mb-4">
      {label && (
        <label
          htmlFor={id}
          className="block mb-1 font-medium text-sm text-gray-700"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {renderInput()}
      {isImported && (
        <small className="ml-2 px-2 py-0.5 bg-yellow-200 text-yellow-800 text-xs rounded">
          Dışarıdan veri
        </small>
      )}
      {helperText && !error && (
        <small className="text-gray-500 text-xs mt-1 block">{helperText}</small>
      )}
      {error && (
        <small className="text-red-500 text-xs mt-1 block">{error}</small>
      )}
    </div>
  );
};
export default InputField;