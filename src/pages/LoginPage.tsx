import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "@/features/AuthContext";
import { getRedirectPath, hasProtectedRedirect } from "@/features/auth/authRedirect";
import { DEMO_USER_CREDENTIALS } from "@/features/auth/demoUser";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const redirectTo = getRedirectPath(location.state);
  const redirectedFromProtected = hasProtectedRedirect(location.state);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const res = login(email, password);
    if (res.ok) void navigate(redirectTo, { replace: true });
    else setError(res.error ?? "Error");
  }

  function handleUseDemoAccount() {
    setEmail(DEMO_USER_CREDENTIALS.email);
    setPassword(DEMO_USER_CREDENTIALS.password);
    setError("");
  }

  return (
    <div className="mx-auto w-full max-w-sm px-4 py-12">
      <h1 className="mb-6 text-3xl font-bold !text-white">Ingresá</h1>

      {redirectedFromProtected && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary"
        >
          Iniciá sesión para acceder a esta sección.
        </p>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg bg-surface-container-high px-4 py-2 text-white"
        />
        <input
          type="password"
          required
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-lg bg-surface-container-high px-4 py-2 text-white"
        />

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          className="rounded-full bg-primary-container px-5 py-2 font-semibold text-surface"
        >
          Ingresar
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-white/10 bg-surface-container-low p-4 text-sm">
        <p className="font-semibold text-white">Cuenta demo precargada</p>
        <p className="mt-1 text-on-surface-variant">
          Email: <span className="font-mono text-white">{DEMO_USER_CREDENTIALS.email}</span>
        </p>
        <p className="text-on-surface-variant">
          Contraseña: <span className="font-mono text-white">{DEMO_USER_CREDENTIALS.password}</span>
        </p>
        <button
          type="button"
          onClick={handleUseDemoAccount}
          className="mt-3 w-full rounded-full border border-primary/50 px-4 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          Usar cuenta demo
        </button>
      </div>

      <p className="mt-4 text-base text-on-surface-variant">
        ¿No tenés cuenta?&nbsp;{" "}
        <Link to="/registro" state={location.state} className="text-[#ffb0ca]">
          Registrate
        </Link>
      </p>
    </div>
  );
}
