import { useAuth } from "@/features/AuthContext";
import { EspectadorForm } from "@/features/espectadores/components/EspectadorForm";
import {
  createEspectador,
  getEspectador,
  patchEspectador,
  type Espectador,
} from "@/services/espectadores";
import { listTickets, type Ticket } from "@/services/tickets";
import { useEffect, useState } from "react";
import { Link } from "react-router";

function esProximo(ticket: Ticket) {
  if (ticket.estado === "CANCELADO" || ticket.estado === "UTILIZADO") return false;
  return new Date(ticket.evento.fechaHora).getTime() >= Date.now();
}

function esVisto(ticket: Ticket) {
  return ticket.estado === "UTILIZADO" || ticket.fechaValidacionPuerta !== null;
}

function Eventos({ titulo, items }: { titulo: string; items: Ticket[] }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xl font-semibold !text-white">{titulo}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-on-surface-variant">Sin eventos.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((ticket) => (
            <li key={ticket.id} className="rounded-lg bg-surface-container-high p-4">
              <Link
                to={`/tickets/${ticket.id}`}
                className="font-semibold text-[#ffb0ca] hover:underline"
              >
                {ticket.evento.titulo}
              </Link>
              <p className="text-sm text-on-surface-variant">
                {new Date(ticket.evento.fechaHora).toLocaleString()} — {ticket.evento.lugar}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PerfilEspectadorPage() {
  const { user, linkEspectador } = useAuth();
  const [espectador, setEspectador] = useState<Espectador | null>(null);
  const [proximos, setProximos] = useState<Ticket[]>([]);
  const [vistos, setVistos] = useState<Ticket[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(user?.espectadorId));
  const [editando, setEditando] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const id = user?.espectadorId;
    if (!id) return;

    let activo = true;

    void Promise.all([getEspectador(id), listTickets({ limit: 100 })])
      .then(([espectadorRes, ticketsRes]) => {
        if (!activo) return;
        setError("");
        if (espectadorRes.code >= 400 || !espectadorRes.data) {
          setError(espectadorRes.msg);
          return;
        }

        setEspectador(espectadorRes.data);
        const mios = (ticketsRes.data?.items ?? []).filter((ticket) => ticket.espectador.id === id);
        setProximos(mios.filter(esProximo));
        setVistos(mios.filter(esVisto));
      })
      .catch(() => {
        if (activo) setError("No se pudieron cargar tus datos.");
      })
      .finally(() => {
        if (activo) setLoading(false);
      });

    return () => {
      activo = false;
    };
  }, [user?.espectadorId, refreshKey]);

  function abrirEdicion() {
    setError("");
    setEditando(true);
  }

  if (!user) return <p className="mx-auto max-w-sm px-4 py-12">Ingresá para ver tu perfil.</p>;

  const esEdicion = Boolean(user.espectadorId) && editando;
  const faltantes = [
    ["nombre", espectador?.nombre],
    ["apellido", espectador?.apellido],
    ["DNI", espectador?.dni],
    ["Teléfono", espectador?.telefono],
  ]
    .filter(([, valor]) => !valor)
    .map(([label]) => label);

  if (!user.espectadorId || esEdicion) {
    return (
      <div className="mx-auto flex max-w-sm flex-col gap-4 px-4 py-12">
        <h1 className="text-3xl font-bold !text-white">
          {esEdicion ? "Editar usuario" : "Completá tu perfil"}
        </h1>
        <p className="text-sm text-on-surface-variant">Email: {user.email}</p>
        {esEdicion && faltantes.length > 0 && (
          <p className="text-sm text-on-surface-variant">
            Faltan completar: {faltantes.join(", ")}
          </p>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}

        <EspectadorForm
          key={esEdicion ? `edit-${user.espectadorId}` : "create"}
          submitLabel={esEdicion ? "Guardar cambios" : "Completar perfil"}
          initialValues={{
            nombre: esEdicion ? (espectador?.nombre ?? "") : (user.nombre ?? ""),
            apellido: esEdicion ? (espectador?.apellido ?? "") : "",
            email: user.email ?? "",
            dni: esEdicion ? (espectador?.dni ?? "") : "",
            telefono: esEdicion ? (espectador?.telefono ?? "") : "",
            isActive: espectador?.isActive ?? true,
          }}
          onCancel={esEdicion ? () => setEditando(false) : undefined}
          onSave={async (values) => {
            if (esEdicion && user.espectadorId) {
              const response = await patchEspectador(user.espectadorId, {
                nombre: values.nombre,
                apellido: values.apellido,
                dni: values.dni,
                telefono: values.telefono,
              });
              if (response.code >= 400) return response.msg;

              setEditando(false);
              setLoading(true);
              setRefreshKey((key) => key + 1);
              return null;
            }

            const response = await createEspectador({
              nombre: values.nombre,
              apellido: values.apellido,
              email: user.email ?? "",
              dni: values.dni,
              telefono: values.telefono,
              createdAt: new Date(),
              isActive: true,
            });
            if (response.code >= 400 || !response.data?.id) return response.msg;

            setLoading(true);
            linkEspectador(response.data.id);
            return null;
          }}
        />
      </div>
    );
  }

  const campos: [string, string | undefined][] = [
    ["Nombre", espectador?.nombre],
    ["Apellido", espectador?.apellido],
    ["DNI", espectador?.dni],
    ["Teléfono", espectador?.telefono],
    ["Email", espectador?.email],
  ];

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold !text-white">Mi perfil</h1>
        <button
          type="button"
          onClick={abrirEdicion}
          disabled={loading}
          className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold !text-white disabled:opacity-50"
        >
          Editar usuario
        </button>
      </div>
      {loading && <p className="text-sm text-on-surface-variant">Cargando...</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}
      {espectador && (
        <dl className="flex flex-col gap-2">
          {campos
            .filter(([, valor]) => Boolean(valor))
            .map(([label, valor]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                <dt className="text-sm text-on-surface-variant">{label}</dt>
                <dd className="text-white">{valor}</dd>
              </div>
            ))}
        </dl>
      )}
      <Eventos titulo="Eventos para ver" items={proximos} />
      <Eventos titulo="Eventos que ya viste" items={vistos} />
    </div>
  );
}
