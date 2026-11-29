import { Route, Routes } from "react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PublicOnlyRoute } from "@/components/auth/PublicOnlyRoute";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { EspectadoresDetailPage } from "@/pages/EspectadoresDetailPage";
import { EspectadoresPage } from "@/pages/EspectadoresPage";
import { EventoDetailPage, EventoFormPage } from "@/pages/EventoPages";
import { EventosPage } from "@/pages/EventosPage";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { PerfilEspectadorPage } from "@/pages/PerfilEspectadorPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { TicketDetailPage } from "@/pages/TicketDetailPage";
import { TicketsPage } from "@/pages/TicketsPage";

export function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="registro" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="eventos" element={<EventosPage />} />
          <Route path="eventos/nuevo" element={<EventoFormPage />} />
          <Route path="eventos/:eventoId" element={<EventoDetailPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="tickets/:ticketId" element={<TicketDetailPage />} />
          <Route path="espectadores" element={<EspectadoresPage />} />
          <Route path="espectadores/:espectadorId" element={<EspectadoresDetailPage />} />
          <Route path="perfil" element={<PerfilEspectadorPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
