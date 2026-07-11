// ------------------------------
// Tarih Formatlama Yardımcıları
// ------------------------------

// Sadece gün.ay.yıl (DD.MM.YYYY) formatı döndürür
export function localDate(dateValue: any): string {
  if (!dateValue) return "-";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return String(dateValue);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}.${month}.${year}`;
}

export const formatDate = localDate;

// Tarih ve saat: DD.MM.YYYY HH:mm
export function formatDateTime(dateValue: any): string {
  if (!dateValue) return "-";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) return String(dateValue);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${day}.${month}.${year} ${hour}:${minute}`;
}

// ISO 8601 string'lerini (örneğin "2025-07-30T12:00:00Z") local saat dilimine göre gösterir
export function formatDateTimeLocal(dateValue: any): string {
  if (!dateValue) return "-";

  let date: Date;
  if (typeof dateValue === "string") {
    date = new Date(dateValue.replace("T", " ").replace("Z", ""));
  } else {
    date = new Date(dateValue);
  }

  if (isNaN(date.getTime())) return String(dateValue);

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${day}.${month}.${year} ${hour}:${minute}`;
}
