import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { AlertCircle, Database, Loader2, Pencil, Trash2 } from "lucide-react";

export interface TableColumn<T> {
  label?: string;
  header?: string;
  key?: keyof T | string;
  render?: (row: T, index: number) => React.ReactNode;
  width?: string;
  align?: "left" | "center" | "right";
}

interface TableViewProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  isLoading?: boolean;
  loading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  emptyMessage?: string;
  showRowNumbers?: boolean;
  compact?: boolean;
  onEdit?: (row: T) => void;
  onDelete?: (id: string, row: T) => void;
  getId?: (row: T) => string | undefined;
}

function TableView<T extends object>({
  data,
  columns,
  isLoading,
  loading,
  isError = false,
  errorMessage = "Unable to load records. Please try again.",
  emptyMessage = "No records found",
  showRowNumbers = false,
  compact = false,
  onEdit,
  onDelete,
  getId,
}: TableViewProps<T>) {
  const busy = isLoading ?? loading ?? false;
  const hasActions = Boolean(onEdit || onDelete);

  const getColumnLabel = (col: TableColumn<T>) =>
    col.label || col.header || "";

  const renderCell = (col: TableColumn<T>, row: T, index: number) => {
    if (col.render) return col.render(row, index);
    if (col.key) {
      const value = (row as Record<string, unknown>)[String(col.key)];
      return value !== null && value !== undefined && value !== ""
        ? String(value)
        : "—";
    }
    return "—";
  };

  const colCount =
    columns.length + (showRowNumbers ? 1 : 0) + (hasActions ? 1 : 0);

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl shadow-xs overflow-hidden">
      {busy ? (
        <div className="flex flex-col justify-center items-center py-16 gap-2.5 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-brand-navy" />
          <span className="text-sm font-medium">Loading records...</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col justify-center items-center py-16 gap-2 text-red-600">
          <AlertCircle className="w-6 h-6" />
          <span className="text-sm font-medium">{errorMessage}</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 border-b border-slate-200 hover:bg-slate-50">
                {showRowNumbers && (
                  <TableHead className="w-14 text-center text-xs font-semibold uppercase tracking-wider text-slate-500 py-3">
                    #
                  </TableHead>
                )}
                {columns.map((col, i) => (
                  <TableHead
                    key={i}
                    style={{ width: col.width }}
                    className={`text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-5 ${
                      col.align === "center"
                        ? "text-center"
                        : col.align === "right"
                        ? "text-right"
                        : "text-left"
                    }`}
                  >
                    {getColumnLabel(col)}
                  </TableHead>
                ))}
                {hasActions && (
                  <TableHead className="w-28 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 px-5">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length > 0 ? (
                data.map((row, rowIndex) => {
                  const id = getId?.(row) ?? String(rowIndex);
                  return (
                    <TableRow
                      key={id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70 transition-colors"
                    >
                      {showRowNumbers && (
                        <TableCell className="text-center text-xs text-slate-400 tabular-nums py-3">
                          {rowIndex + 1}
                        </TableCell>
                      )}
                      {columns.map((col, colIndex) => (
                        <TableCell
                          key={colIndex}
                          className={`${
                            compact ? "py-2.5 px-5" : "py-3.5 px-5"
                          } text-sm text-slate-800 ${
                            col.align === "center"
                              ? "text-center"
                              : col.align === "right"
                              ? "text-right"
                              : "text-left"
                          }`}
                        >
                          {renderCell(col, row, rowIndex)}
                        </TableCell>
                      ))}
                      {hasActions && (
                        <TableCell className="py-3 px-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {onEdit && (
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => onEdit(row)}
                                aria-label="Edit record"
                                className="h-8 w-8 text-slate-500 hover:text-brand-navy hover:bg-slate-100 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                            )}
                            {onDelete && (
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  const rowId = getId?.(row);
                                  if (rowId) onDelete(rowId, row);
                                }}
                                aria-label="Delete record"
                                className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={colCount}
                    className="text-center py-14"
                  >
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Database className="w-9 h-9 stroke-[1.5]" />
                      <p className="text-sm font-medium text-slate-600">
                        {emptyMessage}
                      </p>
                      <p className="text-xs text-slate-400">
                        Try adjusting your search or create a new record.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default TableView;
