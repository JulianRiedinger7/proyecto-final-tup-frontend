import { ExportPdfButton } from "@/components/ExportPdfButton";
import { Pagination } from "@/components/Pagination";
import { DataTable } from "@/components/ui/DataTable";
import { PageSizeSelector } from "@/components/ui/PageSizeSelector";
import { CreateEspectadorModal } from "@/features/espectadores/components/CreateEspectadorModal";
import { fetchAllPaginated, formatReportDateTime, type ReportColumn } from "@/lib/exportReport";
import { listEspectadores, type Espectador } from "@/services/espectadores";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

const ESPECTADOR_REPORT_COLUMNS: ReportColumn<Espectador>[] = [
  { header: "ID", accessor: (espectador) => espectador.id, align: "right" },
  { header: "Nombre", accessor: (espectador) => espectador.nombre },
  { header: "Apellido", accessor: (espectador) => espectador.apellido },
  { header: "DNI", accessor: (espectador) => espectador.dni },
  { header: "Mail", accessor: (espectador) => espectador.email },
  { header: "Teléfono", accessor: (espectador) => espectador.telefono },
  {
    header: "Creado",
    accessor: (espectador) => formatReportDateTime(espectador.createdAt),
  },
  {
    header: "Estado",
    accessor: (espectador) => (espectador.isActive ? "Activo" : "Inactivo"),
  },
];

const ESPECTADOR_HEADERS = [
  "ID",
  "Nombre",
  "Apellido",
  "DNI",
  "Mail",
  "Teléfono",
  "Creado",
  "Estado",
];

export function EspectadoresPage() {
  const [espectadores, setEspectadores] = useState<Espectador[]>([]);
  const [totalEspectadores, setTotalEspectadores] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [creationMessage, setCreationMessage] = useState<string | null>(null);

  const espectadorRows = espectadores.map((espectador) => ({
    id: espectador.id,
    values: [
      String(espectador.id),
      espectador.nombre,
      espectador.apellido,
      espectador.dni,
      espectador.email,
      espectador.telefono,
      formatReportDateTime(espectador.createdAt),
      espectador.isActive ? "Activo" : "Inactivo",
    ],
  }));

  useEffect(() => {
    let active = true;

    const fetchEspectadores = () => {
      setLoading(true);
      setError(null);
      listEspectadores({ page: currentPage, limit: pageSize })
        .then((response) => {
          if (!active) return;
          if (response.code >= 400) {
            setError(response.msg);
            return;
          }
          setEspectadores(response.data?.items ?? []);
          setTotalEspectadores(response.data?.total ?? 0);
        })
        .catch((fetchError) => {
          if (!active) return;
          console.error("Error al obtener espectadores:", fetchError);
          setError("No se pudieron cargar los espectadores.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    fetchEspectadores();

    return () => {
      active = false;
    };
  }, [currentPage, pageSize, reloadKey]);

  function handleEspectadorCreated(espectador: Espectador) {
    setCreationMessage(
      espectador.id
        ? `Espectador #${espectador.id} creado correctamente.`
        : "Espectador creado correctamente.",
    );
    setReloadKey((prev) => prev + 1);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-2 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 font-label-sm text-xs tracking-[0.18em] text-primary uppercase">
            Gestión
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Espectadores</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {!loading && !error && (
            <p className="font-label-sm text-xs tracking-wide text-on-surface-variant">
              {totalEspectadores} {totalEspectadores === 1 ? "ESPECTADOR" : "ESPECTADORES"}
            </p>
          )}
          <PageSizeSelector
            value={pageSize}
            onChange={(newPageSize) => {
              setPageSize(newPageSize);
              setCurrentPage(1);
            }}
          />
          <ExportPdfButton
            fileName="espectadores"
            title="Reporte de Espectadores"
            subtitle="Listado de espectadores registrados en Circuito Vivo"
            columns={ESPECTADOR_REPORT_COLUMNS}
            getData={() => fetchAllPaginated((page, limit) => listEspectadores({ page, limit }))}
            onError={setExportError}
          />
          <button
            type="button"
            onClick={() => {
              setCreationMessage(null);
              setIsCreateModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-container px-4 py-2 text-sm font-semibold text-surface transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Plus aria-hidden="true" size={16} />
            Nuevo espectador
          </button>
        </div>
      </header>

      {exportError && (
        <p
          className="mb-6 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200"
          role="alert"
        >
          {exportError}
        </p>
      )}

      {creationMessage && (
        <div
          className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"
          role="status"
        >
          <p>{creationMessage}</p>
          <button
            type="button"
            onClick={() => setCreationMessage(null)}
            aria-label="Cerrar aviso"
            className="rounded px-2 py-1 text-xs font-semibold text-emerald-100 hover:bg-emerald-400/20"
          >
            Cerrar
          </button>
        </div>
      )}

      {loading && (
        <p className="py-12 text-center text-on-surface-variant" role="status">
          Cargando espectadores...
        </p>
      )}
      {error && (
        <p
          className="rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-red-200"
          role="alert"
        >
          {error}
        </p>
      )}
      {!loading && !error && (
        <>
          <DataTable entityName="espectadores" headers={ESPECTADOR_HEADERS} rows={espectadorRows} />
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(totalEspectadores / pageSize)}
            handlePageChange={setCurrentPage}
            label="Paginación de espectadores"
            className="mt-6"
          />
        </>
      )}

      {isCreateModalOpen && (
        <CreateEspectadorModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={handleEspectadorCreated}
        />
      )}
    </div>
  );
}
