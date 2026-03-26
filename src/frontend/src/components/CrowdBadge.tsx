import { CrowdLevel } from "../backend";

interface Props {
  level: CrowdLevel;
  size?: "sm" | "md" | "lg";
}

export function CrowdBadge({ level, size = "md" }: Props) {
  const cfg = {
    [CrowdLevel.low]: {
      label: "Low",
      className: "crowd-low",
      dot: "bg-green-500",
    },
    [CrowdLevel.medium]: {
      label: "Medium",
      className: "crowd-medium",
      dot: "bg-amber-500",
    },
    [CrowdLevel.high]: {
      label: "High",
      className: "crowd-high",
      dot: "bg-red-500",
    },
  }[level];

  const sizeClass =
    size === "sm"
      ? "text-xs px-2 py-0.5"
      : size === "lg"
        ? "text-sm px-4 py-1.5 font-semibold"
        : "text-xs px-2.5 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${sizeClass} ${cfg.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function crowdColor(level: CrowdLevel): string {
  return {
    [CrowdLevel.low]: "#16a34a",
    [CrowdLevel.medium]: "#d97706",
    [CrowdLevel.high]: "#dc2626",
  }[level];
}
