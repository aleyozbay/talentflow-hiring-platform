"use client";

import { useEffect, useRef, useState } from "react";

const TAG_OPTIONS = ["React", "Java", "SQL", "HTML", "CSS", "Node.js"];

interface Props {
  selectedTags: string[];
  onChange: (tags: string[]) => void;
  labelOptions?: { id: string; value: string; label: string }[];
}

export default function MultiTagSelect({ selectedTags, onChange, labelOptions }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onChange(selectedTags.filter((t) => t !== tag));
    } else {
      onChange([...selectedTags, tag]);
    }
  };

  // Use labelOptions if provided, otherwise fallback to TAG_OPTIONS
  const tagOptions = Array.isArray(labelOptions) && labelOptions.length > 0
    ? labelOptions.map(opt => opt.id)
    : TAG_OPTIONS;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition text-left"
        onClick={() => setIsOpen(!isOpen)}
      >
        {selectedTags.length === 0
          ? "Etiket seçiniz"
          : `${selectedTags.length} etiket seçildi`}
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full max-h-60 overflow-auto rounded-lg border border-gray-300 bg-white shadow-lg">
          {Array.isArray(labelOptions) && labelOptions.length > 0
            ? labelOptions.map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-blue-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(opt.id)}
                    onChange={() => toggleTag(opt.id)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))
            : TAG_OPTIONS.map((tag) => (
                <label
                  key={tag}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-blue-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag)}
                    onChange={() => toggleTag(tag)}
                  />
                  <span>{tag}</span>
                </label>
              ))}
        </div>
      )}
      <p className="text-sm text-gray-500 mt-1">
        Etiketleri kutudan seçebilirsiniz.
      </p>
    </div>
  );
}