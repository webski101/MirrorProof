export function LiveBadge({ label = "Live processing" }: { label?: string }) {
  return <span className="live-badge">{label}</span>;
}
