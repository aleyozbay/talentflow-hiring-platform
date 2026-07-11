import React from "react";

type TableCellProps = {
  children: React.ReactNode;
  className?: string;
};

const TableCell: React.FC<TableCellProps> = ({ children, className }) => (
  <td className={`px-4 py-2 text-sm text-gray-800 ${className ?? ""}`}>{children}</td>
);

export default TableCell;