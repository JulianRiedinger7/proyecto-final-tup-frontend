import { exportToPdf, type ReportColumn, type ReportFilterInfo } from "@/lib/exportReport";
import { cn } from "@/lib/utils";
import { FileText, LoaderCircle, X } from "lucide-react";
import { useState } from "react";

export type ExportPdfButtonProps<T> = {
  fileName: string;
  title: string;
  subtitle?: string;
  columns: ReportColumn<T>[];
  getData: () => Promise<T[]> | T[];
  filters?: ReportFilterInfo[];
  pdfOrientation?: "portrait" | "landscape" | "auto";
  label?: string;
  disabled?: boolean;
  onError?: (message: string | null) => void;
  className?: string;
};

export function ExportPdfButton<T>({
  fileName,
  title,
  subtitle,
  columns,
  getData,
  filters,
  pdfOrientation = "auto",
  label = "Exportar PDF",
  disabled = false,
  onError,
  className,
}: ExportPdfButtonProps<T>) {
  const [exporting, setExporting] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");

  function reportError(message: string | null) {
    if (onError) {
      onError(message);
    } else {
      setInternalError(message);
    }
  }

  async function handleExport() {
    if (exporting || disabled) return;

    setExporting(true);
    setStatusMessage("");
    reportError(null);

    try {
      const rows = await getData();
      await exportToPdf({
        fileName,
        title,
        subtitle,
        columns,
        rows,
        filters,
        pdfOrientation,
      });
      setStatusMessage("Reporte PDF descargado correctamente.");
    } catch (exportFailure) {
      console.error("Error al exportar el reporte PDF:", exportFailure);
      reportError(
        exportFailure instanceof Error
          ? exportFailure.message
          : "No se pudo generar el reporte PDF.",
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className={cn("relative inline-block", className)}>
      <button
        type="button"
        onClick={() => void handleExport()}
        disabled={disabled || exporting}
        className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-surface-container-low px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        {exporting ? (
          <LoaderCircle aria-hidden="true" size={16} className="animate-spin text-primary" />
        ) : (
          <FileText aria-hidden="true" size={16} className="text-primary" />
        )}
        <span>{exporting ? "Exportando PDF..." : label}</span>
      </button>

      {!onError && internalError && (
        <div
          role="alert"
          className="absolute right-0 z-30 mt-2 flex w-72 items-start justify-between gap-2 rounded-lg border border-red-400/30 bg-surface-container-low px-3 py-2.5 text-xs text-red-200 shadow-xl shadow-black/50"
        >
          <span>{internalError}</span>
          <button
            type="button"
            onClick={() => setInternalError(null)}
            aria-label="Cerrar error de exportación"
            className="shrink-0 rounded p-0.5 text-red-200 hover:bg-red-400/20"
          >
            <X aria-hidden="true" size={14} />
          </button>
        </div>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </span>
    </div>
  );
}
