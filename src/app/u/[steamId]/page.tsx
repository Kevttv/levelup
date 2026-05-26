import { BootSequenceGate } from "@/components/dashboard/boot-sequence-gate";
import { SteamDashboard } from "@/components/dashboard/steam-dashboard";
import { getSteamDashboardData } from "@/lib/steam/client";

type SteamProfilePageProps = {
  params: Promise<{
    steamId: string;
  }>;
};

export default async function SteamProfilePage({
  params,
}: SteamProfilePageProps): Promise<React.JSX.Element> {
  const { steamId } = await params;
  const dashboardData = await getSteamDashboardData(steamId);

  return (
    <BootSequenceGate
      stageLabel="SINCRONIZANDO DATOS"
      subtitle="Consultando perfil, actividad reciente y metricas globales..."
      doneLabel="DASHBOARD DISPONIBLE"
    >
      <SteamDashboard dashboardData={dashboardData} />
    </BootSequenceGate>
  );
}
