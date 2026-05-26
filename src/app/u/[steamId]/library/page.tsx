import { BootSequenceGate } from "@/components/dashboard/boot-sequence-gate";
import { SteamLibraryPage } from "@/components/dashboard/steam-library-page";
import { getSteamDashboardData } from "@/lib/steam/client";

type SteamLibraryRouteProps = {
  params: Promise<{
    steamId: string;
  }>;
};

export default async function SteamLibraryRoute({
  params,
}: SteamLibraryRouteProps): Promise<React.JSX.Element> {
  const { steamId } = await params;
  const dashboardData = await getSteamDashboardData(steamId);

  return (
    <BootSequenceGate
      stageLabel="CARGANDO BIBLIOTECA"
      subtitle="Preparando catalogo, filtros avanzados y metricas de uso..."
      doneLabel="BIBLIOTECA DISPONIBLE"
    >
      <SteamLibraryPage dashboardData={dashboardData} />
    </BootSequenceGate>
  );
}
