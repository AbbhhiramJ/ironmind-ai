import { MuscleDetailPanel } from "../../../../../components/detail/MuscleDetailPanel";
import { RouteOverlay } from "../../../../../components/overlay/RouteOverlay";

export default function MuscleOverlayPage({ params }: { params: { name: string } }) {
  return (
    <RouteOverlay>
      <MuscleDetailPanel muscleName={decodeURIComponent(params.name)} />
    </RouteOverlay>
  );
}

