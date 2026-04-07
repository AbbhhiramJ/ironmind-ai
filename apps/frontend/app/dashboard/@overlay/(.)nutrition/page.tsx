import { NutritionDetailPanel } from "../../../../components/detail/NutritionDetailPanel";
import { RouteOverlay } from "../../../../components/overlay/RouteOverlay";

export default function NutritionOverlayPage() {
  return (
    <RouteOverlay>
      <NutritionDetailPanel />
    </RouteOverlay>
  );
}

