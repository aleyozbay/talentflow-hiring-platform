// Liste filtreleme ve sayfalama için yardımcı fonksiyonlar

export type GenericFilterField = {
  name: string;
  label?: string;
  type?: "text" | "select" | "date";
  options?: { value: string; label: string }[];
};

function toYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function filterData<T extends Record<string, any>>(
  data: T[],
  filters: Record<string, string>,
  filterConfig: GenericFilterField[]
): T[] {
  return data.filter((item) => {
    return filterConfig.every((field) => {
      const rawFilterValue = filters[field.name] || "";

      if (!rawFilterValue) return true;

      // Date-specific filtering: compare by calendar day
      if (field.type === "date") {
        const itemRaw = item[field.name];
        if (!itemRaw) return false;

        // Normalize item date value to YYYY-MM-DD
        let itemYmd = "";
        if (typeof itemRaw === "string") {
          if (itemRaw.includes("T")) {
            itemYmd = itemRaw.split("T")[0];
          } else {
            const parsed = new Date(itemRaw);
            if (!isNaN(parsed.getTime())) {
              itemYmd = toYmd(parsed);
            } else {
              // Fallback for dd.MM.yyyy strings
              const ddmmyyyy = itemRaw.match(
                /^(\d{2})[./-](\d{2})[./-](\d{4})$/
              );
              if (ddmmyyyy) {
                const [, dd, mm, yyyy] = ddmmyyyy;
                itemYmd = `${yyyy}-${mm}-${dd}`;
              }
            }
          }
        } else if (itemRaw instanceof Date) {
          itemYmd = toYmd(itemRaw);
        }

        if (!itemYmd) return false;

        // Normalize filter date value to YYYY-MM-DD
        const filterYmd = (() => {
          if (rawFilterValue.includes("T")) return rawFilterValue.split("T")[0];
          const parsed = new Date(rawFilterValue);
          if (!isNaN(parsed.getTime())) return toYmd(parsed);
          const m = rawFilterValue.match(/^(\d{2})[./-](\d{2})[./-](\d{4})$/);
          if (m) {
            const [, dd, mm, yyyy] = m;
            return `${yyyy}-${mm}-${dd}`;
          }
          return rawFilterValue;
        })();

        return itemYmd === filterYmd;
      }

      // Select fields should match exactly (case-insensitive)
      if (field.type === "select") {
        const itemValue = String(item[field.name] || "").toLowerCase();
        return itemValue === rawFilterValue.toLowerCase();
      }

      // Text contains check
      const value = rawFilterValue.toLowerCase();
      return String(item[field.name] || "")
        .toLowerCase()
        .includes(value);
    });
  });
}
