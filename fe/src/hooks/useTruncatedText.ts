import { useState } from "react";

interface UseTruncatedTextReturn {
  displayText: string;
  isExpanded: boolean;
  toggleExpand: () => void;
  isTruncated: boolean;
}

/**
 * Çok uzun metinleri kısaltmak ve genişletmek için hook
 * @param text - Gösterilecek metin
 * @param maxLength - Maksimum karakter sayısı (varsayılan: 150)
 * @returns displayText, isExpanded, toggleExpand ve isTruncated
 */
export default function useTruncatedText(
  text: string,
  maxLength: number = 150,
): UseTruncatedTextReturn {
  const [isExpanded, setIsExpanded] = useState(false);

  const isTruncated = text.length > maxLength;
  const displayText = isExpanded
    ? text
    : text.slice(0, maxLength) + (isTruncated ? "..." : "");

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return {
    displayText,
    isExpanded,
    toggleExpand,
    isTruncated,
  };
}
