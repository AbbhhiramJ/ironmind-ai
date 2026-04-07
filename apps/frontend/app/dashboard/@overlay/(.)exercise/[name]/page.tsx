import { ExerciseDetailPanel } from "../../../../../components/detail/ExerciseDetailPanel";
import { RouteOverlay } from "../../../../../components/overlay/RouteOverlay";

export default function ExerciseOverlayPage({ params }: { params: { name: string } }) {
  return (
    <RouteOverlay>
      <ExerciseDetailPanel exerciseName={decodeURIComponent(params.name)} />
    </RouteOverlay>
  );
}

