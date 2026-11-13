import type { SystemDefinition } from "@/lib/systems";

export function SystemBadge({ system }: { system: SystemDefinition }) {
  return <span className={`system-badge system-badge--${system.id}`}>{system.shortName}</span>;
}
