import type { CategoryKey } from "@/lib/air10k/catalog";

import { SilhouetteSvg, type SilhouetteProps } from "./base";
import { AIR_FORCE, AIR_MAX_90, AIR_MAX_95, JORDAN, TN } from "./defs";

// Five locked silhouettes sharing one viewBox. Each takes an edition's six zone colours
// as read-only props; nothing in the interface writes to them.

export function JordanSilhouette(props: SilhouetteProps) {
  return <SilhouetteSvg def={JORDAN} title="Air Jordan 1" {...props} />;
}
export function AirForceSilhouette(props: SilhouetteProps) {
  return <SilhouetteSvg def={AIR_FORCE} title="Air Force 1" {...props} />;
}
export function AirMax90Silhouette(props: SilhouetteProps) {
  return <SilhouetteSvg def={AIR_MAX_90} title="Air Max 90" {...props} />;
}
export function AirMax95Silhouette(props: SilhouetteProps) {
  return <SilhouetteSvg def={AIR_MAX_95} title="Air Max 95" {...props} />;
}
export function TnSilhouette(props: SilhouetteProps) {
  return <SilhouetteSvg def={TN} title="TN" {...props} />;
}

export function Silhouette({ category, ...props }: SilhouetteProps & { category: CategoryKey }) {
  switch (category) {
    case "aj1":
      return <JordanSilhouette {...props} />;
    case "af1":
      return <AirForceSilhouette {...props} />;
    case "am90":
      return <AirMax90Silhouette {...props} />;
    case "am95":
      return <AirMax95Silhouette {...props} />;
    case "tn":
      return <TnSilhouette {...props} />;
  }
}
