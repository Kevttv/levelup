import { BootSequenceGate } from "@/components/dashboard/boot-sequence-gate";
import { SteamDashboard } from "@/components/dashboard/steam-dashboard";
import { DEFAULT_STEAM_ID, getSteamDashboardData } from "@/lib/steam/client";

export const dynamic = "force-dynamic";

export default async function Home(): Promise<React.JSX.Element> {
  const dashboardData = await getSteamDashboardData(DEFAULT_STEAM_ID);

  return (
    <BootSequenceGate
      stageLabel="INICIALIZANDO SISTEMA"
      subtitle="Cargando panel principal y validando la configuracion de datos..."
      doneLabel="SISTEMA DISPONIBLE"
    >
      <SteamDashboard dashboardData={dashboardData} />
    </BootSequenceGate>
  );
}
