import { InjuryDetailPanel } from "../../../../components/detail/InjuryDetailPanel";
import { RouteOverlay } from "../../../../components/overlay/RouteOverlay";

export default function InjuryOverlayPage() {
  return (
    <RouteOverlay>
      <InjuryDetailPanel />
    </RouteOverlay>
  );
}

