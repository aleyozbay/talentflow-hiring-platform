import React from "react";
import TableCell from "./TableCell";
import { formatDate } from "@/utils/dateFormat";

type CrudColumn<T> = {
  key: keyof T;
  label: string;
  isDate?: boolean;
  render?: (value: any, item: T) => React.ReactNode;
  componentAction?: (item: T) => React.ReactNode;
  componentText?: (value: any, item: T) => string;
  componentIcon?: (value: any, item: T) => React.ReactNode;
  componentColor?: (value: any, item: T) => string;
};

type CrudListItemProps<T> = {
  item: T;
  columns: readonly CrudColumn<T>[];
  renderActions?: (item: T) => React.ReactNode;
};

function CrudListItem<T extends object>({
  item,
  columns,
  renderActions,
}: CrudListItemProps<T>) {
  return (
    <tr className="border-b">
      {columns.map((col) => {
        const rawValue = item[col.key];
        const key = String(col.key);

        if (col.componentAction) {
          return <TableCell key={key}>{col.componentAction(item)}</TableCell>;
        }

        if (col.render) {
          return <TableCell key={key}>{col.render(rawValue, item)}</TableCell>;
        }

        let value = rawValue;
        let displayValue: string = typeof value === "string" ? value : String(value);

        if (col.isDate && typeof value === "string") {
          displayValue = formatDate(value);
        }

        const text = col.componentText?.(displayValue, item) ?? String(displayValue);
        const icon = col.componentIcon?.(displayValue, item);
        const colorClass = col.componentColor?.(displayValue, item) ?? "";

        return (
          <TableCell key={key}>
            <div className={`flex items-center gap-2 ${colorClass}`}>
              {icon ? <span>{icon}</span> : null}
              <span>{text}</span>
            </div>
          </TableCell>
        );
      })}
      {renderActions && <TableCell>{renderActions(item)}</TableCell>}
    </tr>
  );
}

export default CrudListItem;
