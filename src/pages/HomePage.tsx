import { ArrowRight, CalendarDays, LogIn, Ticket, UserPlus, Users } from "lucide-react";
import { Link } from "react-router";
import logo from "@/assets/CircuitoVivo_transparente.png";
import { useAuth } from "@/features/AuthContext";

const QUICK_ACCESS_ITEMS = [
  {
    to: "/eventos",
    title: "Cartelera",
    description: "Explorá, creá y administrá los próximos eventos y sus capacidades.",
    icon: CalendarDays,
  },
  {
    to: "/tickets",
    title: "Tickets",
    description: "Gestioná entradas emitidas, estados de reserva y validaciones en puerta.",
    icon: Ticket,
  },
  {
    to: "/espectadores",
    title: "Espectadores",
    description: "Consultá el padrón de espectadores registrados y sus datos.",
    icon: Users,
  },
] as const;

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="relative flex min-h-[580px] w-full flex-col items-center justify-between overflow-hidden px-gutter-mobile py-10">
      {/* Auras de fondo */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-primary-container/20 blur-[100px]" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-tertiary-container/15 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-20 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-secondary-container/25 blur-[100px]" />

      {/* Hero */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center px-space-sm text-center">
        <div className="relative mb-space-lg flex items-center justify-center">
          <div className="absolute inset-0 scale-125 animate-pulse rounded-full bg-gradient-to-tr from-primary-container/40 via-tertiary/20 to-secondary-container/40 blur-2xl" />
          <div className="relative rounded-full bg-surface-container-low/60 p-space-xs shadow-xxl backdrop-blur-sm">
            <img src={logo} alt="Circuito Vivo" className="h-[358px] w-[340px]" />
          </div>
        </div>
        <p className="font-headline-xl-mobile text-3xl leading-tight font-bold tracking-tight !text-white md:text-3xl">
          Conectá con la música,{" "}
        </p>
        <p className="font-headline-xl-mobile text-3xl leading-tight font-bold tracking-tight !text-white md:text-3xl">
          viví el show
        </p>

        {user ? (
          <section aria-label="Accesos rápidos" className="mt-10 w-full max-w-4xl text-left">
            <p className="mb-4 text-center font-label-sm text-xs tracking-[0.18em] text-primary uppercase">
              Accesos rápidos
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {QUICK_ACCESS_ITEMS.map(({ to, title, description, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="group flex flex-col justify-between rounded-xl border border-white/10 bg-surface-container-low/80 p-5 backdrop-blur-sm transition-colors hover:border-primary/50 hover:bg-surface-container-high/80"
                >
                  <div>
                    <div className="mb-3 inline-flex rounded-lg bg-primary/15 p-2.5 text-primary">
                      <Icon aria-hidden="true" size={20} />
                    </div>
                    <h2 className="text-lg font-semibold text-white">{title}</h2>
                    <p className="mt-1.5 text-sm text-on-surface-variant">{description}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                    Ir a {title}
                    <ArrowRight
                      aria-hidden="true"
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : (
          <div className="mt-8 flex flex-col items-center gap-4">
            <p className="max-w-md text-sm text-on-surface-variant">
              Iniciá sesión para acceder a Cartelera, Tickets y Espectadores.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-primary-container px-6 py-2.5 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
              >
                <LogIn aria-hidden="true" size={16} />
                Ingresar
              </Link>
              <Link
                to="/registro"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-surface-container-low/70 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:border-primary/50 hover:text-primary"
              >
                <UserPlus aria-hidden="true" size={16} />
                Crear cuenta
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
