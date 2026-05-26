import { BootSequenceGate } from "@/components/dashboard/boot-sequence-gate";
import { SteamAchievementsPage } from "@/components/dashboard/steam-achievements-page";
import { getSteamAchievementsData } from "@/lib/steam/client";

type SteamAchievementsRouteProps = {
  params: Promise<{
    steamId: string;
  }>;
};

export default async function SteamAchievementsRoute({
  params,
}: SteamAchievementsRouteProps): Promise<React.JSX.Element> {
  const { steamId } = await params;
  const achievementsData = await getSteamAchievementsData(steamId);

  return (
    <BootSequenceGate
      stageLabel="CARGANDO LOGROS"
      subtitle="Consolidando progreso y estado de desbloqueos por titulo..."
      doneLabel="LOGROS DISPONIBLES"
    >
      <SteamAchievementsPage achievementsData={achievementsData} />
    </BootSequenceGate>
  );
}
