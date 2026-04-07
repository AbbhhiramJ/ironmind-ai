import { PlannerPanel } from "../../../../components/detail/PlannerPanel";
import { RouteOverlay } from "../../../../components/overlay/RouteOverlay";

export default function PlannerOverlayPage() {
  return (
    <RouteOverlay>
      <PlannerPanel />
    </RouteOverlay>
  );
}
