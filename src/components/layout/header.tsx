import { startTransition } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import logo from "@/assets/LogoSolo.png";
import { useAuth } from "@/features/AuthContext";
import "./header.css";

const AUTHENTICATED_NAV_ITEMS = [
  { to: "/eventos", label: "Cartelera" },
  { to: "/tickets", label: "Tickets" },
  { to: "/espectadores", label: "Espectadores" },
] as const;

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    void navigate("/", { replace: true });
    startTransition(() => {
      logout();
    });
  }

  return (
    <header className="header">
      <Link to="/" className="header-brand">
        <img src={logo} alt="Circuito Vivo" className="header-logo" />
        <span>Circuito Vivo</span>
      </Link>

      <div className="header-right">
        <nav className="header-nav" aria-label="Navegación principal">
          <NavLink to="/" end>
            Inicio
          </NavLink>
          {user ? (
            AUTHENTICATED_NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to}>
                {item.label}
              </NavLink>
            ))
          ) : (
            <>
              <NavLink to="/login">Ingreso</NavLink>
              <NavLink to="/registro">Registrate</NavLink>
            </>
          )}
        </nav>

        {user && (
          <div className="header-user-row">
            <NavLink to="/perfil" className="header-user-link">
              {user.nombre}
            </NavLink>
            <button type="button" onClick={handleLogout}>
              Salir
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
