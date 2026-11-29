import type { ApiResponse, PaginatedData } from "@/types/api";
import type { Styles } from "jspdf-autotable";

export type ReportCellValue = string | number | boolean | null | undefined;

export type ReportColumn<T> = {
  header: string;
  accessor: (row: T) => ReportCellValue;
  align?: "left" | "center" | "right";
};

export type ReportFilterInfo = {
  label: string;
  value: string;
};

export type ReportOptions<T> = {
  fileName: string;
  title: string;
  subtitle?: string;
  columns: ReportColumn<T>[];
  rows: T[];
  filters?: ReportFilterInfo[];
  pdfOrientation?: "portrait" | "landscape" | "auto";
};

const DEFAULT_REPORT_PAGE_SIZE = 100;

export async function fetchAllPaginated<T>(
  fetchPage: (page: number, limit: number) => Promise<ApiResponse<PaginatedData<T>>>,
  pageSize = DEFAULT_REPORT_PAGE_SIZE,
): Promise<T[]> {
  const safePageSize = Math.max(1, Math.trunc(pageSize));
  const firstResponse = await fetchPage(1, safePageSize);
  if (firstResponse.code >= 400 || !firstResponse.data) {
    throw new Error(firstResponse.msg || "No se pudieron obtener los datos para el reporte.");
  }

  const allItems = [...firstResponse.data.items];
  const total = firstResponse.data.total;
  if (allItems.length >= total) {
    return allItems;
  }

  const pageCount = Math.ceil(total / safePageSize);
  for (let page = 2; page <= pageCount; page += 1) {
    const response = await fetchPage(page, safePageSize);
    if (response.code >= 400 || !response.data) {
      throw new Error(response.msg || "No se pudo completar la generación del reporte.");
    }
    if (response.data.items.length === 0) {
      break;
    }
    allItems.push(...response.data.items);
  }

  return allItems;
}

function normalizeSpaces(text: string): string {
  return text.replace(/[\u00A0\u202F]/g, " ");
}

export function formatReportDateTime(
  value: string | Date | null | undefined,
  emptyFallback = "—",
): string {
  if (value === null || value === undefined || value === "") {
    return emptyFallback;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return normalizeSpaces(
    new Intl.DateTimeFormat("es-AR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(date),
  );
}

export function formatCurrencyArs(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }

  return normalizeSpaces(
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(value),
  );
}

export function formatLocalIsoDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function buildReportFilename(fileName: string, date = new Date()): string {
  const slug = fileName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const baseName = slug || "entidad";
  const prefix = baseName.startsWith("reporte-") ? baseName : `reporte-${baseName}`;
  return `${prefix}-${formatLocalIsoDate(date)}.pdf`;
}

function formatCellValue(value: ReportCellValue): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  if (typeof value === "boolean") {
    return value ? "Sí" : "No";
  }
  return normalizeSpaces(String(value));
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    URL.revokeObjectURL(url);
  }
}

export async function exportToPdf<T>(options: ReportOptions<T>): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const orientation =
    options.pdfOrientation && options.pdfOrientation !== "auto"
      ? options.pdfOrientation
      : options.columns.length >= 6
        ? "landscape"
        : "portrait";

  const doc = new jsPDF({
    orientation,
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const generatedAt = formatReportDateTime(new Date());
  const headerHeight = options.subtitle ? 32 : 26;

  doc.setFillColor(20, 18, 25);
  doc.rect(0, 0, pageWidth, headerHeight, "F");

  doc.setFillColor(255, 71, 156);
  doc.rect(0, headerHeight, pageWidth, 1.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(255, 176, 202);
  doc.text("CIRCUITO VIVO", marginX, 9.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(normalizeSpaces(options.title), marginX, 18);

  if (options.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(227, 189, 199);
    doc.text(normalizeSpaces(options.subtitle), marginX, 24.5);
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(230, 224, 234);
  doc.text(`Generado: ${generatedAt}`, pageWidth - marginX, 11, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  const countLabel = options.rows.length === 1 ? "1 registro" : `${options.rows.length} registros`;
  doc.text(countLabel, pageWidth - marginX, 18, { align: "right" });

  let cursorY = headerHeight + 8;

  const activeFilters = (options.filters ?? []).filter((filter) => filter.value.trim().length > 0);
  if (activeFilters.length > 0) {
    const filterSummary = activeFilters
      .map((filter) => `${filter.label}: "${filter.value.trim()}"`)
      .join("   |   ");
    const boxWidth = pageWidth - marginX * 2;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    const wrappedFilters = doc.splitTextToSize(`Filtros aplicados: ${filterSummary}`, boxWidth - 8);
    const boxHeight = wrappedFilters.length * 4.5 + 5;

    doc.setFillColor(248, 245, 250);
    doc.setDrawColor(229, 224, 238);
    doc.roundedRect(marginX, cursorY, boxWidth, boxHeight, 1.5, 1.5, "FD");
    doc.setTextColor(65, 58, 78);
    doc.text(wrappedFilters, marginX + 4, cursorY + 5.5);

    cursorY += boxHeight + 6;
  }

  if (options.rows.length === 0) {
    const boxWidth = pageWidth - marginX * 2;
    doc.setFillColor(248, 246, 250);
    doc.setDrawColor(229, 224, 238);
    doc.roundedRect(marginX, cursorY, boxWidth, 18, 2, 2, "FD");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(95, 88, 108);
    doc.text(
      "No hay registros disponibles para incluir en este reporte.",
      pageWidth / 2,
      cursorY + 10.5,
      { align: "center" },
    );
  } else {
    const columnStyles: Record<number, Partial<Styles>> = {};
    options.columns.forEach((column, index) => {
      if (column.align) {
        columnStyles[index] = { halign: column.align };
      }
    });

    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, top: 16, bottom: 18 },
      theme: "striped",
      showHead: "everyPage",
      head: [options.columns.map((column) => normalizeSpaces(column.header))],
      body: options.rows.map((row) =>
        options.columns.map((column) => formatCellValue(column.accessor(row))),
      ),
      styles: {
        font: "helvetica",
        fontSize: 8,
        cellPadding: { top: 2.8, right: 2.8, bottom: 2.8, left: 2.8 },
        textColor: [31, 29, 38],
        lineColor: [232, 226, 238],
        lineWidth: 0.2,
        overflow: "linebreak",
        valign: "middle",
      },
      headStyles: {
        fillColor: [28, 27, 33],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
      },
      alternateRowStyles: {
        fillColor: [248, 246, 250],
      },
      columnStyles,
      didParseCell: (hookData) => {
        if (hookData.section === "head") {
          const align = options.columns[hookData.column.index]?.align;
          if (align) {
            hookData.cell.styles.halign = align;
          }
        }
      },
    });
  }

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(229, 224, 238);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 12, pageWidth - marginX, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(115, 108, 128);
    doc.text(`Circuito Vivo · ${normalizeSpaces(options.title)}`, marginX, pageHeight - 7.5);
    doc.text(`Página ${page} de ${totalPages}`, pageWidth - marginX, pageHeight - 7.5, {
      align: "right",
    });
  }

  const pdfBlob = doc.output("blob");
  triggerBlobDownload(pdfBlob, buildReportFilename(options.fileName));
}
