import { EspectadorForm } from "@/features/espectadores/components/EspectadorForm";
import {
  deleteEspectador,
  getEspectador,
  patchEspectador,
  type Espectador,
} from "@/services/espectadores";
import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { formatDate } from "./TicketDetailPage";

type Resultado = {
  clave: string;
  espectador: Espectador | null;
  error: string | null;
};

export function EspectadoresDetailPage() {
  const { espectadorId } = useParams<{ espectadorId: string }>();
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [editando, setEditando] = useState(false);

  const clave = espectadorId ?? "";
  const id = espectadorId === undefined ? NaN : Number(espectadorId);
  const idInvalido = !Number.isInteger(id) || id < 1;
  const actual = resultado?.clave === clave ? resultado : null;
  const loading = !idInvalido && !actual;
  const error = idInvalido
    ? "El identificador del espectador no es válido."
    : (actual?.error ?? null);
  const espectador = actual?.espectador ?? null;

  useEffect(() => {
    if (idInvalido) return;

    let activo = true;

    getEspectador(id)
      .then((response) => {
        if (!activo) return;
        setResultado({
          clave,
          espectador: response.code < 400 ? (response.data ?? null) : null,
          error: response.code >= 400 ? response.msg || "No se pudo cargar el espectador." : null,
        });
      })
      .catch(() => {
        if (activo) {
          setResultado({
            clave,
            espectador: null,
            error: "No se pudo cargar el espectador.",
          });
        }
      });

    return () => {
      activo = false;
    };
  }, [clave, id, idInvalido]);

  async function handleDeleteEspectador() {
    if (!espectador) return;
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar este espectador? Esta acción no se puede deshacer.",
    );
    if (!confirmed) return;

    try {
      const response = await deleteEspectador(espectador.id);
      if (response.code >= 400) {
        setResultado({
          clave,
          espectador,
          error: response.msg || "No se pudo eliminar el espectador.",
        });
        return;
      }
      setEditando(false);
      setResultado({ clave, espectador: null, error: null });
    } catch (deleteError) {
      console.error("Error al eliminar espectador:", deleteError);
      setResultado({
        clave,
        espectador,
        error: "No se pudo eliminar el espectador.",
      });
    }
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold !text-white">
            {espectador ? `${espectador.nombre} ${espectador.apellido}` : "Espectador"}
          </h1>
        </div>
        {espectador && !editando && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditando(true)}
              className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold !text-white transition-colors hover:border-primary/60 hover:text-primary"
            >
              Editar espectador
            </button>
            <button
              type="button"
              onClick={handleDeleteEspectador}
              className="rounded-md border border-red-400/60 bg-red-400/10 px-4 py-2 text-sm text-red-200 hover:bg-red-400/20"
            >
              Eliminar
            </button>
          </div>
        )}
      </header>

      {loading && <p className="text-on-surface-variant">Cargando...</p>}
      {error && (
        <p className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && actual && !espectador && (
        <p className="text-sm text-on-surface-variant">No encontramos el espectador solicitado.</p>
      )}

      {espectador && editando && (
        <div className="rounded-xl border border-white/10 bg-surface-container-low p-5">
          <h2 className="mb-4 text-xl font-semibold !text-white">Editar espectador</h2>
          <div className="max-w-sm">
            <EspectadorForm
              key={espectador.id}
              submitLabel="Guardar cambios"
              showEmail
              showIsActive
              initialValues={{
                nombre: espectador.nombre,
                apellido: espectador.apellido,
                email: espectador.email,
                dni: espectador.dni,
                telefono: espectador.telefono,
                isActive: espectador.isActive,
              }}
              onCancel={() => setEditando(false)}
              onSave={async (values) => {
                const response = await patchEspectador(espectador.id, {
                  nombre: values.nombre,
                  apellido: values.apellido,
                  email: values.email,
                  dni: values.dni,
                  telefono: values.telefono,
                  isActive: values.isActive,
                });

                if (response.code >= 400 || !response.data) {
                  return response.msg || "No se pudo actualizar el espectador.";
                }

                setResultado({ clave, espectador: response.data, error: null });
                setEditando(false);
                return null;
              }}
            />
          </div>
        </div>
      )}

      {espectador && !editando && (
        <dl className="flex flex-col gap-2 rounded-xl border border-white/10 bg-surface-container-low p-5">
          {[
            ["ID", espectador.id],
            ["Email", espectador.email],
            ["DNI", espectador.dni],
            ["Teléfono", espectador.telefono],
            ["Creado", formatDate(espectador.createdAt)],
            ["Estado", espectador.isActive ? "Activo" : "Inactivo"],
          ].map(([label, valor]) => (
            <div
              key={String(label)}
              className="flex justify-between gap-4 border-b border-white/10 pb-2"
            >
              <dt className="text-sm text-on-surface-variant">{label}</dt>
              <dd className="text-white">{valor}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
